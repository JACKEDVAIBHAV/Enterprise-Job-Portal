package com.jobportal.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationResponse {
    private JobResponse job;
    private double matchPercentage;
    private int matchedSkillsCount;
    private int totalRequiredSkills;
}
