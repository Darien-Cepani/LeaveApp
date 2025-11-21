package com.leave.app.controller;

import com.leave.app.dto.ReportExportDto;
import com.leave.app.entity.ReportExport;
import com.leave.app.repository.ReportExportRepository;
import com.leave.app.service.LeaveService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class ReportController {

    private final ReportExportRepository reportExportRepository;
    private final LeaveService leaveService;

    @GetMapping
    @PreAuthorize("hasAnyRole('SUPERVISOR', 'ADMIN')")
    public List<ReportExportDto> listReports() {
        return reportExportRepository.findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .map(r -> new ReportExportDto(
                        r.getId(),
                        r.getCreatedAt(),
                        r.getPeriodStart(),
                        r.getPeriodEnd(),
                        r.getTotalApplications(),
                        r.getApprovedCount(),
                        r.getRejectedCount(),
                        r.getPendingCount(),
                        r.getExportedBy(),
                        r.getFirstRequestId(),
                        r.getLastRequestId()
                ))
                .toList();
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("hasAnyRole('SUPERVISOR', 'ADMIN')")
    public ResponseEntity<InputStreamResource> downloadReport(@PathVariable Long id) {
        // Ensure the report exists (for 404 semantics), but regenerate the Excel on demand
        ReportExport export = reportExportRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Report not found"));

        ByteArrayInputStream in;
        try {
            in = leaveService.generateReport();
        } catch (java.io.IOException e) {
            throw new RuntimeException("Failed to generate report file", e);
        }
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=leaves_" + export.getId() + ".xlsx");

        return ResponseEntity.ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new InputStreamResource(in));
    }
}
