import React, { useState, useRef, useCallback, useEffect } from 'react';
import { analyzeDocument, AnalysisResult } from './services/geminiService';
import { saveDocumentAnalysis, checkBackendHealth, SavedDocument } from './services/apiService';
import { CameraIcon, DocumentTextIcon, XMarkIcon, ArrowUpOnSquareIcon, ClockIcon } from './components/icons';
import Spinner from './components/Spinner';
import DocumentHistory from './components/DocumentHistory';

type AppState = 'idle' | 'capturing' | 'loading' | 'result' | 'error';

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('idle');
  const [source, setSource] = useState<{ file: File | null; dataUrl: string | null; mimeType: string }>({
    file: null,
    dataUrl: null,
    mimeType: '',
  });
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string>('');
  const [isBackendAvailable, setIsBackendAvailable] = useState<boolean>(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle');
  const [showHistory, setShowHistory] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const cleanupCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const startCamera = async () => {
    cleanupCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setAppState('capturing');
    } catch (err) {
      console.error("Camera error:", err);
      setError("Could not access the camera. Please ensure permissions are granted.");
      setAppState('error');
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const dataUrl = URL.createObjectURL(file);
      setSource({ file, dataUrl, mimeType: file.type });
      setAppState('loading');
    }
  };

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        cleanupCamera();
        setSource({ file: null, dataUrl, mimeType: 'image/jpeg' });
        setAppState('loading');
      }
    }
  };

  const handleReset = () => {
    cleanupCamera();
    setSource({ file: null, dataUrl: null, mimeType: '' });
    setAnalysis(null);
    setError('');
    setSaveStatus('idle');
    setAppState('idle');
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };
  
  useEffect(() => {
    const performAnalysis = async () => {
      if (appState !== 'loading' || (!source.file && !source.dataUrl)) {
        return;
      }

      setAnalysis(null);
      setError('');
      setSaveStatus('idle');

      try {
        let part;
        let imageDataForSave = '';
        let fileName = '';
        
        if (source.file) {
          part = await fileToGenerativePart(source.file);
          // Get base64 data for saving
          const fileReader = new FileReader();
          const base64Promise = new Promise<string>((resolve) => {
            fileReader.onloadend = () => resolve((fileReader.result as string).split(',')[1]);
            fileReader.readAsDataURL(source.file!);
          });
          imageDataForSave = await base64Promise;
          fileName = source.file.name;
        } else if (source.dataUrl) {
          const base64Data = source.dataUrl.split(',')[1];
          part = { inlineData: { data: base64Data, mimeType: source.mimeType } };
          imageDataForSave = base64Data;
          fileName = `camera_capture_${Date.now()}.jpg`;
        } else {
          throw new Error("No document or image source available.");
        }
        
        const result = await analyzeDocument(part);
        setAnalysis(result);
        setAppState('result');

        // Try to save to database if backend is available
        if (isBackendAvailable) {
          setSaveStatus('saving');
          try {
            await saveDocumentAnalysis(result, imageDataForSave, fileName, source.mimeType);
            setSaveStatus('saved');
          } catch (saveError) {
            console.warn('Failed to save to database:', saveError);
            setSaveStatus('failed');
          }
        }
      } catch (err) {
        console.error("Analysis error:", err);
        const errorMessage = err instanceof Error ? err.message : "An unknown error occurred during analysis.";
        setError(`Analysis failed: ${errorMessage}`);
        setAppState('error');
      }
    };

    performAnalysis();
  }, [appState, source, isBackendAvailable]);

  useEffect(() => {
    return () => cleanupCamera();
  }, [cleanupCamera]);

  // Check backend availability on component mount
  useEffect(() => {
    const checkBackend = async () => {
      const isAvailable = await checkBackendHealth();
      setIsBackendAvailable(isAvailable);
      if (!isAvailable) {
        console.warn('Backend server is not available. Documents will not be saved to database.');
      }
    };

    checkBackend();
  }, []);

  const renderContent = () => {
    switch (appState) {
      case 'idle':
        return (
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-gray-300 mb-6">How would you like to provide a document?</h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center gap-3 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 transition-transform transform hover:scale-105"
              >
                <ArrowUpOnSquareIcon />
                Upload File
              </button>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*,application/pdf" className="hidden" />
              <button
                onClick={startCamera}
                className="flex items-center justify-center gap-3 px-6 py-3 bg-teal-600 text-white font-semibold rounded-lg shadow-md hover:bg-teal-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 focus:ring-offset-gray-900 transition-transform transform hover:scale-105"
              >
                <CameraIcon />
                Scan with Camera
              </button>
            </div>
            
            {/* Show history button if backend is available */}
            {isBackendAvailable && (
              <div className="mt-8">
                <button
                  onClick={() => setShowHistory(true)}
                  className="flex items-center justify-center gap-3 px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 focus:ring-offset-gray-900 transition-transform transform hover:scale-105"
                >
                  <ClockIcon />
                  View History
                </button>
              </div>
            )}
          </div>
        );
      case 'capturing':
        return (
          <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
            <div className="w-full relative">
              <video ref={videoRef} className="w-full h-auto rounded-lg shadow-2xl mb-4" playsInline muted />
              <div className="absolute inset-0 border-4 border-teal-400/50 rounded-lg pointer-events-none animate-pulse"></div>
            </div>
            <canvas ref={canvasRef} className="hidden" />
            <div className="flex gap-4">
              <button
                onClick={handleCapture}
                className="px-8 py-3 bg-teal-600 text-white font-semibold rounded-full shadow-lg hover:bg-teal-500 transition-all transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 focus:ring-offset-gray-900"
                aria-label="Capture image"
              >
                <CameraIcon />
              </button>
              <button
                onClick={handleReset}
                className="px-8 py-3 bg-gray-600 text-white font-semibold rounded-lg shadow-md hover:bg-gray-500 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        );
      case 'loading':
        return (
          <div className="text-center">
            <Spinner />
            <p className="text-xl text-gray-400 mt-4 animate-pulse">Analyzing your document...</p>
          </div>
        );
      case 'result':
        return (
          <div className="w-full max-w-2xl mx-auto">
            {analysis ? (
              <>
                <div className="text-center mb-8">
                  <h2 className="text-3xl font-bold text-gray-200 mb-2 capitalize">{analysis.documentType}</h2>
                  <p className="text-gray-400 italic">{analysis.summary}</p>
                </div>
                <dl className="bg-gray-800 p-6 rounded-lg shadow-inner space-y-4">
                  {analysis.fields.map((field, index) => (
                    <div key={index} className="flex flex-col sm:flex-row justify-between sm:items-center border-b border-gray-700 pb-3 last:border-b-0 last:pb-0">
                      <dt className="text-sm font-medium text-gray-400 mb-1 sm:mb-0">{field.label}</dt>
                      <dd className="text-lg font-semibold text-teal-300 text-left sm:text-right break-words">{field.value}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : (
                <p className="text-center text-gray-400">No analysis results to display.</p>
            )}
            
            {/* Save status indicator */}
            {isBackendAvailable && (
              <div className="mt-6 text-center">
                {saveStatus === 'saving' && (
                  <p className="text-yellow-400 text-sm animate-pulse">💾 Saving to database...</p>
                )}
                {saveStatus === 'saved' && (
                  <p className="text-green-400 text-sm">✅ Document saved to database successfully!</p>
                )}
                {saveStatus === 'failed' && (
                  <p className="text-red-400 text-sm">❌ Failed to save to database (continuing without saving)</p>
                )}
              </div>
            )}
            
            {!isBackendAvailable && (
              <div className="mt-6 text-center">
                <p className="text-orange-400 text-sm">⚠️ Database not available - results not saved</p>
              </div>
            )}
            
            <button
              onClick={handleReset}
              className="mt-8 mx-auto flex items-center justify-center gap-3 px-6 py-3 bg-indigo-600 text-white font-semibold rounded-lg shadow-md hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 focus:ring-offset-gray-900 transition-transform transform hover:scale-105"
            >
              Analyze Another Document
            </button>
          </div>
        );
      case 'error':
        return (
          <div className="text-center w-full max-w-2xl mx-auto">
            <h2 className="text-2xl font-semibold text-red-500 mb-4">An Error Occurred</h2>
            <p className="bg-red-900/50 text-red-300 p-4 rounded-lg">{error}</p>
            <button
              onClick={handleReset}
              className="mt-6 flex items-center justify-center gap-3 px-6 py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-500 transition-colors"
            >
              <XMarkIcon />
              Try Again
            </button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-6 md:p-8 flex flex-col items-center">
      <header className="w-full max-w-5xl mx-auto text-center mb-10">
        <div className="flex items-center justify-center gap-4">
          <DocumentTextIcon />
          <h1 className="text-4xl sm:text-5xl font-extrabold bg-gradient-to-r from-indigo-400 to-teal-400 text-transparent bg-clip-text">
            Document Analyzer AI
          </h1>
        </div>
        <p className="mt-4 text-lg text-gray-400">
          Upload or scan any document, and let AI extract the key details for you.
        </p>
      </header>
      <main className="w-full max-w-5xl mx-auto flex-grow flex items-center justify-center bg-gray-800/50 rounded-2xl shadow-2xl border border-gray-700 p-8">
        {renderContent()}
      </main>
      <footer className="w-full max-w-5xl mx-auto text-center mt-8 text-gray-500">
        <p>Powered by Gemini</p>
      </footer>
      
      {/* Document History Modal */}
      {showHistory && (
        <DocumentHistory
          onClose={() => setShowHistory(false)}
          onDocumentSelect={(document: SavedDocument) => {
            // Convert saved document back to analysis format for display
            const analysisFromDoc: AnalysisResult = {
              documentType: document.documentType,
              summary: document.summary,
              fields: document.extractedFields || []
            };
            setAnalysis(analysisFromDoc);
            setAppState('result');
            setSaveStatus('saved'); // Already saved
            setShowHistory(false);
          }}
        />
      )}
    </div>
  );
};

export default App;
