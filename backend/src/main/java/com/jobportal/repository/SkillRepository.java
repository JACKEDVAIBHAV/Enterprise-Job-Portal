package com.jobportal.repository;

import com.jobportal.entity.Skill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Repository
public interface SkillRepository extends JpaRepository<Skill, Long> {

    Optional<Skill> findByName(String name);

    Optional<Skill> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);

    List<Skill> findByCategory(String category);

    List<Skill> findByNameContainingIgnoreCase(String keyword);

    @Query("SELECT s FROM Skill s WHERE LOWER(s.name) IN :names")
    Set<Skill> findByNameInIgnoreCase(@Param("names") List<String> names);

    @Query("SELECT DISTINCT s.category FROM Skill s WHERE s.category IS NOT NULL")
    List<String> findAllCategories();

    @Query("SELECT s FROM Skill s JOIN s.users u WHERE u.id = :userId")
    Set<Skill> findByUserId(@Param("userId") Long userId);

    @Query("SELECT s FROM Skill s JOIN s.jobs j WHERE j.id = :jobId")
    Set<Skill> findByJobId(@Param("jobId") Long jobId);
}
