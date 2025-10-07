package com.documentanalyzer.controller;

import com.documentanalyzer.model.Document;
import com.documentanalyzer.service.DocumentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = "*") // Configure properly for production
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    /**
     * Save a new document analysis
     */
    @PostMapping
    public ResponseEntity<?> saveDocument(@RequestBody Document document) {
        try {
            System.out.println("Received document: " + document);
            Document savedDocument = documentService.saveDocument(document);
            return ResponseEntity.status(HttpStatus.CREATED).body(savedDocument);
        } catch (Exception e) {
            System.err.println("Error saving document: " + e.getMessage());
            e.printStackTrace();
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to save document: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get all documents
     */
    @GetMapping
    public ResponseEntity<?> getAllDocuments(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Integer limit) {
        try {
            System.out.println("GET /api/documents called - type: " + type + ", limit: " + limit);
            List<Document> documents;
            
            if (type != null && !type.trim().isEmpty()) {
                documents = documentService.getDocumentsByType(type);
            } else {
                documents = documentService.getAllDocuments(limit);
            }
            
            System.out.println("Returning " + documents.size() + " documents");
            return ResponseEntity.ok(documents);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to fetch documents: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get a specific document by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getDocumentById(@PathVariable Long id) {
        try {
            Optional<Document> document = documentService.getDocumentById(id);
            
            if (document.isPresent()) {
                return ResponseEntity.ok(document.get());
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Document not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to fetch document: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Update a document
     */
    @PutMapping("/{id}")
    public ResponseEntity<?> updateDocument(@PathVariable Long id, @RequestBody Document updatedDocument) {
        try {
            Document result = documentService.updateDocument(id, updatedDocument);
            
            if (result != null) {
                return ResponseEntity.ok(result);
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Document not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to update document: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Delete a document
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDocument(@PathVariable Long id) {
        try {
            boolean deleted = documentService.deleteDocument(id);
            
            if (deleted) {
                Map<String, String> response = new HashMap<>();
                response.put("message", "Document deleted successfully");
                return ResponseEntity.ok(response);
            } else {
                Map<String, String> error = new HashMap<>();
                error.put("error", "Document not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
            }
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to delete document: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Get document statistics
     */
    @GetMapping("/stats")
    public ResponseEntity<?> getDocumentStatistics() {
        try {
            Map<String, Object> stats = documentService.getDocumentStatistics();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", "Failed to fetch document statistics: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
}