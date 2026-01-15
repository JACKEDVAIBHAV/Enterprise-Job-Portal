package com.jobportal.repository;

import com.jobportal.entity.Job;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.JobStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByEmployer(User employer);

    List<Job> findByStatus(JobStatus status);

    Page<Job> findByStatus(JobStatus status, Pageable pageable);

    @Query("SELECT j FROM Job j WHERE j.status = :status AND " +
            "(LOWER(j.title) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "LOWER(j.description) LIKE LOWER(CONCAT('%', :keyword, '%')))")
    Page<Job> searchByKeyword(@Param("keyword") String keyword,
            @Param("status") JobStatus status,
            Pageable pageable);

    @Query("SELECT j FROM Job j WHERE j.status = :status AND j.location = :location")
    List<Job> findByStatusAndLocation(@Param("status") JobStatus status,
            @Param("location") String location);

    @Query("SELECT DISTINCT j FROM Job j JOIN j.requiredSkills s WHERE s.id IN :skillIds AND j.status = 'ACTIVE'")
    List<Job> findByRequiredSkillsIn(@Param("skillIds") List<Long> skillIds);

    long countByEmployer(User employer);

    long countByStatus(JobStatus status);
}
