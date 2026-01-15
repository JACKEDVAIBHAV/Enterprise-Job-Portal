package com.jobportal.controller;

import com.jobportal.dto.response.RecommendationResponse;
import com.jobportal.service.RecommendationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/recommend")
@RequiredArgsConstructor
public class RecommendationController {

    private final RecommendationService recommendationService;

    @GetMapping("/jobs")
    public ResponseEntity<List<RecommendationResponse>> getJobRecommendations(
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(recommendationService.getJobRecommendations(limit));
    }

    @GetMapping("/candidates/{jobId}")
    public ResponseEntity<List<Map<String, Object>>> getCandidateRecommendations(
            @PathVariable Long jobId,
            @RequestParam(defaultValue = "10") int limit) {
        return ResponseEntity.ok(recommendationService.getCandidateRecommendations(jobId, limit));
    }
}
