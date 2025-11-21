package com.leave.app.repository;

import com.leave.app.entity.ReportExport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReportExportRepository extends JpaRepository<ReportExport, Long> {
    Optional<ReportExport> findTopByOrderByLastRequestIdDesc();
}
