import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { apiService } from '../../lib/api';
import { UploadedDoc, DocumentAnalysisResult } from '../../types';

const SmartDocumentUpload: React.FC = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedDoc[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<DocumentAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setError(null);
    setAnalysisResult(null);

    try {
      setUploadProgress(25);
      const response = await apiService.uploadDocument(file);
      setUploadProgress(75);
      
      setAnalysisResult(response.analysis);
      setUploadProgress(100);
      
      await loadDocuments();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  }, []);

  const loadDocuments = async () => {
    try {
      const documents = await apiService.getDocuments();
      setUploadedFiles(documents);
    } catch (err) {
      console.error('Failed to load documents:', err);
    }
  };

  React.useEffect(() => {
    loadDocuments();
  }, []);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const fakeEvent = {
        target: { files }
      } as React.ChangeEvent<HTMLInputElement>;
      handleFileUpload(fakeEvent);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div
        className="border-2 border-dashed border-secondary-300 rounded-lg p-6 sm:p-8 text-center hover:border-secondary-400 transition-all duration-200 bg-gradient-to-br from-secondary-50/30 to-accent-50/30"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <Upload className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-secondary-400 mb-3 sm:mb-4" />
        <h3 className="text-base sm:text-lg font-medium text-secondary-900 mb-2">Upload RFP Document</h3>
        <p className="text-sm sm:text-base text-slate-600 mb-4 px-2">
          Drag and drop your RFP document here, or click to browse
        </p>
        <input
          type="file"
          accept=".pdf,.doc,.docx,.txt,.md"
          onChange={handleFileUpload}
          className="hidden"
          id="file-upload"
          disabled={isUploading}
        />
        <label htmlFor="file-upload">
          <Button 
            asChild 
            disabled={isUploading}
            className="touch-target bg-gradient-to-r from-secondary-500 to-accent-500 hover:from-secondary-600 hover:to-accent-600 text-white shadow-md hover:shadow-lg transition-all duration-200"
          >
            <span className="cursor-pointer">
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Upload className="mr-2 h-4 w-4" />
                  Choose File
                </>
              )}
            </span>
          </Button>
        </label>
        <p className="text-xs sm:text-sm text-slate-500 mt-3">
          Supported formats: PDF, DOC, DOCX, TXT, MD
        </p>
      </div>

      {isUploading && (
        <div className="space-y-2 p-4 bg-white/60 rounded-lg border border-secondary-200">
          <div className="flex items-center justify-between text-sm">
            <span className="text-secondary-700 font-medium">Analyzing document...</span>
            <span className="text-secondary-600 font-semibold">{uploadProgress}%</span>
          </div>
          <Progress value={uploadProgress} className="w-full h-2" />
        </div>
      )}

      {error && (
        <Alert variant="destructive" className="border-red-200 bg-red-50">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">{error}</AlertDescription>
        </Alert>
      )}

      {analysisResult && (
        <Card className="border-accent-200 bg-gradient-to-br from-accent-50/50 to-primary-50/50 animate-fade-in">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="flex items-center gap-2 text-accent-700">
              <CheckCircle className="h-5 w-5 text-green-600" />
              Document Analysis Complete
            </CardTitle>
            <CardDescription className="text-sm">
              AI-powered analysis of your RFP document
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-accent-800 mb-2 text-sm">Extracted Requirements</h4>
              <div className="bg-white/80 p-3 rounded-md border border-accent-200 shadow-sm">
                <p className="text-sm text-slate-700 leading-relaxed">
                  {analysisResult.extracted_requirements}
                </p>
              </div>
            </div>
            
            {analysisResult.key_points && analysisResult.key_points.length > 0 && (
              <div>
                <h4 className="font-medium text-accent-800 mb-2 text-sm">Key Points</h4>
                <div className="bg-white/80 p-3 rounded-md border border-accent-200 shadow-sm">
                  <ul className="list-disc list-inside space-y-1">
                    {analysisResult.key_points.map((point, index) => (
                      <li key={index} className="text-sm text-slate-700 leading-relaxed">{point}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {analysisResult.deadlines && analysisResult.deadlines.length > 0 && (
              <div>
                <h4 className="font-medium text-accent-800 mb-2 text-sm">Important Deadlines</h4>
                <div className="bg-white/80 p-3 rounded-md border border-accent-200 shadow-sm">
                  <ul className="list-disc list-inside space-y-1">
                    {analysisResult.deadlines.map((deadline, index) => (
                      <li key={index} className="text-sm text-slate-700 leading-relaxed">{deadline}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {analysisResult.budget_info && (
              <div>
                <h4 className="font-medium text-accent-800 mb-2 text-sm">Budget Information</h4>
                <div className="bg-white/80 p-3 rounded-md border border-accent-200 shadow-sm">
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {analysisResult.budget_info}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {uploadedFiles.length > 0 && (
        <Card className="border-primary-200 bg-gradient-to-br from-primary-50/50 to-secondary-50/50">
          <CardHeader className="pb-3 sm:pb-4">
            <CardTitle className="text-primary-700">Uploaded Documents</CardTitle>
            <CardDescription className="text-sm">
              Previously uploaded and analyzed documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {uploadedFiles.map((doc) => (
                <div key={doc.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3 bg-white/80 border border-primary-200 rounded-lg shadow-sm">
                  <div className="flex items-center gap-3 flex-1">
                    <FileText className="h-5 w-5 text-primary-600 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-sm text-primary-900 truncate">{doc.file_path.split('/').pop()}</p>
                      <p className="text-xs text-slate-500">
                        Processed {new Date(doc.processed_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="touch-target text-xs border-primary-300 hover:bg-primary-50 flex-shrink-0"
                  >
                    View Analysis
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SmartDocumentUpload;
