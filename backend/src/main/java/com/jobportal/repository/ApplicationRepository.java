package com.jobportal.repository;

import com.jobportal.entity.Application;
import com.jobportal.entity.Job;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.ApplicationStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {

    List<Application> findByApplicant(User applicant);

    Page<Application> findByApplicant(User applicant, Pageable pageable);

    List<Application> findByJob(Job job);

    Page<Application> findByJob(Job job, Pageable pageable);

    Optional<Application> findByJobAndApplicant(Job job, User applicant);

    boolean existsByJobAndApplicant(Job job, User applicant);

    List<Application> findByJobAndStatus(Job job, ApplicationStatus status);

    @Query("SELECT a FROM Application a WHERE a.job.employer = :employer")
    Page<Application> findByEmployer(@Param("employer") User employer, Pageable pageable);

    @Query("SELECT COUNT(a) FROM Application a WHERE a.job = :job")
    long countByJob(@Param("job") Job job);

    @Query("SELECT COUNT(a) FROM Application a WHERE a.applicant = :applicant")
    long countByApplicant(@Param("applicant") User applicant);

    @Query("SELECT COUNT(a) FROM Application a WHERE a.job.employer = :employer AND a.status = :status")
    long countByEmployerAndStatus(@Param("employer") User employer, @Param("status") ApplicationStatus status);
}
