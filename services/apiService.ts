// Service for communicating with the backend API
import { AnalysisResult } from './geminiService';

const API_BASE_URL = process.env.BACKEND_URL || 'http://localhost:8080/api';

export interface SavedDocument {
  id: number;
  documentType: string;
  summary: string;
  extractedFields: any;
  imageData?: string;
  fileName?: string;
  mimeType: string;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentStats {
  totalDocuments: number;
  documentTypes: Record<string, number>;
  recentDocuments: Array<{
    id: number;
    documentType: string;
    summary: string;
    createdAt: string;
  }>;
}

// Convert analysis result to the format expected by the backend
const prepareDocumentForSave = (
  analysis: AnalysisResult, 
  imageData?: string, 
  fileName?: string, 
  mimeType: string = 'image/jpeg'
) => {
  return {
    documentType: analysis.documentType,
    summary: analysis.summary,
    extractedFields: analysis.fields,
    imageData: imageData,
    fileName: fileName,
    mimeType: mimeType
  };
};

// Save a document analysis result to the database
export const saveDocumentAnalysis = async (
  analysis: AnalysisResult,
  imageData?: string,
  fileName?: string,
  mimeType: string = 'image/jpeg'
): Promise<SavedDocument> => {
  try {
    const documentData = prepareDocumentForSave(analysis, imageData, fileName, mimeType);
    
    const response = await fetch(`${API_BASE_URL}/documents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(documentData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error saving document:', error);
    throw new Error(`Failed to save document: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Get all saved documents
export const getAllDocuments = async (limit?: number): Promise<SavedDocument[]> => {
  try {
    const url = new URL(`${API_BASE_URL}/documents`);
    if (limit) {
      url.searchParams.append('limit', limit.toString());
    }

    console.log('Fetching from URL:', url.toString());
    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    console.log('Raw API response:', data);
    console.log('Response type:', typeof data);
    console.log('Is array:', Array.isArray(data));
    
    return data;
  } catch (error) {
    console.error('Error fetching documents:', error);
    throw new Error(`Failed to fetch documents: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Get documents by type
export const getDocumentsByType = async (type: string): Promise<SavedDocument[]> => {
  try {
    const url = new URL(`${API_BASE_URL}/documents`);
    url.searchParams.append('type', type);

    const response = await fetch(url.toString());

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching documents by type:', error);
    throw new Error(`Failed to fetch documents: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Get a specific document by ID
export const getDocumentById = async (id: number): Promise<SavedDocument | null> => {
  try {
    const response = await fetch(`${API_BASE_URL}/documents/${id}`);

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching document by ID:', error);
    throw new Error(`Failed to fetch document: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Delete a document
export const deleteDocument = async (id: number): Promise<void> => {
  try {
    const response = await fetch(`${API_BASE_URL}/documents/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
      throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
    }
  } catch (error) {
    console.error('Error deleting document:', error);
    throw new Error(`Failed to delete document: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Get document statistics
export const getDocumentStats = async (): Promise<DocumentStats> => {
  try {
    const response = await fetch(`${API_BASE_URL}/documents/stats`);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching document statistics:', error);
    throw new Error(`Failed to fetch statistics: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

// Check if backend is available
export const checkBackendHealth = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL.replace('/api', '')}/health`, {
      method: 'GET',
      timeout: 5000,
    } as RequestInit);

    return response.ok;
  } catch (error) {
    console.error('Backend health check failed:', error);
    return false;
  }
};