package com.documentanalyzer.service;

import com.documentanalyzer.model.Document;
import com.documentanalyzer.repository.DocumentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class DocumentService {

    @Autowired
    private DocumentRepository documentRepository;

    /**
     * Save a new document
     */
    public Document saveDocument(Document document) {
        // Set default values for required fields if they are null, empty, or string "null"
        if (document.getDocumentType() == null || document.getDocumentType().trim().isEmpty() 
            || "null".equals(document.getDocumentType())) {
            document.setDocumentType("Unknown Document");
        }
        
        if (document.getMimeType() == null || document.getMimeType().trim().isEmpty() 
            || "null".equals(document.getMimeType())) {
            document.setMimeType("application/octet-stream");
        }
        
        if (document.getSummary() == null || document.getSummary().trim().isEmpty()) {
            document.setSummary("Document processed successfully");
        }
        
        if (document.getFileName() == null || "null".equals(document.getFileName())) {
            document.setFileName("unknown_file");
        }
        
        // Initialize extractedFields if null
        if (document.getExtractedFields() == null) {
            document.setExtractedFields(new java.util.ArrayList<>());
        }
        
        // Set timestamps
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        if (document.getCreatedAt() == null) {
            document.setCreatedAt(now);
        }
        document.setUpdatedAt(now);
        
        System.out.println("Saving document with defaults applied: " + document);
        return documentRepository.save(document);
    }

    /**
     * Get all documents
     */
    public List<Document> getAllDocuments() {
        return documentRepository.findAllByOrderByCreatedAtDesc();
    }

    /**
     * Get documents with limit
     */
    public List<Document> getAllDocuments(Integer limit) {
        if (limit != null && limit > 0) {
            Pageable pageable = PageRequest.of(0, limit);
            return documentRepository.findAll(pageable).getContent();
        }
        return getAllDocuments();
    }

    /**
     * Get document by ID
     */
    public Optional<Document> getDocumentById(Long id) {
        return documentRepository.findById(id);
    }

    /**
     * Get documents by type
     */
    public List<Document> getDocumentsByType(String documentType) {
        return documentRepository.findByDocumentTypeContainingIgnoreCaseOrderByCreatedAtDesc(documentType);
    }

    /**
     * Update document
     */
    public Document updateDocument(Long id, Document updatedDocument) {
        return documentRepository.findById(id)
                .map(document -> {
                    if (updatedDocument.getDocumentType() != null) {
                        document.setDocumentType(updatedDocument.getDocumentType());
                    }
                    if (updatedDocument.getSummary() != null) {
                        document.setSummary(updatedDocument.getSummary());
                    }
                    if (updatedDocument.getExtractedFields() != null) {
                        document.setExtractedFields(updatedDocument.getExtractedFields());
                    }
                    return documentRepository.save(document);
                })
                .orElse(null);
    }

    /**
     * Delete document
     */
    public boolean deleteDocument(Long id) {
        if (documentRepository.existsById(id)) {
            documentRepository.deleteById(id);
            return true;
        }
        return false;
    }

    /**
     * Get document statistics
     */
    public Map<String, Object> getDocumentStatistics() {
        List<Document> allDocuments = getAllDocuments();
        List<Object[]> typeCount = documentRepository.countByDocumentType();
        
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalDocuments", allDocuments.size());
        
        // Document types count
        Map<String, Long> documentTypes = new HashMap<>();
        for (Object[] result : typeCount) {
            documentTypes.put((String) result[0], (Long) result[1]);
        }
        stats.put("documentTypes", documentTypes);
        
        // Recent documents (top 5)
        List<Document> recentDocuments = allDocuments.stream()
                .limit(5)
                .map(doc -> {
                    Document summary = new Document();
                    summary.setId(doc.getId());
                    summary.setDocumentType(doc.getDocumentType());
                    summary.setSummary(doc.getSummary());
                    summary.setCreatedAt(doc.getCreatedAt());
                    return summary;
                })
                .toList();
        stats.put("recentDocuments", recentDocuments);
        
        return stats;
    }
}