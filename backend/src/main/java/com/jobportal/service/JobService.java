package com.jobportal.service;

import com.jobportal.dto.request.JobRequest;
import com.jobportal.dto.response.JobResponse;
import com.jobportal.entity.Job;
import com.jobportal.entity.Skill;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.Role;
import com.jobportal.exception.BadRequestException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import com.jobportal.repository.SkillRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final SkillRepository skillRepository;
    private final ApplicationRepository applicationRepository;
    private final UserService userService;

    public Page<JobResponse> getAllActiveJobs(Pageable pageable) {
        return jobRepository.findByStatus(JobStatus.ACTIVE, pageable)
                .map(this::mapToJobResponse);
    }

    public JobResponse getJobById(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));
        return mapToJobResponse(job);
    }

    public Page<JobResponse> searchJobs(String keyword, Pageable pageable) {
        return jobRepository.searchByKeyword(keyword, JobStatus.ACTIVE, pageable)
                .map(this::mapToJobResponse);
    }

    public List<JobResponse> getJobsByEmployer() {
        User employer = userService.getCurrentUser();
        return jobRepository.findByEmployer(employer).stream()
                .map(this::mapToJobResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public JobResponse createJob(JobRequest request) {
        User employer = userService.getCurrentUser();

        if (employer.getRole() != Role.EMPLOYER && employer.getRole() != Role.ADMIN) {
            throw new BadRequestException("Only employers can create jobs");
        }

        Set<Skill> skills = new HashSet<>();
        if (request.getSkillIds() != null && !request.getSkillIds().isEmpty()) {
            skills = request.getSkillIds().stream()
                    .map(id -> skillRepository.findById(id)
                            .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", id)))
                    .collect(Collectors.toSet());
        }

        Job job = Job.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .location(request.getLocation())
                .jobType(request.getJobType())
                .salaryMin(request.getSalaryMin())
                .salaryMax(request.getSalaryMax())
                .deadline(request.getDeadline())
                .employer(employer)
                .requiredSkills(skills)
                .status(JobStatus.ACTIVE)
                .build();

        Job savedJob = jobRepository.save(job);
        return mapToJobResponse(savedJob);
    }

    @Transactional
    public JobResponse updateJob(Long id, JobRequest request) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));

        User currentUser = userService.getCurrentUser();

        // Check authorization
        if (!job.getEmployer().getId().equals(currentUser.getId()) &&
                currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You don't have permission to update this job");
        }

        // Update fields
        if (request.getTitle() != null)
            job.setTitle(request.getTitle());
        if (request.getDescription() != null)
            job.setDescription(request.getDescription());
        if (request.getLocation() != null)
            job.setLocation(request.getLocation());
        if (request.getJobType() != null)
            job.setJobType(request.getJobType());
        if (request.getSalaryMin() != null)
            job.setSalaryMin(request.getSalaryMin());
        if (request.getSalaryMax() != null)
            job.setSalaryMax(request.getSalaryMax());
        if (request.getDeadline() != null)
            job.setDeadline(request.getDeadline());

        if (request.getSkillIds() != null) {
            Set<Skill> skills = request.getSkillIds().stream()
                    .map(skillId -> skillRepository.findById(skillId)
                            .orElseThrow(() -> new ResourceNotFoundException("Skill", "id", skillId)))
                    .collect(Collectors.toSet());
            job.setRequiredSkills(skills);
        }

        Job updatedJob = jobRepository.save(job);
        return mapToJobResponse(updatedJob);
    }

    @Transactional
    public void deleteJob(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));

        User currentUser = userService.getCurrentUser();

        if (!job.getEmployer().getId().equals(currentUser.getId()) &&
                currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You don't have permission to delete this job");
        }

        jobRepository.delete(job);
    }

    @Transactional
    public JobResponse updateJobStatus(Long id, JobStatus status) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", id));

        User currentUser = userService.getCurrentUser();

        if (!job.getEmployer().getId().equals(currentUser.getId()) &&
                currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You don't have permission to update this job");
        }

        job.setStatus(status);
        Job updatedJob = jobRepository.save(job);
        return mapToJobResponse(updatedJob);
    }

    public JobResponse mapToJobResponse(Job job) {
        JobResponse.EmployerInfo employerInfo = JobResponse.EmployerInfo.builder()
                .id(job.getEmployer().getId())
                .name(job.getEmployer().getName())
                .company(job.getEmployer().getCompany())
                .build();

        Set<JobResponse.SkillInfo> skills = job.getRequiredSkills().stream()
                .map(skill -> JobResponse.SkillInfo.builder()
                        .id(skill.getId())
                        .name(skill.getName())
                        .category(skill.getCategory())
                        .build())
                .collect(Collectors.toSet());

        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .location(job.getLocation())
                .jobType(job.getJobType())
                .salaryMin(job.getSalaryMin())
                .salaryMax(job.getSalaryMax())
                .status(job.getStatus())
                .deadline(job.getDeadline())
                .postedAt(job.getPostedAt())
                .employer(employerInfo)
                .requiredSkills(skills)
                .applicationCount(applicationRepository.countByJob(job))
                .build();
    }
}
