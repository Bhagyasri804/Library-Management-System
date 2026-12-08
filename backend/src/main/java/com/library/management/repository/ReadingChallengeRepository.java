package com.library.management.repository;

import com.library.management.model.ReadingChallenge;
import com.library.management.model.ReadingChallengeType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface ReadingChallengeRepository extends JpaRepository<ReadingChallenge, Long> {

    List<ReadingChallenge> findByStudentIdOrderByStartDateDescCreatedAtDesc(Long studentId);

    boolean existsByStudentIdAndTypeAndStartDate(Long studentId, ReadingChallengeType type, LocalDate startDate);
}
