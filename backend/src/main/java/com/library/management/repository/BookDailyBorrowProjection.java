package com.library.management.repository;

import java.time.LocalDate;

public interface BookDailyBorrowProjection {

    Long getBookId();

    LocalDate getActivityDate();

    Long getBorrowCount();
}
