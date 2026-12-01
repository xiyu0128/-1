package com.conference.service;

import com.conference.model.Booking;
import com.conference.model.Booking.BookingStatus;
import com.conference.model.Notification;
import com.conference.model.Notification.NotificationType;
import com.conference.model.Room;
import com.conference.model.User;
import com.conference.repository.BookingRepository;
import com.conference.repository.NotificationRepository;
import com.conference.repository.RoomRepository;
import com.conference.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    public BookingService(BookingRepository bookingRepository, RoomRepository roomRepository,
                          UserRepository userRepository, NotificationRepository notificationRepository) {
        this.bookingRepository = bookingRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
    }

    public List<Booking> getMyBookings(Long userId) {
        return bookingRepository.findByUserId(userId);
    }

    public List<Booking> getMyActiveBookings(Long userId) {
        return bookingRepository.findByUserIdAndStatus(userId, BookingStatus.APPROVED);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public List<Booking> getBookingsByRoom(Long roomId) {
        return bookingRepository.findByRoomIdAndStatus(roomId, BookingStatus.APPROVED);
    }

    @Transactional
    public Booking createBooking(Long userId, String title, Integer attendees,
                                  Long roomId, LocalDateTime startTime, LocalDateTime endTime) {
        if (startTime.isAfter(endTime) || startTime.isEqual(endTime)) {
            throw new RuntimeException("结束时间必须晚于开始时间");
        }
        if (startTime.isBefore(LocalDateTime.now())) {
            throw new RuntimeException("不能预订过去的时间");
        }
        List<Booking> conflicts = bookingRepository.findConflictingBookings(roomId, startTime, endTime);
        if (!conflicts.isEmpty()) {
            throw new RuntimeException("该时间段已被预订，请选择其他时间");
        }
        Room room = roomRepository.findById(roomId)
                .orElseThrow(() -> new RuntimeException("会议室不存在"));
        if (attendees > room.getCapacity()) {
            throw new RuntimeException("参会人数超出会议室容量(" + room.getCapacity() + "人)");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));

        Booking booking = new Booking();
        booking.setUser(user);
        booking.setRoom(room);
        booking.setTitle(title);
        booking.setAttendees(attendees);
        booking.setStartTime(startTime);
        booking.setEndTime(endTime);
        booking.setStatus(BookingStatus.APPROVED);
        booking = bookingRepository.save(booking);

        Notification notification = new Notification();
        notification.setUser(user);
        notification.setBooking(booking);
        notification.setType(NotificationType.BOOKING_CONFIRMED);
        notification.setMessage("会议室预订成功：" + room.getName() + "，" +
                startTime.toLocalDate() + " " + startTime.toLocalTime() +
                " 至 " + endTime.toLocalTime());
        notificationRepository.save(notification);

        return booking;
    }

    @Transactional
    public void cancelBooking(Long userId, Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("预订不存在"));
        User operator = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("用户不存在"));
        boolean isOwner = booking.getUser().getId().equals(userId);
        boolean isAdmin = operator.getRole() == User.Role.ADMIN;
        if (!isOwner && !isAdmin) {
            throw new RuntimeException("无权取消他人的预订");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("该预订已取消");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        String cancelBy = isAdmin && !isOwner ? "（由管理员操作）" : "";
        Notification notification = new Notification();
        notification.setUser(booking.getUser());
        notification.setBooking(booking);
        notification.setType(NotificationType.CANCELLED);
        notification.setMessage("已取消会议室预订：" + booking.getRoom().getName() + "，" +
                booking.getStartTime().toLocalDate() + " " + booking.getStartTime().toLocalTime() +
                " 至 " + booking.getEndTime().toLocalTime() + cancelBy);
        notificationRepository.save(notification);
    }
}
