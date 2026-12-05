-- Reference only: Hibernate (ddl-auto=update) creates these tables automatically.
CREATE DATABASE IF NOT EXISTS cinebook_db;
USE cinebook_db;
CREATE TABLE IF NOT EXISTS TheatreBookings (
  BookingID INT PRIMARY KEY AUTO_INCREMENT,
  CustomerName VARCHAR(100) NOT NULL,
  MovieName VARCHAR(100) NOT NULL,
  ShowDate DATE NOT NULL,
  ShowTime VARCHAR(20) NOT NULL,
  SeatsBooked INT NOT NULL,
  SeatNumbers VARCHAR(255) NOT NULL,   -- e.g. 'B2,B3,B4'
  UnitPrice DECIMAL(10,2) NOT NULL,
  TotalAmount DECIMAL(10,2) NOT NULL
);
-- Evidence queries for screenshots
SELECT * FROM Movies;
SELECT * FROM TheatreBookings;
SELECT MovieName, SUM(SeatsBooked) AS Seats, SUM(TotalAmount) AS Revenue FROM TheatreBookings GROUP BY MovieName;
