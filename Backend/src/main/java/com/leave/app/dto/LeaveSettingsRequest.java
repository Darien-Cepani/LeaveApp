package com.leave.app.dto;

import lombok.Data;

import java.time.LocalDate;

@Data
public class LeaveSettingsRequest {
    private Integer maxLeaveDaysPerPeriod;
    private LocalDate leavePeriodStart;
    private LocalDate leavePeriodEnd;
}
