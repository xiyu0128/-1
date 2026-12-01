package com.conference.service;

import com.conference.model.Room;
import com.conference.model.Room.RoomStatus;
import com.conference.repository.RoomRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class RoomService {

    private final RoomRepository roomRepository;

    public RoomService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public List<Room> getAllRooms() {
        return roomRepository.findAll();
    }

    public List<Room> getAvailableRooms() {
        return roomRepository.findByStatus(RoomStatus.AVAILABLE);
    }

    public List<Room> getAvailableRoomsByCapacity(Integer capacity) {
        if (capacity != null) {
            return roomRepository.findByStatusAndCapacityGreaterThanEqual(RoomStatus.AVAILABLE, capacity);
        }
        return roomRepository.findByStatus(RoomStatus.AVAILABLE);
    }

    public Room getRoomById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("会议室不存在"));
    }

    public Room addRoom(Room room) {
        return roomRepository.save(room);
    }

    public Room updateRoom(Long id, Room updated) {
        Room room = getRoomById(id);
        if (updated.getName() != null) room.setName(updated.getName());
        if (updated.getCapacity() != null) room.setCapacity(updated.getCapacity());
        if (updated.getEquipment() != null) room.setEquipment(updated.getEquipment());
        if (updated.getLocation() != null) room.setLocation(updated.getLocation());
        if (updated.getImageUrl() != null) room.setImageUrl(updated.getImageUrl());
        if (updated.getStatus() != null) room.setStatus(updated.getStatus());
        return roomRepository.save(room);
    }

    public void deleteRoom(Long id) {
        roomRepository.deleteById(id);
    }
}
