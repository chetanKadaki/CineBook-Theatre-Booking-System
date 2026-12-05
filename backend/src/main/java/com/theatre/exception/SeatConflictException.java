package com.theatre.exception;

public class SeatConflictException extends RuntimeException {
    public SeatConflictException(String message) { super(message); }
}
