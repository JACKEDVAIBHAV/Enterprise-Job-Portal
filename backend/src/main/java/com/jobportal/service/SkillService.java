package com.jobportal.service;

import com.jobportal.entity.Skill;
import com.jobportal.exception.BadRequestException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class SkillService {

    private final SkillRepository skillRepository;

    public List<Skill> getAllSkills() {
        return skillRepository.findAll();
    }

    public Skill getSkillById(Long id) {
        return skillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", id));
    }

    public List<Skill> getSkillsByCategory(String category) {
        return skillRepository.findByCategory(category);
    }

    public List<Skill> searchSkills(String keyword) {
        return skillRepository.findByNameContainingIgnoreCase(keyword);
    }

    public List<String> getAllCategories() {
        return skillRepository.findAllCategories();
    }

    @Transactional
    public Skill createSkill(String name, String category) {
        if (skillRepository.existsByNameIgnoreCase(name)) {
            throw new BadRequestException("Skill with name '" + name + "' already exists");
        }

        Skill skill = Skill.builder()
                .name(name)
                .category(category)
                .build();

        return skillRepository.save(skill);
    }

    @Transactional
    public Skill updateSkill(Long id, String name, String category) {
        Skill skill = skillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", id));

        if (name != null && !name.equals(skill.getName())) {
            if (skillRepository.existsByNameIgnoreCase(name)) {
                throw new BadRequestException("Skill with name '" + name + "' already exists");
            }
            skill.setName(name);
        }

        if (category != null) {
            skill.setCategory(category);
        }

        return skillRepository.save(skill);
    }

    @Transactional
    public void deleteSkill(Long id) {
        Skill skill = skillRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", id));
        skillRepository.delete(skill);
    }
}
