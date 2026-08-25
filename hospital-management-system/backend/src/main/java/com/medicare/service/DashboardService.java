package com.medicare.service;

import com.medicare.dto.DashboardStatsResponse;
import com.medicare.entity.Bill;
import com.medicare.entity.BillStatus;
import com.medicare.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;
    private final BillRepository billRepository;
    private final DepartmentRepository departmentRepository;

    public DashboardStatsResponse getStats() {
        long totalPatients = patientRepository.count();
        long totalDoctors = doctorRepository.count();
        long todaysAppointments = appointmentRepository.countByAppointmentDate(LocalDate.now());

        BigDecimal totalRevenue = billRepository.findAll().stream()
                .filter(b -> b.getStatus() == BillStatus.PAID)
                .map(Bill::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Appointments for the current week (Mon-Sun)
        List<Map<String, Object>> weekly = new ArrayList<>();
        LocalDate monday = LocalDate.now().with(DayOfWeek.MONDAY);
        for (int i = 0; i < 7; i++) {
            LocalDate day = monday.plusDays(i);
            long count = appointmentRepository.countByAppointmentDate(day);
            weekly.add(Map.of(
                    "day", day.getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                    "count", count
            ));
        }

        // Department breakdown by doctor count (proxy for appointment volume)
        List<Map<String, Object>> deptBreakdown = new ArrayList<>();
        departmentRepository.findAll().forEach(dept -> {
            long doctorCount = doctorRepository.findAll().stream()
                    .filter(d -> d.getDepartment() != null && d.getDepartment().getId().equals(dept.getId()))
                    .count();
            deptBreakdown.add(Map.of("department", dept.getName(), "count", doctorCount));
        });

        return DashboardStatsResponse.builder()
                .totalPatients(totalPatients)
                .todaysAppointments(todaysAppointments)
                .totalDoctors(totalDoctors)
                .availableBeds(18) // static placeholder - wire to a Beds module if added
                .totalRevenue(totalRevenue)
                .appointmentsThisWeek(weekly)
                .departmentBreakdown(deptBreakdown)
                .build();
    }
}
