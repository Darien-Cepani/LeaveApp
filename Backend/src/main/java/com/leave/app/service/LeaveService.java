package com.leave.app.service;

import com.leave.app.dto.LeaveRequestDto;
import com.leave.app.dto.LeaveSummaryDto;
import com.leave.app.entity.LeaveRequest;
import com.leave.app.entity.LeaveStatus;
import com.leave.app.entity.LeaveType;
import com.leave.app.entity.ReportExport;
import com.leave.app.entity.Role;
import com.leave.app.entity.User;
import com.leave.app.repository.LeaveRequestRepository;
import com.leave.app.repository.ReportExportRepository;
import com.leave.app.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.FillPatternType;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.IndexedColors;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final UserRepository userRepository;
    private final ReportExportRepository reportExportRepository;
    private final EmailService emailService;

    public long getLeaveBalance(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        long totalDays = user.getMaxLeaveDaysPerPeriod() != null
                ? user.getMaxLeaveDaysPerPeriod()
                : 21L;
        
        List<LeaveRequest> approvedLeaves = leaveRequestRepository.findByUser(user).stream()
                .filter(l -> l.getStatus() == LeaveStatus.APPROVED &&
                        (l.getType() == LeaveType.VACATION || l.getType() == LeaveType.DAY_OFF))
                .collect(Collectors.toList());
        
        long usedDays = approvedLeaves.stream()
                .mapToLong(l -> ChronoUnit.DAYS.between(l.getStartDate(), l.getEndDate()) + 1)
                .sum();
        
        return totalDays - usedDays;
    }

    public LeaveSummaryDto getLeaveSummary(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        long annualAllowance = user.getMaxLeaveDaysPerPeriod() != null
                ? user.getMaxLeaveDaysPerPeriod()
                : 21L;

        LocalDate now = LocalDate.now();
        LocalDate periodStart = user.getLeavePeriodStart() != null ? user.getLeavePeriodStart() : now.withDayOfYear(1);
        LocalDate periodEnd = user.getLeavePeriodEnd() != null ? user.getLeavePeriodEnd() : now.withMonth(12).withDayOfMonth(31);

        List<LeaveRequest> approvedInPeriod = leaveRequestRepository.findByUser(user).stream()
                .filter(l -> l.getStatus() == LeaveStatus.APPROVED &&
                        (l.getType() == LeaveType.VACATION || l.getType() == LeaveType.DAY_OFF) &&
                        !l.getStartDate().isAfter(periodEnd) && !l.getEndDate().isBefore(periodStart))
                .collect(Collectors.toList());

        long usedDays = approvedInPeriod.stream()
                .mapToLong(l -> ChronoUnit.DAYS.between(l.getStartDate(), l.getEndDate()) + 1)
                .sum();

        long remainingDays = Math.max(annualAllowance - usedDays, 0);

        // next approved future leave
        LeaveRequest next = approvedInPeriod.stream()
                .filter(l -> !l.getStartDate().isBefore(now))
                .sorted((a, b) -> a.getStartDate().compareTo(b.getStartDate()))
                .findFirst()
                .orElse(null);

        return new LeaveSummaryDto(
                annualAllowance,
                usedDays,
                remainingDays,
                periodStart,
                periodEnd,
                next != null ? next.getStartDate() : null,
                next != null ? next.getEndDate() : null
        );
    }

    public LeaveRequest createLeaveRequest(LeaveRequestDto dto, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        long daysEmployed = ChronoUnit.DAYS.between(user.getJoinDate(), LocalDate.now());
        if (daysEmployed < 90) {
            throw new RuntimeException("You must complete the 90-day probation period before applying for leave.");
        }

        LeaveRequest request = new LeaveRequest();
        request.setUser(user);
        request.setStartDate(dto.getStartDate());
        request.setEndDate(dto.getEndDate());
        request.setType(dto.getType());
        request.setReason(dto.getReason());
        request.setStatus(LeaveStatus.PENDING);

        LeaveRequest saved = leaveRequestRepository.save(request);

        // Notify all supervisors (or admins if no supervisors) about the new request
        List<User> supervisors = userRepository.findByRole(Role.SUPERVISOR);
        if (supervisors.isEmpty()) {
            supervisors = userRepository.findByRole(Role.ADMIN);
        }
        String subject = "New leave request submitted";
        String body = "A new leave request has been submitted.\n\n" +
                "Employee: " + username + "\n" +
                "Type:     " + dto.getType() + "\n" +
                "Period:   " + dto.getStartDate() + " to " + dto.getEndDate() + "\n" +
                "Reason:   " + (dto.getReason() != null ? dto.getReason() : "(none provided)") + "\n\n" +
                "Please review this request in the LeaveApp supervisor dashboard.";
        for (User sup : supervisors) {
            emailService.sendEmail(sup.getEmail(), subject, body);
        }

        return saved;
    }

    public List<LeaveRequestDto> getMyLeaves(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return leaveRequestRepository.findByUser(user).stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestDto> getAllLeaves(String currentUsername) {
        return leaveRequestRepository.findAll().stream()
                .filter(l -> !l.getUser().getUsername().equals(currentUsername))
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    public LeaveRequest updateOwnLeave(Long id, LeaveRequestDto dto, String username) {
        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (!request.getUser().getUsername().equals(username)) {
            throw new RuntimeException("You can only edit your own requests");
        }
        if (request.getStatus() != LeaveStatus.PENDING) {
            throw new RuntimeException("Only pending requests can be edited");
        }

        request.setStartDate(dto.getStartDate());
        request.setEndDate(dto.getEndDate());
        request.setType(dto.getType());

        LeaveRequest updated = leaveRequestRepository.save(request);

        // Notify user about change
        String userSubject = "Your leave request was updated";
        String userBody = "Your leave request has been updated.\n\n" +
                "New period: " + updated.getStartDate() + " to " + updated.getEndDate() + "\n" +
                "Type:       " + updated.getType() + "\n\n" +
                "If you did not make this change, please contact your supervisor.";
        emailService.sendEmail(updated.getUser().getEmail(), userSubject, userBody);

        // Notify supervisors/admins about the change
        List<User> supervisors = userRepository.findByRole(Role.SUPERVISOR);
        if (supervisors.isEmpty()) {
            supervisors = userRepository.findByRole(Role.ADMIN);
        }
        String subject = "Employee leave request updated";
        String body = "A leave request has been updated.\n\n" +
                "Employee:   " + username + "\n" +
                "New period: " + updated.getStartDate() + " to " + updated.getEndDate() + "\n" +
                "Type:       " + updated.getType() + "\n\n" +
                "Please review this request in the LeaveApp supervisor dashboard.";
        for (User sup : supervisors) {
            emailService.sendEmail(sup.getEmail(), subject, body);
        }

        return updated;
    }

    public void deleteOwnPendingLeave(Long id, String username) {
        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));

        if (!request.getUser().getUsername().equals(username)) {
            throw new RuntimeException("You can only delete your own requests");
        }
        if (request.getStatus() != LeaveStatus.PENDING) {
            throw new RuntimeException("Only pending requests can be deleted");
        }

        leaveRequestRepository.delete(request);

        // Notify user about withdrawal
        String userSubject = "Your leave request was withdrawn";
        String userBody = "You have withdrawn a leave request.\n\n" +
                "Period: " + request.getStartDate() + " to " + request.getEndDate() + "\n" +
                "Type:   " + request.getType() + "\n\n" +
                "If this was not intentional, please submit a new request or contact your supervisor.";
        emailService.sendEmail(request.getUser().getEmail(), userSubject, userBody);

        // Notify supervisors/admins about the withdrawal
        List<User> supervisors = userRepository.findByRole(Role.SUPERVISOR);
        if (supervisors.isEmpty()) {
            supervisors = userRepository.findByRole(Role.ADMIN);
        }
        String subject = "Employee leave request withdrawn";
        String body = "A leave request has been withdrawn.\n\n" +
                "Employee: " + username + "\n" +
                "Period:   " + request.getStartDate() + " to " + request.getEndDate() + "\n" +
                "Type:     " + request.getType() + "\n\n" +
                "No further action is required, but you may follow up with the employee if needed.";
        for (User sup : supervisors) {
            emailService.sendEmail(sup.getEmail(), subject, body);
        }
    }

    public LeaveRequest updateLeaveStatus(Long id, LeaveStatus status, String reason, String approverUsername) {
        LeaveRequest request = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Request not found"));
        
        request.setStatus(status);
        if (status == LeaveStatus.REJECTED) {
            request.setRejectionReason(reason);
            request.setApprovedBy(null);
        } else if (status == LeaveStatus.APPROVED) {
            request.setApprovedBy(approverUsername);
        }

        LeaveRequest updated = leaveRequestRepository.save(request);

        // Notify User
        String subject = "Your leave request was " + status;
        StringBuilder bodyBuilder = new StringBuilder();
        bodyBuilder.append("Your leave request has been ").append(status).append(".\n\n");
        bodyBuilder.append("Period: ").append(updated.getStartDate()).append(" to ").append(updated.getEndDate()).append("\n");
        bodyBuilder.append("Type:   ").append(updated.getType()).append("\n");
        if (reason != null && !reason.isBlank()) {
            bodyBuilder.append("\nSupervisor note: ").append(reason).append("\n");
        }
        emailService.sendEmail(updated.getUser().getEmail(), subject, bodyBuilder.toString());

        return updated;
    }
    
    public ByteArrayInputStream generateReport() throws IOException {
        List<LeaveRequest> requests = leaveRequestRepository.findAll();

        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Leave Requests");

            // Header style
            CellStyle headerStyle = workbook.createCellStyle();
            Font headerFont = workbook.createFont();
            headerFont.setBold(true);
            headerStyle.setFont(headerFont);
            headerStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            // Status styles
            CellStyle approvedStyle = workbook.createCellStyle();
            approvedStyle.setFillForegroundColor(IndexedColors.LIGHT_GREEN.getIndex());
            approvedStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            CellStyle rejectedStyle = workbook.createCellStyle();
            rejectedStyle.setFillForegroundColor(IndexedColors.ROSE.getIndex());
            rejectedStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            CellStyle pendingStyle = workbook.createCellStyle();
            pendingStyle.setFillForegroundColor(IndexedColors.LIGHT_YELLOW.getIndex());
            pendingStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            Row headerRow = sheet.createRow(0);
            headerRow.createCell(0).setCellValue("ID");
            headerRow.createCell(1).setCellValue("User");
            headerRow.createCell(2).setCellValue("Role");
            headerRow.createCell(3).setCellValue("Start Date");
            headerRow.createCell(4).setCellValue("End Date");
            headerRow.createCell(5).setCellValue("Type");
            headerRow.createCell(6).setCellValue("Status");

            for (int i = 0; i <= 6; i++) {
                headerRow.getCell(i).setCellStyle(headerStyle);
            }

            int approvedCount = 0;
            int rejectedCount = 0;
            int pendingCount = 0;

            int rowIdx = 1;
            for (LeaveRequest request : requests) {
                Row row = sheet.createRow(rowIdx++);
                row.createCell(0).setCellValue(request.getId());
                row.createCell(1).setCellValue(request.getUser().getUsername());
                String roleValue = request.getUser().getRole() != null
                        ? request.getUser().getRole().name()
                        : "";
                row.createCell(2).setCellValue(roleValue);
                row.createCell(3).setCellValue(request.getStartDate().toString());
                row.createCell(4).setCellValue(request.getEndDate().toString());
                row.createCell(5).setCellValue(request.getType().toString());

                var statusCell = row.createCell(6);
                statusCell.setCellValue(request.getStatus().toString());
                if (request.getStatus() == LeaveStatus.APPROVED) {
                    statusCell.setCellStyle(approvedStyle);
                    approvedCount++;
                } else if (request.getStatus() == LeaveStatus.REJECTED) {
                    statusCell.setCellStyle(rejectedStyle);
                    rejectedCount++;
                } else if (request.getStatus() == LeaveStatus.PENDING) {
                    statusCell.setCellStyle(pendingStyle);
                    pendingCount++;
                }
            }

            // Auto-size columns to fit content
            for (int i = 0; i <= 6; i++) {
                sheet.autoSizeColumn(i);
            }

            // If there are no requests at all, return a header-only workbook and skip snapshot
            if (requests.isEmpty()) {
                workbook.write(out);
                return new ByteArrayInputStream(out.toByteArray());
            }

            workbook.write(out);
            byte[] bytes = out.toByteArray();

            // Persist snapshot metadata so it can be listed and downloaded later
            java.time.LocalDateTime now = java.time.LocalDateTime.now();
            java.time.LocalDate periodStart = requests.stream()
                    .map(LeaveRequest::getStartDate)
                    .min(LocalDate::compareTo)
                    .orElse(null);
            java.time.LocalDate periodEnd = requests.stream()
                    .map(LeaveRequest::getEndDate)
                    .max(LocalDate::compareTo)
                    .orElse(null);

            Long firstRequestId = requests.stream()
                    .map(LeaveRequest::getId)
                    .min(Long::compareTo)
                    .orElse(null);
            Long lastRequestId = requests.stream()
                    .map(LeaveRequest::getId)
                    .max(Long::compareTo)
                    .orElse(null);

            org.springframework.security.core.Authentication auth =
                    org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            String exportedBy = auth != null ? auth.getName() : "system";

            ReportExport export = new ReportExport();
            export.setCreatedAt(now);
            export.setPeriodStart(periodStart);
            export.setPeriodEnd(periodEnd);
            export.setTotalApplications(requests.size());
            export.setApprovedCount(approvedCount);
            export.setRejectedCount(rejectedCount);
            export.setPendingCount(pendingCount);
            export.setExportedBy(exportedBy);
            export.setFirstRequestId(firstRequestId);
            export.setLastRequestId(lastRequestId);
            reportExportRepository.save(export);

            return new ByteArrayInputStream(bytes);
        }
    }

    private LeaveRequestDto mapToDto(LeaveRequest entity) {
        return LeaveRequestDto.builder()
                .id(entity.getId())
                .startDate(entity.getStartDate())
                .endDate(entity.getEndDate())
                .type(entity.getType())
                .status(entity.getStatus())
                .reason(entity.getReason())
                .rejectionReason(entity.getRejectionReason())
                .userId(entity.getUser().getId())
                .username(entity.getUser().getUsername())
                .approvedBy(entity.getApprovedBy())
                .role(entity.getUser().getRole())
                .build();
    }
}
