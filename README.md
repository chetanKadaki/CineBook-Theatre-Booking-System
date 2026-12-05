# CineBook - Theatre Seat Booking (HTML + CSS + JavaScript frontend, Spring Boot backend)

```
.
  backend/    Spring Boot 3 + JPA + MySQL  -> open in Spring Tool Suite (also serves the UI at http://localhost:8080)
  frontend/   plain HTML/CSS/JS             -> open in VS Code (Live Server, http://127.0.0.1:5500)
```
No React, no build tools. Bootstrap 5 and Bootstrap Icons load from a CDN (internet needed).

## Run
1. Start MySQL; set your password in `backend/src/main/resources/application.properties`
   (default user `root`, password `root`). Database `cinebook_db` and 20 default movies are created automatically.
2. STS: File > Import > Maven > Existing Maven Projects > `backend` > run `TheatreBookingApplication`.
3. Open http://localhost:8080 (UI served by Spring Boot) **or** open `frontend` in VS Code with Live Server.

## Features
* Dashboard: KPIs, 10-day date strip with show counts, booking-trend / revenue / movie-popularity charts, top films, recent bookings
* Book Seats (FilmTIX style): 20 default movies, date strip, showtime chips, seat map A-G x 10
  (black = booked, lavender = selected), live price summary
* Seats saved per booking; the same seat cannot be booked twice for the same movie/date/time (HTTP 409); max 10 seats
* Bookings list (search, date filter, edit with seat re-pick, cancel with confirmation), digital ticket with seat numbers (print)
* Reports by date / movie / customer with summary cards and CSV export

## Validation (browser AND server)
* Customer name: letters only - digits/symbols are blocked while typing and rejected by the API
* Ticket price: numbers only, max 2 decimals, 1.00 - 5000.00
* Seats 1-10, valid labels, no duplicates, not already booked; movie must exist; show date not in the past
* TotalAmount = seats x price, calculated by the server

## API
Bookings `/api/v1/theatre-bookings`: POST `/` (201/400/409), GET `/`, GET `/{id}` (200/404), PUT `/{id}` (200/400/404/409),
DELETE `/{id}` (204/404), GET `/seats?movieName=&showDate=yyyy-MM-dd&showTime=07:30 PM`, GET `/reports/date|movie|customer`.
Movies: GET `/api/v1/movies`, `/api/v1/movies/{id}`.
Body: `{ customerName, movieName, showDate, showTime, seatNumbers: ["B2","B3"], unitPrice }`. Errors: `{ status, error }`.

## Deployment
* Render serves `frontend/` as a static site without a build step and builds the Spring Boot API from `backend/`.
  Set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` on the API service. `FRONTEND_ORIGIN` is configured for the
  existing Render frontend URL.
* Vercel publishes the static files from `frontend/` using `vercel.json`; no React or Vite build is required.
* `frontend/js/config.js` uses localhost for local development and the existing Render API service URL when deployed.

## GitHub
This is an existing Git repository. Keep its `.git` directory and remote; do not run `git init`.

## Troubleshooting
* `Access denied for user`: wrong MySQL password in application.properties.
* "Cannot reach the server": backend not running on 8080.
