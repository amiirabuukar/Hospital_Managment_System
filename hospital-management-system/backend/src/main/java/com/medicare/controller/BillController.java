package com.medicare.controller;

import com.medicare.entity.Bill;
import com.medicare.service.BillService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
@RequiredArgsConstructor
public class BillController {

    private final BillService billService;

    @GetMapping
    public List<Bill> all(@RequestParam(required = false) Long patientId) {
        return patientId != null ? billService.findByPatient(patientId) : billService.findAll();
    }

    @GetMapping("/{id}")
    public Bill one(@PathVariable Long id) {
        return billService.findById(id);
    }

    @PostMapping
    public ResponseEntity<Bill> create(@RequestBody Bill bill) {
        return ResponseEntity.ok(billService.create(bill));
    }

    @PutMapping("/{id}")
    public Bill update(@PathVariable Long id, @RequestBody Bill bill) {
        return billService.update(id, bill);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        billService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
