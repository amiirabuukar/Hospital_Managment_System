package com.medicare.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Getter @Builder @AllArgsConstructor
public class DashboardStatsResponse {
    private long totalPatients;
    private long todaysAppointments;
    private long totalDoctors;
    private long availableBeds;
    private BigDecimal totalRevenue;
    private List<Map<String, Object>> appointmentsThisWeek;
    private List<Map<String, Object>> departmentBreakdown;
}
