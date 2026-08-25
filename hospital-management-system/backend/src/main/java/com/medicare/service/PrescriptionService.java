package com.medicare.service;

import com.medicare.entity.Prescription;
import com.medicare.repository.PrescriptionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;

    public List<Prescription> findAll() {
        return prescriptionRepository.findAll();
    }

    public Prescription findById(Long id) {
        return prescriptionRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Prescription not found: " + id));
    }

    public Prescription create(Prescription prescription) {
        return prescriptionRepository.save(prescription);
    }

    public Prescription update(Long id, Prescription updated) {
        Prescription existing = findById(id);
        existing.setDiagnosis(updated.getDiagnosis());
        existing.setMedicines(updated.getMedicines());
        existing.setNotes(updated.getNotes());
        existing.setIssuedDate(updated.getIssuedDate());
        return prescriptionRepository.save(existing);
    }

    public void delete(Long id) {
        prescriptionRepository.deleteById(id);
    }
}
