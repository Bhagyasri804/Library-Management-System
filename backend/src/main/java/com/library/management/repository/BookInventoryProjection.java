package com.library.management.repository;

import java.time.LocalDateTime;

public interface BookInventoryProjection {

    Long getId();

    String getTitle();

    String getAuthor();

    String getIsbn();

    Integer getTotalCopies();

    Integer getAvailableCopies();

    LocalDateTime getCreatedAt();
}
