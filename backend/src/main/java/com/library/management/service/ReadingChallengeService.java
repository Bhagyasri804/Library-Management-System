package com.library.management.service;

import com.library.management.dto.ReadingChallengeProgressRequest;
import com.library.management.dto.ReadingChallengeRequest;
import com.library.management.dto.ReadingChallengeResponse;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.model.BorrowStatus;
import com.library.management.model.ReadingChallenge;
import com.library.management.model.ReadingChallengeType;
import com.library.management.model.User;
import com.library.management.repository.BorrowRecordRepository;
import com.library.management.repository.ReadingChallengeRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.List;

@Service
@Transactional
public class ReadingChallengeService {

    private final ReadingChallengeRepository challengeRepository;
    private final BorrowRecordRepository borrowRecordRepository;

    public ReadingChallengeService(ReadingChallengeRepository challengeRepository,
                                   BorrowRecordRepository borrowRecordRepository) {
        this.challengeRepository = challengeRepository;
        this.borrowRecordRepository = borrowRecordRepository;
    }

    public ReadingChallengeResponse create(User student, ReadingChallengeRequest request) {
        YearMonth currentMonth = YearMonth.now();
        LocalDate startDate = currentMonth.atDay(1);
        LocalDate endDate = currentMonth.atEndOfMonth();

        if (challengeRepository.existsByStudentIdAndTypeAndStartDate(student.getId(), request.getType(), startDate)) {
            throw new IllegalStateException("You already have this type of reading challenge for the current month.");
        }

        ReadingChallenge challenge = new ReadingChallenge();
        challenge.setStudent(student);
        challenge.setType(request.getType());
        challenge.setTarget(request.getTarget());
        challenge.setStartDate(startDate);
        challenge.setEndDate(endDate);
        return toResponse(challengeRepository.save(challenge));
    }

    @Transactional(readOnly = true)
    public List<ReadingChallengeResponse> getAll(User student) {
        LocalDate today = LocalDate.now();
        return challengeRepository.findByStudentIdOrderByStartDateDescCreatedAtDesc(student.getId())
                .stream()
                .map(challenge -> toResponse(challenge, today))
                .toList();
    }

    public ReadingChallengeResponse updateTarget(User student, Long challengeId, ReadingChallengeRequest request) {
        ReadingChallenge challenge = getOwnedChallenge(student, challengeId);
        ReadingChallengeResponse current = toResponse(challenge);
        if (!"ACTIVE".equals(current.getStatus())) {
            throw new IllegalStateException("Only active challenges can be updated.");
        }
        if (challenge.getType() != request.getType()) {
            throw new IllegalArgumentException("Challenge type cannot be changed.");
        }

        challenge.setTarget(request.getTarget());
        return toResponse(challengeRepository.save(challenge));
    }

    public ReadingChallengeResponse addPageProgress(User student, Long challengeId,
                                                     ReadingChallengeProgressRequest request) {
        ReadingChallenge challenge = getOwnedChallenge(student, challengeId);
        if (challenge.getType() != ReadingChallengeType.PAGES) {
            throw new IllegalArgumentException("Page progress can only be added to a pages challenge.");
        }
        if (!"ACTIVE".equals(toResponse(challenge).getStatus())) {
            throw new IllegalStateException("Progress can only be added to an active challenge.");
        }
        if (challenge.getPagesRead() > Integer.MAX_VALUE - request.getPagesRead()) {
            throw new IllegalArgumentException("Page progress exceeds the supported limit.");
        }

        challenge.setPagesRead(challenge.getPagesRead() + request.getPagesRead());
        return toResponse(challengeRepository.save(challenge));
    }

    @Transactional(readOnly = true)
    public ReadingChallengeResponse complete(User student, Long challengeId) {
        ReadingChallenge challenge = getOwnedChallenge(student, challengeId);
        ReadingChallengeResponse response = toResponse(challenge);
        if (!"COMPLETED".equals(response.getStatus())) {
            throw new IllegalStateException("Reach your target before completing this challenge.");
        }
        return response;
    }

    private ReadingChallenge getOwnedChallenge(User student, Long challengeId) {
        ReadingChallenge challenge = challengeRepository.findById(challengeId)
                .orElseThrow(() -> new ResourceNotFoundException("Reading challenge not found: " + challengeId));
        if (!challenge.getStudent().getId().equals(student.getId())) {
            throw new AccessDeniedException("You can only access your own reading challenges.");
        }
        return challenge;
    }

    private ReadingChallengeResponse toResponse(ReadingChallenge challenge) {
        return toResponse(challenge, LocalDate.now());
    }

    private ReadingChallengeResponse toResponse(ReadingChallenge challenge, LocalDate today) {
        int progress = challenge.getType() == ReadingChallengeType.BOOKS
                ? Math.toIntExact(borrowRecordRepository.countByStudentIdAndStatusAndReturnDateBetween(
                        challenge.getStudent().getId(), BorrowStatus.RETURNED,
                        challenge.getStartDate(), challenge.getEndDate()))
                : challenge.getPagesRead();
        return ReadingChallengeResponse.fromChallenge(challenge, progress, today);
    }
}
