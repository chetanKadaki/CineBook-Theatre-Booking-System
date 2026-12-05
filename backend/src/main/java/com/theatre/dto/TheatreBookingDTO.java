package com.theatre.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

public class TheatreBookingDTO {
    private Integer bookingId;

    @NotBlank(message = "Customer name is required")
    @Size(max = 100, message = "Customer name must be at most 100 characters")
    @Pattern(regexp = "^\\p{L}[\\p{L} .'-]{1,99}$",
             message = "Customer name must contain letters only (no numbers or symbols), minimum 2 characters")
    private String customerName;

    @NotBlank(message = "Movie name is required")
    @Size(max = 100, message = "Movie name must be at most 100 characters")
    private String movieName;

    @NotNull(message = "Show date is required (yyyy-MM-dd)")
    private LocalDate showDate;

    @NotBlank(message = "Show time is required")
    private String showTime;

    @NotEmpty(message = "Select at least one seat")
    @Size(max = 10, message = "You can book at most 10 seats per booking")
    private List<String> seatNumbers;

    /** Output only - calculated by the server from seatNumbers. */
    private Integer seatsBooked;

    @NotNull(message = "Ticket price is required")
    @DecimalMin(value = "1.00", message = "Ticket price must be at least 1.00")
    @DecimalMax(value = "5000.00", message = "Ticket price cannot exceed 5000.00")
    @Digits(integer = 4, fraction = 2, message = "Ticket price must be a valid amount with at most 2 decimals")
    private BigDecimal unitPrice;

    /** Output only - calculated by the server. */
    private BigDecimal totalAmount;

    public Integer getBookingId() { return bookingId; }
    public void setBookingId(Integer bookingId) { this.bookingId = bookingId; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getMovieName() { return movieName; }
    public void setMovieName(String movieName) { this.movieName = movieName; }
    public LocalDate getShowDate() { return showDate; }
    public void setShowDate(LocalDate showDate) { this.showDate = showDate; }
    public String getShowTime() { return showTime; }
    public void setShowTime(String showTime) { this.showTime = showTime; }
    public List<String> getSeatNumbers() { return seatNumbers; }
    public void setSeatNumbers(List<String> seatNumbers) { this.seatNumbers = seatNumbers; }
    public Integer getSeatsBooked() { return seatsBooked; }
    public void setSeatsBooked(Integer seatsBooked) { this.seatsBooked = seatsBooked; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
    public BigDecimal getTotalAmount() { return totalAmount; }
    public void setTotalAmount(BigDecimal totalAmount) { this.totalAmount = totalAmount; }
}
