package com.conference.controller;

import com.conference.dto.ApiResponse;
import com.conference.dto.BookingRequest;
import com.conference.model.Booking;
import com.conference.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping
    public ApiResponse<List<Booking>> getMyBookings(@RequestParam Long userId) {
        return ApiResponse.success(bookingService.getMyBookings(userId));
    }

    @GetMapping("/active")
    public ApiResponse<List<Booking>> getMyActiveBookings(@RequestParam Long userId) {
        return ApiResponse.success(bookingService.getMyActiveBookings(userId));
    }

    @GetMapping("/all")
    public ApiResponse<List<Booking>> getAllBookings() {
        return ApiResponse.success(bookingService.getAllBookings());
    }

    @GetMapping("/room/{roomId}")
    public ApiResponse<List<Booking>> getBookingsByRoom(@PathVariable Long roomId) {
        return ApiResponse.success(bookingService.getBookingsByRoom(roomId));
    }

    @PostMapping
    public ApiResponse<Booking> createBooking(@Valid @RequestBody BookingRequest request,
                                               @RequestParam Long userId) {
        try {
            Booking booking = bookingService.createBooking(
                    userId, request.getTitle(), request.getAttendees(),
                    request.getRoomId(), request.getStartTime(), request.getEndTime());
            return ApiResponse.success("预订成功", booking);
        } catch (RuntimeException e) {
            return ApiResponse.error(400, e.getMessage());
        }
    }

    @PutMapping("/{id}/cancel")
    public ApiResponse<Void> cancelBooking(@PathVariable Long id, @RequestParam Long userId) {
        try {
            bookingService.cancelBooking(userId, id);
            return ApiResponse.success("取消成功", null);
        } catch (RuntimeException e) {
            return ApiResponse.error(400, e.getMessage());
        }
    }
}
