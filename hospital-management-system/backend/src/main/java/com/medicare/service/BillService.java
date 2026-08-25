package com.medicare.service;

import com.medicare.entity.Bill;
import com.medicare.repository.BillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BillService {

    private final BillRepository billRepository;

    public List<Bill> findAll() {
        return billRepository.findAll();
    }

    public List<Bill> findByPatient(Long patientId) {
        return billRepository.findByPatientId(patientId);
    }

    public Bill findById(Long id) {
        return billRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Bill not found: " + id));
    }

    public Bill create(Bill bill) {
        return billRepository.save(bill);
    }

    public Bill update(Long id, Bill updated) {
        Bill existing = findById(id);
        existing.setAmount(updated.getAmount());
        existing.setStatus(updated.getStatus());
        existing.setPaidDate(updated.getPaidDate());
        return billRepository.save(existing);
    }

    public void delete(Long id) {
        billRepository.deleteById(id);
    }
}
