package com.medicare.controller;

import com.medicare.entity.Appointment;
import com.medicare.entity.AppointmentStatus;
import com.medicare.service.AppointmentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/appointments")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @GetMapping
    public List<Appointment> all(@RequestParam(required = false) LocalDate date,
                                  @RequestParam(required = false) AppointmentStatus status,
                                  @RequestParam(required = false) Long doctorId,
                                  @RequestParam(required = false) Long patientId) {
        if (date != null) return appointmentService.findByDate(date);
        if (status != null) return appointmentService.findByStatus(status);
        if (doctorId != null) return appointmentService.findByDoctor(doctorId);
        if (patientId != null) return appointmentService.findByPatient(patientId);
        return appointmentService.findAll();
    }

    @GetMapping("/{id}")
    public Appointment one(@PathVariable Long id) {
        return appointmentService.findById(id);
    }

    @PostMapping
    public ResponseEntity<Appointment> create(@RequestBody Appointment appointment) {
        return ResponseEntity.ok(appointmentService.create(appointment));
    }

    @PutMapping("/{id}")
    public Appointment update(@PathVariable Long id, @RequestBody Appointment appointment) {
        return appointmentService.update(id, appointment);
    }

    @PatchMapping("/{id}/status")
    public Appointment updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return appointmentService.updateStatus(id, AppointmentStatus.valueOf(body.get("status")));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        appointmentService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
