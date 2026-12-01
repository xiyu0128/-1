package com.conference.repository;

import com.conference.model.Room;
import com.conference.model.Room.RoomStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RoomRepository extends JpaRepository<Room, Long> {
    List<Room> findByStatus(RoomStatus status);
    List<Room> findByStatusAndCapacityGreaterThanEqual(RoomStatus status, Integer capacity);
    List<Room> findByNameContaining(String name);
}
