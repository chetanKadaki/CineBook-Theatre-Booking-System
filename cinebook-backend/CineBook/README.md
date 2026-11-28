# CineBook - Digital Theatre Booking & Ticket Management Platform

React + Vite (frontend, VS Code) | Spring Boot + JPA (backend, STS) | MySQL

```
CineBook/
  backend/    Spring Boot API  -> open in Spring Tool Suite
  frontend/   React + Vite UI  -> open in VS Code
```
React (5173) --/api proxy--> Controller -> Service -> JPA Repository -> MySQL `theatre_booking_db`

## Run
1. Start MySQL. In `backend/src/main/resources/application.properties` set your MySQL password
   (default user `root`, password `root`). The database is created automatically.
2. STS: File > Import > Maven > Existing Maven Projects > select `CineBook/backend`.
   Run `TheatreBookingApplication` (Run As > Spring Boot App). API: http://localhost:8080
3. VS Code: open `CineBook/frontend`, then in the terminal: `npm install` and `npm run dev`.
   UI: http://localhost:5173 (Vite proxies `/api` to port 8080, so start the backend first).

## Schema note
`UnitPrice DECIMAL(10,2)` was added to `TheatreBookings` because `TotalAmount = SeatsBooked x UnitPrice`.
The backend always recalculates TotalAmount; the value from React is ignored.

## API  (base `/api/v1/theatre-bookings`)
| Method | Path | Status |
|---|---|---|
| POST | `/` | 201 |
| GET | `/` | 200 |
| GET | `/{id}` | 200 / 404 |
| PUT | `/{id}` | 200 / 400 / 404 |
| DELETE | `/{id}` | 204 / 404 |
| GET | `/reports/date?showDate=yyyy-MM-dd` | 200 |
| GET | `/reports/movie?movieName=` | 200 |
| GET | `/reports/customer?customerName=` | 200 |

Errors: `{ "status": 400, "error": "message" }`.
Body: `customerName, movieName, showDate, showTime ("18:30" or "06:30 PM"), seatsBooked (>0), unitPrice (>0)`.

## Git (one repo for both)
```
cd CineBook
git init && git add . && git commit -m "Initial CineBook project"
git branch -M main && git remote add origin <your-repo-url> && git push -u origin main
```
`node_modules`, `target`, `.env` are git-ignored.

## Troubleshooting
- `Access denied for user`: wrong MySQL password in application.properties / env vars.
- UI shows "Cannot reach the server": backend not running on 8080.
- Seat numbers are not stored (only the ticket count), so none are shown on tickets.
