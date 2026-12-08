package com.library.management.repository;

import com.library.management.model.Reservation;
import com.library.management.model.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    List<Reservation> findByStudentIdOrderByCreatedAtDesc(Long studentId);

    List<Reservation> findByStudentIdAndStatus(Long studentId, ReservationStatus status);

    boolean existsByBookIdAndStudentIdAndStatus(Long bookId, Long studentId, ReservationStatus status);

    long countByStudentIdAndStatus(Long studentId, ReservationStatus status);

    @Query("SELECT r.book.id AS bookId, COUNT(r.id) AS reservationCount " +
           "FROM Reservation r WHERE r.reservationDate BETWEEN :startDate AND :endDate " +
           "AND r.status <> :cancelledStatus GROUP BY r.book.id")
    List<BookReservationCountProjection> aggregateReservationsByBook(
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("cancelledStatus") ReservationStatus cancelledStatus);
}
