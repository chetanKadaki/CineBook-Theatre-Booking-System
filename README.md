# 🎬 CineBook – Online Movie Ticket Booking System

**CineBook** is a web-based movie ticket booking and theatre management application that allows users to explore movies, select showtimes, choose seats, book tickets, and manage reservations through an interactive interface.

The application is developed using **HTML, CSS, JavaScript, Java Spring Boot, and MySQL**, following a frontend–backend architecture with RESTful API communication.

---
Website URL : https://cine-book-theatre-booking-system-adzqeqz7j-cgk5.vercel.app/

## 📌 Table of Contents

- [Project Overview](#-project-overview)
- [Key Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [Project Architecture](#-project-architecture)
- [Application Modules](#-application-modules)
- [REST API Documentation](#-rest-api-documentation)
- [Booking API Example](#-booking-api-example)
- [Database Design](#-database-design)
- [Installation and Setup](#-installation-and-setup)
- [Environment Configuration](#-environment-configuration)
- [Deployment](#-deployment)
- [Validation and Error Handling](#-validation-and-error-handling)
- [Future Enhancements](#-future-enhancements)

---

## 🚀 Project Overview

CineBook simplifies the theatre ticket booking process by providing an interactive platform for managing movies, showtimes, seats, and customer bookings.

The application provides a centralized dashboard for monitoring bookings, ticket sales, revenue, and movie popularity.

It uses a Spring Boot REST API to process booking operations and MySQL to persist application data.

---

## ✨ Key Features

### 🎥 Movie Management
- Display available movies.
- Browse movies by genre and language.
- Search movies by title, genre, or language.
- View movie information and ticket prices.
- Automatically initialize 20 sample movies when the movie database is empty.

### 🎟️ Seat Booking
- Interactive theatre seat selection.
- Seven seating rows with ten seats per row.
- Visual indication of available, selected, and booked seats.
- Select show dates and showtimes.
- Live ticket price calculation.
- Maximum of 10 seats per booking.
- Prevent duplicate seat reservations for the same movie, date, and showtime.

### 📋 Booking Management
- Create new ticket bookings.
- View all booking records.
- Search bookings by booking ID, customer, or movie.
- Filter bookings by date.
- Update existing bookings and selected seats.
- Cancel bookings with confirmation.
- Generate digital tickets.
- Print booking tickets.

### 📊 Admin Dashboard
- Total bookings overview.
- Today's show statistics.
- Total seats sold.
- Revenue overview.
- Booking trend visualization.
- Movie popularity statistics.
- Top-performing movies.
- Recent booking information.

### 📈 Reports and Analytics
- Date-wise booking reports.
- Movie-wise booking reports.
- Customer-wise booking reports.
- Report summary statistics.
- Export reports to CSV format.

### 🔒 Validation and Reliability
- Customer name validation.
- Ticket price validation.
- Seat selection validation.
- Duplicate booking prevention.
- Server-side validation.
- Structured API error responses.

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| UI Framework | Bootstrap 5 |
| Icons | Bootstrap Icons |
| Backend | Java 17 |
| Backend Framework | Spring Boot 3.2.5 |
| REST API | Spring Web |
| ORM | Hibernate |
| Persistence | Spring Data JPA |
| Validation | Jakarta Bean Validation |
| Database | MySQL |
| Build Tool | Apache Maven |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |
| Version Control | Git and GitHub |

---

## 🏗️ Project Architecture

CineBook follows a layered frontend–backend architecture.

```text
                 CINEBOOK APPLICATION
                          |
             +------------+------------+
             |                         |
         FRONTEND                   BACKEND
             |                         |
      HTML / CSS / JS             Spring Boot
             |                         |
       Bootstrap 5                 REST APIs
             |                         |
        JavaScript                Controllers
          fetch()                     |
             |                    Services
             |                         |
             |                   Repositories
             |                         |
             +-------------------------+
                                       |
                                    Hibernate
                                       |
                                    MySQL
```

### Project Folder Structure

```text
CineBook/
│
├── frontend/
│   ├── index.html
│   ├── README.md
│   │
│   ├── css/
│   │   └── style.css
│   │
│   └── js/
│       ├── app.js
│       └── config.js
│
├── backend/
│   │
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       │   └── com/theatre/
│   │       │       │
│   │       │       ├── config/
│   │       │       ├── controller/
│   │       │       ├── dto/
│   │       │       ├── entity/
│   │       │       ├── exception/
│   │       │       ├── repository/
│   │       │       ├── service/
│   │       │       └── TheatreBookingApplication.java
│   │       │
│   │       └── resources/
│   │           ├── static/
│   │           │   ├── index.html
│   │           │   ├── css/
│   │           │   └── js/
│   │           │
│   │           └── application.properties
│   │
│   ├── sql/
│   │   └── schema.sql
│   │
│   └── pom.xml
│
├── .env.example
├── .gitignore
└── README.md
```

---

## 📂 Application Modules

| Module | Responsibility |
|---|---|
| Controller | Handles HTTP requests and REST API endpoints |
| Service | Implements movie and booking business logic |
| Repository | Handles database operations using Spring Data JPA |
| Entity | Defines database entities |
| DTO | Transfers booking data between frontend and backend |
| Config | Application configuration and CORS settings |
| Exception | Handles application and validation errors |
| Frontend | Provides the user interface and API communication |

---

## 🔗 REST API Documentation

**Base API Path:**

```text
/api/v1
```

### 1. Movie APIs

Base endpoint: `/api/v1/movies`

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/movies` | Retrieve all movies |
| GET | `/api/v1/movies/{id}` | Retrieve a movie by ID |

**Example:**

```http
GET /api/v1/movies
```

```http
GET /api/v1/movies/1
```

### 2. Theatre Booking APIs

Base endpoint: `/api/v1/theatre-bookings`

| HTTP Method | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/theatre-bookings` | Create a new booking |
| GET | `/api/v1/theatre-bookings` | Retrieve all bookings |
| GET | `/api/v1/theatre-bookings/{id}` | Retrieve booking by ID |
| PUT | `/api/v1/theatre-bookings/{id}` | Update an existing booking |
| DELETE | `/api/v1/theatre-bookings/{id}` | Cancel a booking |

### 3. Seat Availability API

| HTTP Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/theatre-bookings/seats` | Retrieve already booked seats |

**Query Parameters:**

| Parameter | Description | Example |
|---|---|---|
| movieName | Selected movie | Interstellar |
| showDate | Show date | 2026-12-10 |
| showTime | Show timing | 07:30 PM |

**Example Request:**

```http
GET /api/v1/theatre-bookings/seats?movieName=Interstellar&showDate=2026-12-10&showTime=07%3A30%20PM
```

### 4. Reports APIs

| HTTP Method | Endpoint | Query Parameter | Description |
|---|---|---|---|
| GET | `/api/v1/theatre-bookings/reports/date` | showDate | Date-wise report |
| GET | `/api/v1/theatre-bookings/reports/movie` | movieName | Movie-wise report |
| GET | `/api/v1/theatre-bookings/reports/customer` | customerName | Customer-wise report |

**Example Requests:**

```http
GET /api/v1/theatre-bookings/reports/date?showDate=2026-12-10
```

```http
GET /api/v1/theatre-bookings/reports/movie?movieName=Interstellar
```

```http
GET /api/v1/theatre-bookings/reports/customer?customerName=Rahul%20Sharma
```

---

## 📝 Booking API Example

### Create a Booking

**Endpoint:**

```http
POST /api/v1/theatre-bookings
```

**Request Body:**

```json
{
  "customerName": "Rahul Sharma",
  "movieName": "Interstellar",
  "showDate": "2026-12-10",
  "showTime": "07:30 PM",
  "seatNumbers": [
    "B2",
    "B3"
  ],
  "unitPrice": 250.00
}
```

**Response:**

The server returns the created booking with generated booking ID, seat count, and calculated total amount.

Example response structure:

```json
{
  "bookingId": 1,
  "customerName": "Rahul Sharma",
  "movieName": "Interstellar",
  "showDate": "2026-12-10",
  "showTime": "07:30 PM",
  "seatNumbers": [
    "B2",
    "B3"
  ],
  "seatsBooked": 2,
  "unitPrice": 250.00,
  "totalAmount": 500.00
}
```

*Note: The booking ID and response values are illustrative.*

---

## 🗄️ Database Design

**Database Name:** `cinebook_db`

The application uses MySQL for persistent storage.

### Main Tables

**1. Movies**

Stores movie information, including:
- Movie ID
- Movie name
- Genre
- Language
- Duration
- Ticket price
- Display colors

**2. TheatreBookings**

Stores booking information, including:
- Booking ID
- Customer name
- Movie name
- Show date
- Show time
- Number of seats booked
- Seat numbers
- Unit ticket price
- Total booking amount

### Database Configuration

The database schema reference is available at:

```text
backend/sql/schema.sql
```

Hibernate is configured with `ddl-auto=update` to manage entity-based schema updates.

---

## ⚙️ Installation and Setup

### Prerequisites

Install the following software:

- Java Development Kit (JDK) 17
- MySQL Server
- Apache Maven
- Visual Studio Code or Spring Tool Suite
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/chetanKadaki/CineBook-Theatre-Booking-System.git
```

Navigate to the project:

```bash
cd CineBook-Theatre-Booking-System
```

### Step 2: Configure MySQL

Start your MySQL server.

Create the database:

```sql
CREATE DATABASE cinebook_db;
```

Configure your database username and password in the backend environment.

### Step 3: Configure Backend

Open the backend folder:

```bash
cd backend
```

Build the project:

```bash
mvn clean install
```

Run the Spring Boot application:

```bash
mvn spring-boot:run
```

The backend runs on:

```text
http://localhost:8080
```

### Step 4: Run Frontend

Open the `frontend` folder in Visual Studio Code.

Install the Live Server extension.

Right-click `index.html` and select:

```text
Open with Live Server
```

Frontend development URL:

```text
http://127.0.0.1:5500
```

Alternatively, Spring Boot also serves the frontend files from its static resources directory:

```text
http://localhost:8080
```

---

## 🔐 Environment Configuration

The backend supports environment-based configuration.

| Variable | Description |
|---|---|
| DB_URL | MySQL JDBC connection URL |
| DB_USERNAME | MySQL username |
| DB_PASSWORD | MySQL password |
| SERVER_PORT | Backend server port |

### Example Configuration

```env
DB_URL=jdbc:mysql://localhost:3306/cinebook_db
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
SERVER_PORT=8080
```

Never commit actual database passwords or production credentials to GitHub.

The backend configuration is maintained in:

```text
backend/src/main/resources/application.properties
```

---

## ☁️ Deployment

CineBook uses separate frontend and backend deployment environments.

### Frontend Deployment – Vercel

**Platform:** Vercel

**Frontend Repository:** GitHub

The frontend is built using static HTML, CSS, and JavaScript files and does not require a React or Vite build process.

Frontend deployment configuration:

| Setting | Value |
|---|---|
| Framework Preset | Other |
| Root Directory | frontend |
| Build Command | Empty |
| Output Directory | . |

### Backend Deployment – Render

**Platform:** Render

**Backend Framework:** Spring Boot

The backend provides REST APIs for movie retrieval, seat availability, booking management, and reporting.

### Deployment Links

| Resource | URL |
|---|---|
| GitHub Repository | https://github.com/chetanKadaki/CineBook-Theatre-Booking-System |
| Frontend | https://cine-booking-theatre-booking-system.vercel.app |
| Backend | https://cinebook-theatre-booking-system.onrender.com |

*Deployment URLs are the project's configured addresses; their current availability depends on deployment status and configuration.*

**Important:** For production deployment, configure the frontend API base URL to point to the deployed backend and allow the production frontend origin in the Spring Boot CORS configuration.

---

## 🛡️ Validation and Error Handling

CineBook implements validation on both frontend and backend.

| Validation | Rule |
|---|---|
| Customer Name | Letters and permitted name punctuation only |
| Customer Name Length | Maximum 100 characters |
| Ticket Price | Between ₹1.00 and ₹5,000.00 |
| Seat Selection | At least one seat |
| Maximum Seats | 10 seats per booking |
| Seat Format | A1–G10 |
| Duplicate Seats | Not allowed |
| Show Date | Cannot be in the past |
| Movie | Must exist in the database |

### HTTP Response Codes

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Booking created successfully |
| 204 | Booking cancelled successfully |
| 400 | Invalid request or validation failure |
| 404 | Requested resource not found |
| 409 | Seat booking conflict |

The backend provides structured error responses.

Example:

```json
{
  "status": 409,
  "error": "Seat conflict"
}
```

*The error message shown above is illustrative.*

---

## 🔮 Future Enhancements

Potential improvements for future versions include:

- Secure user registration and authentication.
- Online payment gateway integration.
- Email and SMS booking confirmations.
- QR-code-based digital tickets.
- Multiple theatre and screen management.
- Movie poster and trailer integration.
- Advanced analytics and reporting.
- Role-based administrator access.

---

## 👨‍💻 Developer

**Chetan Kadaki**

GitHub: [chetanKadaki](https://github.com/chetanKadaki)

Project Repository: [CineBook – Theatre Booking System](https://github.com/chetanKadaki/CineBook-Theatre-Booking-System)

---

## 📄 License

This project is developed for educational and portfolio purposes.

---

**CineBook – Making Movie Ticket Booking Simple, Smart, and Convenient.** 🎬
