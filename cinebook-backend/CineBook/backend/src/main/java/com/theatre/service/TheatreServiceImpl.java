package com.theatre.service;

import com.theatre.dto.TheatreBookingDTO;
import com.theatre.entity.TheatreBooking;
import com.theatre.exception.InvalidBookingException;
import com.theatre.exception.ResourceNotFoundException;
import com.theatre.repository.TheatreRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@Transactional
public class TheatreServiceImpl implements TheatreService {

    // Accepts 24h "18:30" or 12h "06:30 PM"
    private static final Pattern TIME_PATTERN = Pattern.compile(
            "^(([01]?\\d|2[0-3]):[0-5]\\d|(0?[1-9]|1[0-2]):[0-5]\\d\\s?(AM|PM|am|pm))$");

    private final TheatreRepository repository;

    public TheatreServiceImpl(TheatreRepository repository) {
        this.repository = repository;
    }

    @Override
    public TheatreBookingDTO addBooking(TheatreBookingDTO dto) {
        TheatreBooking b = new TheatreBooking();
        apply(b, dto);
        return toDto(repository.save(b));
    }

    @Override @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getAllBookings() { return toDtos(repository.findAll()); }

    @Override @Transactional(readOnly = true)
    public TheatreBookingDTO getBookingById(Integer id) { return toDto(find(id)); }

    @Override
    public TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto) {
        TheatreBooking b = find(id);
        apply(b, dto);
        return toDto(repository.save(b));
    }

    @Override
    public void cancelBooking(Integer id) { repository.delete(find(id)); }

    @Override @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getByShowDate(LocalDate d) { return toDtos(repository.findByShowDate(d)); }

    @Override @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getByMovieName(String m) { return toDtos(repository.findByMovieNameIgnoreCase(m)); }

    @Override @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getByCustomerName(String c) { return toDtos(repository.findByCustomerNameIgnoreCase(c)); }

    private TheatreBooking find(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id " + id));
    }

    private void apply(TheatreBooking b, TheatreBookingDTO dto) {
        if (dto.getSeatsBooked() == null || dto.getSeatsBooked() <= 0)
            throw new InvalidBookingException("Seats booked must be greater than 0");
        if (dto.getShowTime() == null || !TIME_PATTERN.matcher(dto.getShowTime().trim()).matches())
            throw new InvalidBookingException("Invalid show time. Use HH:mm (e.g. 18:30) or hh:mm AM/PM (e.g. 06:30 PM)");
        if (dto.getUnitPrice() == null || dto.getUnitPrice().compareTo(BigDecimal.ZERO) <= 0)
            throw new InvalidBookingException("Unit price must be greater than 0");

        b.setCustomerName(dto.getCustomerName().trim());
        b.setMovieName(dto.getMovieName().trim());
        b.setShowDate(dto.getShowDate());
        b.setShowTime(dto.getShowTime().trim());
        b.setSeatsBooked(dto.getSeatsBooked());
        b.setUnitPrice(dto.getUnitPrice().setScale(2, RoundingMode.HALF_UP));
        // TotalAmount = SeatsBooked x UnitPrice (always calculated here, never trusted from the client)
        b.setTotalAmount(b.getUnitPrice().multiply(BigDecimal.valueOf(dto.getSeatsBooked()))
                .setScale(2, RoundingMode.HALF_UP));
    }

    private TheatreBookingDTO toDto(TheatreBooking b) {
        TheatreBookingDTO d = new TheatreBookingDTO();
        d.setBookingId(b.getBookingId());
        d.setCustomerName(b.getCustomerName());
        d.setMovieName(b.getMovieName());
        d.setShowDate(b.getShowDate());
        d.setShowTime(b.getShowTime());
        d.setSeatsBooked(b.getSeatsBooked());
        d.setTotalAmount(b.getTotalAmount());
        d.setUnitPrice(b.getUnitPrice());
        return d;
    }

    private List<TheatreBookingDTO> toDtos(List<TheatreBooking> list) {
        return list.stream().map(this::toDto).collect(Collectors.toList());
    }
}
