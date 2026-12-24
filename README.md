# CivicConnect – Smart City Issue Reporting & Utilities Platform

CivicConnect is a full-stack smart-city civic issue reporting and municipal workflow platform built with **React + TypeScript + Leaflet/OpenStreetMap** and **Spring Boot 3 + Java 17 + Spring Security JWT + Flyway + MySQL 8**.

## Architecture & Modules

- **Frontend (`frontend/`)**:
  - Public Landing Page (`/`): Live database statistics, hero showcase, interactive OpenStreetMap issue preview, categories, How It Works, FAQ, Contact Us.
  - Interactive City Issue Map (`/map`): Category/status/priority/date filters, `leaflet.markercluster` clustering, locality jump search, nearest reported issues calculator, privacy-safe public pin popups.
  - Auth Portals (`/register`, `/login`, `/admin/login`, `/forgot-password`, `/reset-password`): Citizen-only public registration, separate Citizen and Admin JWT authentication.
  - Citizen Dashboard (`/citizen`, `/citizen/report`): KPI summary, MapPinPicker (search, browser geolocation, click-to-pin, draggable pin, reverse geocoding, coordinate confirmation), multi-photo upload (JPG/PNG/WebP), report list/search/filters, status timeline, comments, reopening, 1–5 star resolution feedback, notifications, profile editor.
  - Admin Dashboard (`/admin`): Real-time municipal KPIs & Recharts analytics, CSV export & print PDF report, complaint management + status workflow (`SUBMITTED -> VERIFIED -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED`, `REJECTED`, `REOPENED`), internal notes, resolution photo uploads, city map view, department & category administration, citizen account management, announcements, Contact Us inbox, and audit logs.
- **Backend (`backend/`)**:
  - Flyway migrations (`V1__civicconnect_schema.sql`, `V2__seed_categories_and_departments.sql`) defining 20 normalized MySQL 8 tables with foreign keys and spatial/status/category indexes.
  - Spring Security stateless JWT + BCrypt + role-based method authorization + file upload signature validation + submission rate limiting & duplicate guard.
  - OpenAPI / Swagger UI at `/swagger-ui/index.html`.

## Demo Accounts (Dev/Default Profile Only)

- **Citizen Account**: `citizen@civicconnect.demo` / `Citizen@2026`
- **Admin Account**: `admin@civicconnect.gov.demo` / `CivicAdmin@2026` (override via `CIVIC_ADMIN_EMAIL` / `CIVIC_ADMIN_PASSWORD` environment variables)

## Windows 11 CMD Startup Instructions

1. Configure `.env` from `.env.example` (set `DB_PASSWORD` for local MySQL 8, or set `SPRING_PROFILES_ACTIVE=local` to use disk-backed H2 in MySQL mode for local evaluation).
2. Run initial setup (backend build + tests, frontend install + production build):
   ```cmd
   setup.bat
   ```
3. Start backend (`8080`) and frontend (`5173`):
   ```cmd
   start.bat
   ```
4. Check status or stop services:
   ```cmd
   status.bat
   stop.bat
   ```

## Local URLs

- **Frontend**: http://localhost:5173
- **Backend Health**: http://localhost:8080/api/v1/health
- **Swagger UI**: http://localhost:8080/swagger-ui/index.html
