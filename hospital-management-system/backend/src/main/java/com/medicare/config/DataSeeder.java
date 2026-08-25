package com.medicare.config;

import com.medicare.entity.*;
import com.medicare.repository.DepartmentRepository;
import com.medicare.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (userRepository.findByEmail("admin@medicare.local").isEmpty()) {
            User admin = User.builder()
                    .fullName("Dr. Maxamed Ali")
                    .email("admin@medicare.local")
                    .password(passwordEncoder.encode("Admin@123"))
                    .role(Role.ADMIN)
                    .enabled(true)
                    .build();
            userRepository.save(admin);
        }

        if (departmentRepository.count() == 0) {
            departmentRepository.save(Department.builder().name("Cardiology").description("Heart & vascular care").build());
            departmentRepository.save(Department.builder().name("Pediatrics").description("Child healthcare").build());
            departmentRepository.save(Department.builder().name("Orthopedics").description("Bones & joints").build());
            departmentRepository.save(Department.builder().name("Neurology").description("Brain & nervous system").build());
            departmentRepository.save(Department.builder().name("General Medicine").description("Primary care").build());
        }
    }
}
