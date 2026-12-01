package com.conference.repository;

import com.conference.model.Booking;
import com.conference.model.Booking.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {

    List<Booking> findByUserIdAndStatus(Long userId, BookingStatus status);

    List<Booking> findByUserId(Long userId);

    List<Booking> findByStatus(BookingStatus status);

    List<Booking> findByRoomIdAndStatus(Long roomId, BookingStatus status);

    @Query("SELECT b FROM Booking b WHERE b.room.id = :roomId AND b.status = 'APPROVED' " +
           "AND ((b.startTime <= :endTime AND b.endTime >= :startTime))")
    List<Booking> findConflictingBookings(@Param("roomId") Long roomId,
                                          @Param("startTime") LocalDateTime startTime,
                                          @Param("endTime") LocalDateTime endTime);

    @Query("SELECT b FROM Booking b WHERE b.startTime >= :start AND b.startTime <= :end ORDER BY b.startTime")
    List<Booking> findBookingsByDateRange(@Param("start") LocalDateTime start,
                                          @Param("end") LocalDateTime end);
}
