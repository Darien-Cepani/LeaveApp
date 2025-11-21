package com.leave.app.repository;

import com.leave.app.entity.LeaveRequest;
import com.leave.app.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    List<LeaveRequest> findByUser(User user);

    List<LeaveRequest> findByIdGreaterThan(Long id);
}
