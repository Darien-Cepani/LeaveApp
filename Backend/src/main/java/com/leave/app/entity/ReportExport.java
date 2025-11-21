package com.leave.app.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "report_exports")
public class ReportExport {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime createdAt;

    private LocalDate periodStart;

    private LocalDate periodEnd;

    private Integer totalApplications;

    private Integer approvedCount;

    private Integer rejectedCount;

    private Integer pendingCount;

    private String exportedBy;

    private Long firstRequestId;

    private Long lastRequestId;
}
