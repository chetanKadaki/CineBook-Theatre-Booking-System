package com.theatre.controller;

import com.theatre.dto.TheatreBookingDTO;
import com.theatre.service.TheatreService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/v1/theatre-bookings")
public class TheatreController {

    private final TheatreService service;

    public TheatreController(TheatreService service) { this.service = service; }

    @PostMapping
    public ResponseEntity<TheatreBookingDTO> add(@Valid @RequestBody TheatreBookingDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addBooking(dto));
    }

    @GetMapping
    public ResponseEntity<List<TheatreBookingDTO>> getAll() { return ResponseEntity.ok(service.getAllBookings()); }

    @GetMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(service.getBookingById(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TheatreBookingDTO> update(@PathVariable Integer id, @Valid @RequestBody TheatreBookingDTO dto) {
        return ResponseEntity.ok(service.updateBooking(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> cancel(@PathVariable Integer id) {
        service.cancelBooking(id);
        return ResponseEntity.noContent().build();
    }

    /** Seats already booked for a movie / date / show time (used by the seat map). */
    @GetMapping("/seats")
    public ResponseEntity<List<String>> takenSeats(
            @RequestParam String movieName,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate,
            @RequestParam String showTime) {
        return ResponseEntity.ok(service.getTakenSeats(movieName, showDate, showTime));
    }

    @GetMapping("/reports/date")
    public ResponseEntity<List<TheatreBookingDTO>> byDate(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate showDate) {
        return ResponseEntity.ok(service.getByShowDate(showDate));
    }

    @GetMapping("/reports/movie")
    public ResponseEntity<List<TheatreBookingDTO>> byMovie(@RequestParam String movieName) {
        return ResponseEntity.ok(service.getByMovieName(movieName));
    }

    @GetMapping("/reports/customer")
    public ResponseEntity<List<TheatreBookingDTO>> byCustomer(@RequestParam String customerName) {
        return ResponseEntity.ok(service.getByCustomerName(customerName));
    }
}
