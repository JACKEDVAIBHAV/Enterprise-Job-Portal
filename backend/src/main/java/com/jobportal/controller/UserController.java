package com.jobportal.controller;

import com.jobportal.dto.response.UserResponse;
import com.jobportal.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile() {
        return ResponseEntity.ok(userService.getUserProfile());
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(@RequestBody Map<String, String> updates) {
        return ResponseEntity.ok(userService.updateProfile(
                updates.get("name"),
                updates.get("phone"),
                updates.get("bio"),
                updates.get("company")));
    }

    @PostMapping("/skills")
    public ResponseEntity<UserResponse> addSkills(@RequestBody Set<Long> skillIds) {
        return ResponseEntity.ok(userService.addSkills(skillIds));
    }

    @DeleteMapping("/skills/{skillId}")
    public ResponseEntity<UserResponse> removeSkill(@PathVariable Long skillId) {
        return ResponseEntity.ok(userService.removeSkill(skillId));
    }
}
