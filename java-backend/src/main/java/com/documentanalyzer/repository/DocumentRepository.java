package com.documentanalyzer.repository;

import com.documentanalyzer.model.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {

    /**
     * Find documents by document type (case-insensitive)
     */
    List<Document> findByDocumentTypeContainingIgnoreCaseOrderByCreatedAtDesc(String documentType);

    /**
     * Find all documents ordered by creation date (newest first)
     */
    List<Document> findAllByOrderByCreatedAtDesc();

    /**
     * Find documents created within a certain time period
     */
    @Query("SELECT d FROM Document d WHERE d.createdAt >= :startDate ORDER BY d.createdAt DESC")
    List<Document> findRecentDocuments(@Param("startDate") java.time.LocalDateTime startDate);

    /**
     * Count documents by document type
     */
    @Query("SELECT d.documentType, COUNT(d) FROM Document d GROUP BY d.documentType")
    List<Object[]> countByDocumentType();

    /**
     * Find documents by file name pattern
     */
    List<Document> findByFileNameContainingIgnoreCaseOrderByCreatedAtDesc(String fileName);
}