package com.jobportal.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "skills")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Skill {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String name;
    
    private String category;
    
    @ManyToMany(mappedBy = "skills")
    @Builder.Default
    private Set<User> users = new HashSet<>();
    
    @ManyToMany(mappedBy = "requiredSkills")
    @Builder.Default
    private Set<Job> jobs = new HashSet<>();
    
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Skill skill = (Skill) o;
        return id != null && id.equals(skill.id);
    }
    
    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
