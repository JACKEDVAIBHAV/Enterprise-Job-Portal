package com.jobportal.service;

import com.jobportal.dto.response.UserResponse;
import com.jobportal.entity.Skill;
import com.jobportal.entity.User;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.SkillRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;

    public User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
    }

    public UserResponse getUserProfile() {
        User user = getCurrentUser();
        return mapToUserResponse(user);
    }

    public UserResponse getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", id));
        return mapToUserResponse(user);
    }

    @Transactional
    public UserResponse updateProfile(String name, String phone, String bio, String company) {
        User user = getCurrentUser();

        if (name != null)
            user.setName(name);
        if (phone != null)
            user.setPhone(phone);
        if (bio != null)
            user.setBio(bio);
        if (company != null)
            user.setCompany(company);

        User updatedUser = userRepository.save(user);
        return mapToUserResponse(updatedUser);
    }

    @Transactional
    public UserResponse addSkills(Set<Long> skillIds) {
        User user = getCurrentUser();
        Set<Skill> skills = skillIds.stream()
                .map(id -> skillRepository.findById(id)
                        .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", id)))
                .collect(Collectors.toSet());

        user.getSkills().addAll(skills);
        User updatedUser = userRepository.save(user);
        return mapToUserResponse(updatedUser);
    }

    @Transactional
    public UserResponse removeSkill(Long skillId) {
        User user = getCurrentUser();
        Skill skill = skillRepository.findById(skillId)
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", skillId));

        user.getSkills().remove(skill);
        User updatedUser = userRepository.save(user);
        return mapToUserResponse(updatedUser);
    }

    private UserResponse mapToUserResponse(User user) {
        Set<UserResponse.SkillResponse> skills = user.getSkills().stream()
                .map(skill -> UserResponse.SkillResponse.builder()
                        .id(skill.getId())
                        .name(skill.getName())
                        .category(skill.getCategory())
                        .build())
                .collect(Collectors.toSet());

        return UserResponse.builder()
                .id(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .phone(user.getPhone())
                .bio(user.getBio())
                .company(user.getCompany())
                .skills(skills)
                .createdAt(user.getCreatedAt())
                .build();
    }
}
