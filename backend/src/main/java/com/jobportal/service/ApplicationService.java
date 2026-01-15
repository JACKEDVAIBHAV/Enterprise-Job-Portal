package com.jobportal.service;

import com.jobportal.dto.request.ApplicationRequest;
import com.jobportal.dto.response.ApplicationResponse;
import com.jobportal.entity.Application;
import com.jobportal.entity.Job;
import com.jobportal.entity.User;
import com.jobportal.entity.enums.ApplicationStatus;
import com.jobportal.entity.enums.JobStatus;
import com.jobportal.entity.enums.Role;
import com.jobportal.exception.BadRequestException;
import com.jobportal.exception.ResourceNotFoundException;
import com.jobportal.repository.ApplicationRepository;
import com.jobportal.repository.JobRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ApplicationService {

    private final ApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserService userService;

    public Page<ApplicationResponse> getMyApplications(Pageable pageable) {
        User applicant = userService.getCurrentUser();
        return applicationRepository.findByApplicant(applicant, pageable)
                .map(this::mapToApplicationResponse);
    }

    public Page<ApplicationResponse> getApplicationsForJob(Long jobId, Pageable pageable) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", jobId));

        User currentUser = userService.getCurrentUser();

        // Only employer of this job or admin can view applications
        if (!job.getEmployer().getId().equals(currentUser.getId()) &&
                currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You don't have permission to view applications for this job");
        }

        return applicationRepository.findByJob(job, pageable)
                .map(this::mapToApplicationResponse);
    }

    public ApplicationResponse getApplicationById(Long id) {
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application", "id", id));

        User currentUser = userService.getCurrentUser();

        // Check authorization
        boolean isApplicant = application.getApplicant().getId().equals(currentUser.getId());
        boolean isEmployer = application.getJob().getEmployer().getId().equals(currentUser.getId());
        boolean isAdmin = currentUser.getRole() == Role.ADMIN;

        if (!isApplicant && !isEmployer && !isAdmin) {
            throw new BadRequestException("You don't have permission to view this application");
        }

        return mapToApplicationResponse(application);
    }

    @Transactional
    public ApplicationResponse apply(ApplicationRequest request) {
        User applicant = userService.getCurrentUser();

        if (applicant.getRole() != Role.JOB_SEEKER) {
            throw new BadRequestException("Only job seekers can apply for jobs");
        }

        Job job = jobRepository.findById(request.getJobId())
                .orElseThrow(() -> new ResourceNotFoundException("Job", "id", request.getJobId()));

        // Check if job is active
        if (job.getStatus() != JobStatus.ACTIVE) {
            throw new BadRequestException("Cannot apply to a closed or draft job");
        }

        // Check if already applied
        if (applicationRepository.existsByJobAndApplicant(job, applicant)) {
            throw new BadRequestException("You have already applied for this job");
        }

        Application application = Application.builder()
                .job(job)
                .applicant(applicant)
                .coverLetter(request.getCoverLetter())
                .resumeUrl(request.getResumeUrl())
                .status(ApplicationStatus.PENDING)
                .build();

        Application savedApplication = applicationRepository.save(application);
        return mapToApplicationResponse(savedApplication);
    }

    @Transactional
    public ApplicationResponse updateApplicationStatus(Long id, ApplicationStatus status) {
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application", "id", id));

        User currentUser = userService.getCurrentUser();

        // Only employer of the job or admin can update status
        if (!application.getJob().getEmployer().getId().equals(currentUser.getId()) &&
                currentUser.getRole() != Role.ADMIN) {
            throw new BadRequestException("You don't have permission to update this application");
        }

        application.setStatus(status);
        Application updatedApplication = applicationRepository.save(application);
        return mapToApplicationResponse(updatedApplication);
    }

    @Transactional
    public void withdrawApplication(Long id) {
        Application application = applicationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Application", "id", id));

        User currentUser = userService.getCurrentUser();

        if (!application.getApplicant().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You can only withdraw your own applications");
        }

        applicationRepository.delete(application);
    }

    private ApplicationResponse mapToApplicationResponse(Application application) {
        ApplicationResponse.JobInfo jobInfo = ApplicationResponse.JobInfo.builder()
                .id(application.getJob().getId())
                .title(application.getJob().getTitle())
                .company(application.getJob().getEmployer().getCompany())
                .location(application.getJob().getLocation())
                .build();

        ApplicationResponse.ApplicantInfo applicantInfo = ApplicationResponse.ApplicantInfo.builder()
                .id(application.getApplicant().getId())
                .name(application.getApplicant().getName())
                .email(application.getApplicant().getEmail())
                .build();

        return ApplicationResponse.builder()
                .id(application.getId())
                .job(jobInfo)
                .applicant(applicantInfo)
                .status(application.getStatus())
                .coverLetter(application.getCoverLetter())
                .resumeUrl(application.getResumeUrl())
                .appliedAt(application.getAppliedAt())
                .updatedAt(application.getUpdatedAt())
                .build();
    }
}
