package com.leave.app.dto;

import java.time.LocalDate;

public record LeaveSummaryDto(
        long annualAllowance,
        long usedDays,
        long remainingDays,
        LocalDate periodStart,
        LocalDate periodEnd,
        LocalDate nextLeaveStart,
        LocalDate nextLeaveEnd
) {}
