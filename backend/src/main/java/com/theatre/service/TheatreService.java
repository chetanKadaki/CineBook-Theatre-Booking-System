package com.theatre.service;

import com.theatre.dto.TheatreBookingDTO;
import java.time.LocalDate;
import java.util.List;

public interface TheatreService {
    TheatreBookingDTO addBooking(TheatreBookingDTO dto);
    List<TheatreBookingDTO> getAllBookings();
    TheatreBookingDTO getBookingById(Integer id);
    TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto);
    void cancelBooking(Integer id);
    List<TheatreBookingDTO> getByShowDate(LocalDate showDate);
    List<TheatreBookingDTO> getByMovieName(String movieName);
    List<TheatreBookingDTO> getByCustomerName(String customerName);
    List<String> getTakenSeats(String movieName, LocalDate showDate, String showTime);
}
