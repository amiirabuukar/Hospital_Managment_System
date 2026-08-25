# MediCare — Clinic Appointment & Patient Records System

Full-stack project (Group 8 brief): **Spring Boot** backend + **React.js** frontend, styled after the
MediCare Hospital Management dashboard. Runs on **PostgreSQL**, manageable via **pgAdmin**, all wired
together with **Docker Compose**.

## Features
- JWT authentication with role-based access (ADMIN, DOCTOR, RECEPTIONIST, PATIENT)
- Patients, Doctors, Departments, Appointments, Prescriptions, Bills — full CRUD
- Dashboard with live stats (patients, today's appointments, doctors, revenue), weekly
  appointments chart, and department breakdown donut chart
- Search/filtering on patients, doctors, and appointment status
- Clean relational schema (PostgreSQL) via Spring Data JPA

## Tech Stack
- **Backend:** Java 17, Spring Boot 3.3, Spring Security + JWT (jjwt), Spring Data JPA, PostgreSQL
- **Frontend:** React 18 (Vite), Tailwind CSS, Axios, React Router, Recharts, lucide-react icons
- **Infra:** Docker Compose (PostgreSQL, pgAdmin, backend, frontend)

## Project Structure
```
medicare/
├── docker-compose.yml   Postgres + pgAdmin + backend + frontend
├── backend/             Spring Boot REST API (Dockerfile included)
└── frontend/            React SPA (Dockerfile + nginx.conf included)
```

## Run everything with Docker (recommended)
From the project root:
```bash
docker compose up --build
```

This starts:
| Service | URL | Notes |
|---|---|---|
| Frontend | http://localhost:3000 | React app served via nginx |
| Backend API | http://localhost:8080 | Spring Boot |
| PostgreSQL | localhost:5432 | db: `medicare_clinic`, user/pass: `postgres`/`postgres` |
| pgAdmin | http://localhost:5050 | login: `admin@medicare.local` / `admin123` |

**Connecting pgAdmin to the database:** after logging into pgAdmin, add a new server —
Host: `postgres` (the Docker service name), Port: `5432`, Username: `postgres`, Password: `postgres`.

Stop everything with `docker compose down` (add `-v` to also wipe the database volume).

## Running without Docker (local dev)
### Backend
1. Install Java 17+, Maven, and have PostgreSQL running locally with a `medicare_clinic` database.
2. Adjust credentials via env vars or defaults in `backend/src/main/resources/application.properties`
   (defaults: `postgres` / `postgres` on `localhost:5432`).
3. From `backend/`:
   ```bash
   mvn spring-boot:run
   ```

### Frontend
From `frontend/`:
```bash
npm install
npm run dev
```
Open http://localhost:5173 — the dev server proxies `/api` calls to `http://localhost:8080`.

On first backend startup, a `DataSeeder` creates:
- Admin user: `admin@medicare.local` / `Admin@123`
- Default departments: Cardiology, Pediatrics, Orthopedics, Neurology, General Medicine

## Database Design (core entities)
```
User (id, fullName, email, password, role, enabled)
Patient (id, user_id?, fullName, age, gender, phone, address, dateOfBirth, medicalHistory)
Doctor (id, user_id?, fullName, specialization, phone, department_id)
Department (id, name, description)
Appointment (id, patient_id, doctor_id, appointmentDate, appointmentTime, status, reason)
Prescription (id, appointment_id, diagnosis, medicines, notes, issuedDate)
Bill (id, patient_id, appointment_id, amount, status, issuedDate, paidDate)
```

## API Overview
| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/auth/register` | create account |
| POST | `/api/auth/login` | returns JWT |
| GET/POST/PUT/DELETE | `/api/patients` | patient CRUD, `?search=` |
| GET/POST/PUT/DELETE | `/api/doctors` | doctor CRUD, `?search=` |
| GET/POST/PUT/DELETE | `/api/departments` | department CRUD |
| GET/POST/PUT/PATCH/DELETE | `/api/appointments` | `?date=`, `?status=`, `?doctorId=`, `?patientId=`; `PATCH /{id}/status` |
| GET/POST/PUT/DELETE | `/api/prescriptions` | prescription CRUD |
| GET/POST/PUT/DELETE | `/api/bills` | billing CRUD, `?patientId=` |
| GET | `/api/dashboard/stats` | dashboard summary data |

## Notes / Next Steps
- `availableBeds` in the dashboard is a static placeholder — add a `Beds & Rooms` module to wire it up for real.
- Add pagination to list endpoints once data volume grows.
- Consider adding refresh tokens and password-reset flow for production use.
