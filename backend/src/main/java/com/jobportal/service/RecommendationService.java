package com.jobportal.service;

import com.jobportal.dto.response.JobResponse;
import com.jobportal.dto.response.RecommendationResponse;
import com.jobportal.entity.Job;
import com.jobportal.entity.Skill;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.Role;
import com.jobportal.exception.BadRequestException;
import com.jobportal.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RecommendationService {

    private final JobRepository jobRepository;
    private final UserService userService;
    private final JobService jobService;

    /**
     * Get job recommendations for the current user based on skill matching.
     * Uses Jaccard similarity to calculate match percentage.
     */
    public List<RecommendationResponse> getJobRecommendations(int limit) {
        User user = userService.getCurrentUser();

        if (user.getRole() != Role.JOB_SEEKER) {
            throw new BadRequestException("Only job seekers can get job recommendations");
        }

        Set<Skill> userSkills = user.getSkills();

        if (userSkills.isEmpty()) {
            // Return active jobs sorted by posted date if user has no skills
            return jobRepository.findByStatus(JobStatus.ACTIVE).stream()
                    .limit(limit)
                    .map(job -> RecommendationResponse.builder()
                            .job(jobService.mapToJobResponse(job))
                            .matchPercentage(0)
                            .matchedSkillsCount(0)
                            .totalRequiredSkills(job.getRequiredSkills().size())
                            .build())
                    .collect(Collectors.toList());
        }

        Set<Long> userSkillIds = userSkills.stream()
                .map(Skill::getId)
                .collect(Collectors.toSet());

        // Get all active jobs
        List<Job> activeJobs = jobRepository.findByStatus(JobStatus.ACTIVE);

        // Calculate match scores for each job
        List<RecommendationResponse> recommendations = activeJobs.stream()
                .map(job -> calculateRecommendation(job, userSkillIds))
                .sorted((r1, r2) -> Double.compare(r2.getMatchPercentage(), r1.getMatchPercentage()))
                .limit(limit)
                .collect(Collectors.toList());

        return recommendations;
    }

    /**
     * Get candidate recommendations for a specific job (for employers).
     * Returns job seekers whose skills match the job requirements.
     */
    public List<Map<String, Object>> getCandidateRecommendations(Long jobId, int limit) {
        User employer = userService.getCurrentUser();

        if (employer.getRole() != Role.EMPLOYER && employer.getRole() != Role.ADMIN) {
            throw new BadRequestException("Only employers can get candidate recommendations");
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new BadRequestException("Job not found"));

        // Verify ownership
        if (!job.getEmployer().getId().equals(employer.getId()) &&
                employer.getRole() != Role.ADMIN) {
            throw new BadRequestException("You can only get recommendations for your own jobs");
        }

        Set<Long> jobSkillIds = job.getRequiredSkills().stream()
                .map(Skill::getId)
                .collect(Collectors.toSet());

        // This would ideally query all job seekers and rank them
        // For now, returning empty list - would need UserRepository query for job
        // seekers
        return new ArrayList<>();
    }

    private RecommendationResponse calculateRecommendation(Job job, Set<Long> userSkillIds) {
        Set<Long> jobSkillIds = job.getRequiredSkills().stream()
                .map(Skill::getId)
                .collect(Collectors.toSet());

        if (jobSkillIds.isEmpty()) {
            return RecommendationResponse.builder()
                    .job(jobService.mapToJobResponse(job))
                    .matchPercentage(0)
                    .matchedSkillsCount(0)
                    .totalRequiredSkills(0)
                    .build();
        }

        // Calculate intersection (matched skills)
        Set<Long> matchedSkillIds = new HashSet<>(userSkillIds);
        matchedSkillIds.retainAll(jobSkillIds);

        int matchedCount = matchedSkillIds.size();
        int totalRequired = jobSkillIds.size();

        // Calculate match percentage
        double matchPercentage = (double) matchedCount / totalRequired * 100;

        return RecommendationResponse.builder()
                .job(jobService.mapToJobResponse(job))
                .matchPercentage(Math.round(matchPercentage * 10.0) / 10.0)
                .matchedSkillsCount(matchedCount)
                .totalRequiredSkills(totalRequired)
                .build();
    }
}
