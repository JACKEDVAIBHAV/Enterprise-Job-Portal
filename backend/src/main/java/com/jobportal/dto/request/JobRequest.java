package com.jobportal.dto.request;

import com.jobportal.entity.enums.JobType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class JobRequest {

    @NotBlank(message = "Job title is required")
    @Size(max = 200, message = "Title must be less than 200 characters")
    private String title;

    private String description;

    private String location;

    private JobType jobType;

    private BigDecimal salaryMin;

    private BigDecimal salaryMax;

    private LocalDate deadline;

    private Set<Long> skillIds;
}
