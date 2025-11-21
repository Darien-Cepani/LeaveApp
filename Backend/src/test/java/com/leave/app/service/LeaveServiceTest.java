package com.leave.app.service;

import com.leave.app.dto.LeaveRequestDto;
import com.leave.app.entity.*;
import com.leave.app.repository.LeaveRequestRepository;
import com.leave.app.repository.ReportExportRepository;
import com.leave.app.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class LeaveServiceTest {

    @Mock
    private LeaveRequestRepository leaveRequestRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ReportExportRepository reportExportRepository;

    @Mock
    private EmailService emailService;

    @InjectMocks
    private LeaveService leaveService;

    private User user;

    @BeforeEach
    void setUp() {
        user = new User();
        user.setId(1L);
        user.setUsername("alice");
        user.setEmail("alice@example.com");
        user.setRole(Role.USER);
        user.setJoinDate(LocalDate.now().minusDays(120));
        user.setMaxLeaveDaysPerPeriod(21);
    }

    @Test
    void getLeaveBalance_returnsRemainingDays() {
        when(userRepository.findByUsername("alice")).thenReturn(Optional.of(user));

        LeaveRequest r1 = new LeaveRequest();
        r1.setUser(user);
        r1.setStatus(LeaveStatus.APPROVED);
        r1.setType(LeaveType.VACATION);
        r1.setStartDate(LocalDate.of(2025, 1, 1));
        r1.setEndDate(LocalDate.of(2025, 1, 3)); // 3 days

        when(leaveRequestRepository.findByUser(user)).thenReturn(List.of(r1));

        long balance = leaveService.getLeaveBalance("alice");

        assertEquals(18L, balance); // 21 - 3
    }

    @Test
    void createLeaveRequest_throwsWhenUnderProbation() {
        User newUser = new User();
        newUser.setId(2L);
        newUser.setUsername("bob");
        newUser.setJoinDate(LocalDate.now().minusDays(10)); // under 90 days

        when(userRepository.findByUsername("bob")).thenReturn(Optional.of(newUser));

        LeaveRequestDto dto = LeaveRequestDto.builder()
                .startDate(LocalDate.now().plusDays(1))
                .endDate(LocalDate.now().plusDays(2))
                .type(LeaveType.VACATION)
                .reason("Test")
                .build();

        RuntimeException ex = assertThrows(RuntimeException.class,
                () -> leaveService.createLeaveRequest(dto, "bob"));

        assertTrue(ex.getMessage().contains("90-day probation"));
        verifyNoInteractions(leaveRequestRepository);
    }
}
