package com.library.management.controller;

import com.library.management.dto.ReadingChallengeProgressRequest;
import com.library.management.dto.ReadingChallengeRequest;
import com.library.management.dto.ReadingChallengeResponse;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.model.User;
import com.library.management.repository.UserRepository;
import com.library.management.service.ReadingChallengeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/student/challenges")
@PreAuthorize("hasRole('STUDENT')")
public class ReadingChallengeController {

    private final ReadingChallengeService challengeService;
    private final UserRepository userRepository;

    public ReadingChallengeController(ReadingChallengeService challengeService, UserRepository userRepository) {
        this.challengeService = challengeService;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<ReadingChallengeResponse>> getChallenges() {
        return ResponseEntity.ok(challengeService.getAll(getAuthenticatedStudent()));
    }

    @PostMapping
    public ResponseEntity<ReadingChallengeResponse> createChallenge(
            @Valid @RequestBody ReadingChallengeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(challengeService.create(getAuthenticatedStudent(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ReadingChallengeResponse> updateChallenge(
            @PathVariable Long id, @Valid @RequestBody ReadingChallengeRequest request) {
        return ResponseEntity.ok(challengeService.updateTarget(getAuthenticatedStudent(), id, request));
    }

    @PatchMapping("/{id}/progress")
    public ResponseEntity<ReadingChallengeResponse> addPageProgress(
            @PathVariable Long id, @Valid @RequestBody ReadingChallengeProgressRequest request) {
        return ResponseEntity.ok(challengeService.addPageProgress(getAuthenticatedStudent(), id, request));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<ReadingChallengeResponse> completeChallenge(@PathVariable Long id) {
        return ResponseEntity.ok(challengeService.complete(getAuthenticatedStudent(), id));
    }

    private User getAuthenticatedStudent() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResourceNotFoundException("No authenticated student found in session");
        }
        return userRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Authenticated student not found: " + authentication.getName()));
    }
}
