package com.leave.app.controller;

import com.leave.app.dto.LeaveRequestDto;
import com.leave.app.dto.LeaveSummaryDto;
import com.leave.app.entity.LeaveStatus;
import com.leave.app.service.LeaveService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leaves")
@RequiredArgsConstructor
public class LeaveController {

    private final LeaveService leaveService;

    @PostMapping
    public ResponseEntity<?> applyForLeave(@RequestBody LeaveRequestDto dto, Authentication authentication) {
        try {
            return ResponseEntity.ok(leaveService.createLeaveRequest(dto, authentication.getName()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/my")
    public ResponseEntity<List<LeaveRequestDto>> getMyLeaves(Authentication authentication) {
        return ResponseEntity.ok(leaveService.getMyLeaves(authentication.getName()));
    }

    @GetMapping("/balance")
    public ResponseEntity<Long> getLeaveBalance(Authentication authentication) {
        return ResponseEntity.ok(leaveService.getLeaveBalance(authentication.getName()));
    }

    @GetMapping("/summary")
    public ResponseEntity<LeaveSummaryDto> getSummary(Authentication authentication) {
        return ResponseEntity.ok(leaveService.getLeaveSummary(authentication.getName()));
    }

    @GetMapping("/all")
    @PreAuthorize("hasAnyRole('SUPERVISOR', 'ADMIN')")
    public ResponseEntity<List<LeaveRequestDto>> getAllLeaves(Authentication authentication) {
        return ResponseEntity.ok(leaveService.getAllLeaves(authentication.getName()));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPERVISOR', 'ADMIN')")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> payload,
            Authentication authentication
    ) {
        LeaveStatus status = LeaveStatus.valueOf(payload.get("status"));
        String reason = payload.get("reason");
        return ResponseEntity.ok(leaveService.updateLeaveStatus(id, status, reason, authentication.getName()));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateOwnLeave(
            @PathVariable Long id,
            @RequestBody LeaveRequestDto dto,
            Authentication authentication
    ) {
        return ResponseEntity.ok(leaveService.updateOwnLeave(id, dto, authentication.getName()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteOwnLeave(
            @PathVariable Long id,
            Authentication authentication
    ) {
        leaveService.deleteOwnPendingLeave(id, authentication.getName());
        return ResponseEntity.ok().build();
    }

    @GetMapping("/report")
    @PreAuthorize("hasAnyRole('SUPERVISOR', 'ADMIN')")
    public ResponseEntity<InputStreamResource> downloadReport() throws IOException {
        ByteArrayInputStream in = leaveService.generateReport();
        HttpHeaders headers = new HttpHeaders();
        headers.add("Content-Disposition", "attachment; filename=leaves.xlsx");
        
        return ResponseEntity
                .ok()
                .headers(headers)
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(new InputStreamResource(in));
    }
}
