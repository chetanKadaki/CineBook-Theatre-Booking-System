package com.theatre.service;

import com.theatre.dto.TheatreBookingDTO;
import com.theatre.entity.Movie;
import com.theatre.entity.TheatreBooking;
import com.theatre.exception.InvalidBookingException;
import com.theatre.exception.ResourceNotFoundException;
import com.theatre.exception.SeatConflictException;
import com.theatre.repository.MovieRepository;
import com.theatre.repository.TheatreRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@Transactional
public class TheatreServiceImpl implements TheatreService {

    private static final Pattern T12 = Pattern.compile("^(0?[1-9]|1[0-2]):([0-5]\\d)\\s?(AM|PM)$");
    private static final Pattern T24 = Pattern.compile("^([01]?\\d|2[0-3]):([0-5]\\d)$");
    private static final Pattern SEAT = Pattern.compile("^[A-G]([1-9]|10)$"); // rows A-G, seats 1-10
    private static final int MAX_SEATS = 10;

    private final TheatreRepository repository;
    private final MovieRepository movieRepository;

    public TheatreServiceImpl(TheatreRepository repository, MovieRepository movieRepository) {
        this.repository = repository;
        this.movieRepository = movieRepository;
    }

    @Override
    public TheatreBookingDTO addBooking(TheatreBookingDTO dto) {
        TheatreBooking b = new TheatreBooking();
        apply(b, dto, true);
        return toDto(repository.save(b));
    }

    @Override @Transactional(readOnly = true)
    public List<TheatreBookingDTO> getAllBookings() { return toDtos(repository.findAll()); }

    @Override @Transactional(readOnly = true)
    public TheatreBookingDTO getBookingById(Integer id) { return toDto(find(id)); }

    @Override
    public TheatreBookingDTO updateBooking(Integer id, TheatreBookingDTO dto) {
        TheatreBooking b = find(id);
        apply(b, dto, false);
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

    @Override @Transactional(readOnly = true)
    public List<String> getTakenSeats(String movieName, LocalDate showDate, String showTime) {
        List<String> list = new ArrayList<>(takenSeats(movieName.trim(), showDate, normalizeTime(showTime), null));
        list.sort(SEAT_ORDER);
        return list;
    }

    // ---------------- helpers ----------------
    private static final Comparator<String> SEAT_ORDER =
            Comparator.comparing((String s) -> s.charAt(0)).thenComparingInt(s -> Integer.parseInt(s.substring(1)));

    private TheatreBooking find(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id " + id));
    }

    private Set<String> takenSeats(String movieName, LocalDate date, String time, Integer excludeId) {
        Set<String> taken = new HashSet<>();
        for (TheatreBooking x : repository.findByMovieNameIgnoreCaseAndShowDateAndShowTimeIgnoreCase(movieName, date, time)) {
            if (excludeId != null && excludeId.equals(x.getBookingId())) continue;
            for (String s : x.getSeatNumbers().split(",")) {
                if (!s.isBlank()) taken.add(s.trim());
            }
        }
        return taken;
    }

    private String normalizeTime(String raw) {
        String t = raw == null ? "" : raw.trim().toUpperCase();
        Matcher m12 = T12.matcher(t);
        if (m12.matches())
            return String.format("%02d:%s %s", Integer.parseInt(m12.group(1)), m12.group(2), m12.group(3));
        Matcher m24 = T24.matcher(t);
        if (m24.matches())
            return String.format("%02d:%s", Integer.parseInt(m24.group(1)), m24.group(2));
        throw new InvalidBookingException("Invalid show time. Use HH:mm (18:30) or hh:mm AM/PM (06:30 PM)");
    }

    private List<String> normalizeSeats(List<String> raw) {
        if (raw == null || raw.isEmpty()) throw new InvalidBookingException("Select at least one seat");
        if (raw.size() > MAX_SEATS) throw new InvalidBookingException("You can book at most " + MAX_SEATS + " seats per booking");
        Set<String> seats = new LinkedHashSet<>();
        for (String s : raw) {
            String seat = s == null ? "" : s.trim().toUpperCase();
            if (!SEAT.matcher(seat).matches())
                throw new InvalidBookingException("Invalid seat '" + s + "'. Seats are A1-A10 ... G1-G10");
            if (!seats.add(seat)) throw new InvalidBookingException("Seat " + seat + " is selected twice");
        }
        List<String> sorted = new ArrayList<>(seats);
        sorted.sort(SEAT_ORDER);
        return sorted;
    }

    private void apply(TheatreBooking b, TheatreBookingDTO dto, boolean isNew) {
        String movieName = dto.getMovieName().trim();
        Movie movie = movieRepository.findByTitleIgnoreCase(movieName)
                .orElseThrow(() -> new InvalidBookingException("Movie '" + movieName + "' is not in the movie list"));
        String time = normalizeTime(dto.getShowTime());
        LocalDate date = dto.getShowDate();
        if (date.isBefore(LocalDate.now()) && (isNew || !date.equals(b.getShowDate())))
            throw new InvalidBookingException("Show date cannot be in the past");
        List<String> seats = normalizeSeats(dto.getSeatNumbers());

        BigDecimal price = dto.getUnitPrice();
        if (price == null || price.compareTo(BigDecimal.ONE) < 0 || price.compareTo(new BigDecimal("5000")) > 0)
            throw new InvalidBookingException("Ticket price must be between 1 and 5000");
        price = price.setScale(2, RoundingMode.HALF_UP);

        Set<String> taken = takenSeats(movie.getTitle(), date, time, b.getBookingId());
        List<String> clash = seats.stream().filter(taken::contains).collect(Collectors.toList());
        if (!clash.isEmpty())
            throw new SeatConflictException("Seat(s) already booked for this show: " + String.join(", ", clash));

        b.setCustomerName(dto.getCustomerName().trim());
        b.setMovieName(movie.getTitle());
        b.setShowDate(date);
        b.setShowTime(time);
        b.setSeatNumbers(String.join(",", seats));
        b.setSeatsBooked(seats.size());
        b.setUnitPrice(price);
        // TotalAmount = SeatsBooked x UnitPrice, always calculated on the server
        b.setTotalAmount(price.multiply(BigDecimal.valueOf(seats.size())).setScale(2, RoundingMode.HALF_UP));
    }

    private TheatreBookingDTO toDto(TheatreBooking b) {
        TheatreBookingDTO d = new TheatreBookingDTO();
        d.setBookingId(b.getBookingId());
        d.setCustomerName(b.getCustomerName());
        d.setMovieName(b.getMovieName());
        d.setShowDate(b.getShowDate());
        d.setShowTime(b.getShowTime());
        d.setSeatNumbers(b.getSeatNumbers() == null || b.getSeatNumbers().isBlank()
                ? new ArrayList<>() : new ArrayList<>(Arrays.asList(b.getSeatNumbers().split(","))));
        d.setSeatsBooked(b.getSeatsBooked());
        d.setUnitPrice(b.getUnitPrice());
        d.setTotalAmount(b.getTotalAmount());
        return d;
    }

    private List<TheatreBookingDTO> toDtos(List<TheatreBooking> list) {
        return list.stream().map(this::toDto).collect(Collectors.toList());
    }
}
