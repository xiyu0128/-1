package com.conference.config;

import com.conference.model.Room;
import com.conference.model.Room.RoomStatus;
import com.conference.model.User;
import com.conference.model.User.Role;
import com.conference.repository.RoomRepository;
import com.conference.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoomRepository roomRepository;

    public DataInitializer(UserRepository userRepository, RoomRepository roomRepository) {
        this.userRepository = userRepository;
        this.roomRepository = roomRepository;
    }

    @Override
    public void run(String... args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        ensureUser("admin", "password", "admin@company.com", Role.ADMIN, encoder);
        ensureUser("zhangsan", "password", "zhangsan@company.com", Role.EMPLOYEE, encoder);
        ensureUser("lisi", "password", "lisi@company.com", Role.EMPLOYEE, encoder);

        if (roomRepository.count() == 0) {
            addRoom("会议室A", 10, "投影仪,白板,视频会议系统", "1楼东侧");
            addRoom("会议室B", 6, "白板,电视", "1楼西侧");
            addRoom("大会议室", 30, "投影仪,音响系统,视频会议系统,白板", "2楼中心");
            addRoom("洽谈室C", 4, "白板", "3楼东侧");
            addRoom("培训室", 50, "投影仪,音响系统,白板,培训桌椅", "3楼西侧");
            addRoom("贵宾接待室", 8, "投影仪,视频会议系统,高级座椅,茶水设备", "2楼东侧");
        }
    }

    private void ensureUser(String username, String rawPassword, String email, Role role,
                            BCryptPasswordEncoder encoder) {
        Optional<User> existing = userRepository.findByUsername(username);
        User user;
        if (existing.isPresent()) {
            user = existing.get();
        } else {
            user = new User();
            user.setUsername(username);
            user.setRole(role);
        }
        user.setPassword(encoder.encode(rawPassword));
        user.setEmail(email);
        userRepository.save(user);
    }

    private void addRoom(String name, int capacity, String equipment, String location) {
        Room room = new Room();
        room.setName(name);
        room.setCapacity(capacity);
        room.setEquipment(equipment);
        room.setLocation(location);
        room.setStatus(RoomStatus.AVAILABLE);
        roomRepository.save(room);
    }
}
