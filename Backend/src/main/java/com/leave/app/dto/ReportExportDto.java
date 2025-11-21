package com.leave.app.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record ReportExportDto(
        Long id,
        LocalDateTime createdAt,
        LocalDate periodStart,
        LocalDate periodEnd,
        Integer totalApplications,
        Integer approvedCount,
        Integer rejectedCount,
        Integer pendingCount,
        String exportedBy,
        Long firstRequestId,
        Long lastRequestId
) {}
