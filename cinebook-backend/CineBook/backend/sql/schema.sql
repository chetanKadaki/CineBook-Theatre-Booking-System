-- Hibernate (ddl-auto=update) creates this automatically; kept here for reference.
CREATE DATABASE IF NOT EXISTS theatre_booking_db;
USE theatre_booking_db;
CREATE TABLE IF NOT EXISTS TheatreBookings (
  BookingID INT PRIMARY KEY AUTO_INCREMENT,
  CustomerName VARCHAR(100) NOT NULL,
  MovieName VARCHAR(100) NOT NULL,
  ShowDate DATE NOT NULL,
  ShowTime VARCHAR(20) NOT NULL,
  SeatsBooked INT NOT NULL,
  UnitPrice DECIMAL(10,2) NOT NULL,
  TotalAmount DECIMAL(10,2) NOT NULL
);
SELECT * FROM TheatreBookings;
