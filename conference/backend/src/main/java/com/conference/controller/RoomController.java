package com.conference.controller;

import com.conference.dto.ApiResponse;
import com.conference.dto.RoomRequest;
import com.conference.model.Room;
import com.conference.model.Room.RoomStatus;
import com.conference.service.RoomService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @GetMapping
    public ApiResponse<List<Room>> getRooms(@RequestParam(required = false) Integer capacity) {
        List<Room> rooms;
        if (capacity != null) {
            rooms = roomService.getAvailableRoomsByCapacity(capacity);
        } else {
            rooms = roomService.getAllRooms();
        }
        return ApiResponse.success(rooms);
    }

    @GetMapping("/available")
    public ApiResponse<List<Room>> getAvailableRooms(@RequestParam(required = false) Integer capacity) {
        List<Room> rooms = roomService.getAvailableRoomsByCapacity(capacity);
        return ApiResponse.success(rooms);
    }

    @GetMapping("/{id}")
    public ApiResponse<Room> getRoom(@PathVariable Long id) {
        try {
            Room room = roomService.getRoomById(id);
            return ApiResponse.success(room);
        } catch (RuntimeException e) {
            return ApiResponse.error(404, e.getMessage());
        }
    }

    @PostMapping
    public ApiResponse<Room> addRoom(@RequestBody RoomRequest request) {
        Room room = new Room();
        room.setName(request.getName());
        room.setCapacity(request.getCapacity());
        room.setEquipment(request.getEquipment());
        room.setLocation(request.getLocation());
        room.setImageUrl(request.getImageUrl());
        room.setStatus(RoomStatus.AVAILABLE);
        return ApiResponse.success("添加成功", roomService.addRoom(room));
    }

    @PutMapping("/{id}")
    public ApiResponse<Room> updateRoom(@PathVariable Long id, @RequestBody RoomRequest request) {
        try {
            Room updated = new Room();
            updated.setName(request.getName());
            updated.setCapacity(request.getCapacity());
            updated.setEquipment(request.getEquipment());
            updated.setLocation(request.getLocation());
            updated.setImageUrl(request.getImageUrl());
            if (request.getStatus() != null) {
                updated.setStatus(RoomStatus.valueOf(request.getStatus()));
            }
            return ApiResponse.success("更新成功", roomService.updateRoom(id, updated));
        } catch (RuntimeException e) {
            return ApiResponse.error(400, e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteRoom(@PathVariable Long id) {
        try {
            roomService.deleteRoom(id);
            return ApiResponse.success("删除成功", null);
        } catch (RuntimeException e) {
            return ApiResponse.error(400, e.getMessage());
        }
    }
}
