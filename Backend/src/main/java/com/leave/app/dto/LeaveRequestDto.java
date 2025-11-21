package com.leave.app.dto;

import com.leave.app.entity.LeaveStatus;
import com.leave.app.entity.LeaveType;
import com.leave.app.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class LeaveRequestDto {
    private Long id;
    private LocalDate startDate;
    private LocalDate endDate;
    private LeaveType type;
    private LeaveStatus status;
    private String reason;
    private String rejectionReason;
    private Long userId;
    private String username;
    private String approvedBy;
    private Role role;
}
