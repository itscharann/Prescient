import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { FileWithPreview } from '@/lib/types';
import { UploadCloud, X, FileText } from 'lucide-react';

interface FileUploadProps {
  accept?: string;
  maxSize?: number;
  onFileChange: (file: File | null) => void;
  file: FileWithPreview | null;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept = ".pdf",
  maxSize = 10 * 1024 * 1024, // 10MB default
  onFileChange,
  file
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [showProgress, setShowProgress] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  const validateAndProcessFile = (file: File) => {
    // Check file type
    if (!file.type.includes('pdf')) {
      alert('Please upload a PDF file.');
      return;
    }

    // Check file size
    if (file.size > maxSize) {
      alert(`File size exceeds the maximum limit of ${maxSize / (1024 * 1024)}MB.`);
      return;
    }

    // Show progress indicator
    setShowProgress(true);
    simulateUploadProgress(file);
  };

  const simulateUploadProgress = (file: File) => {
    let progress = 0;
    setUploadProgress(0);

    const interval = setInterval(() => {
      progress += 5;
      setUploadProgress(progress);
      
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setShowProgress(false);
          
          // Create a file with preview for display
          const fileWithPreview = file as FileWithPreview;
          fileWithPreview.preview = URL.createObjectURL(file);
          
          onFileChange(fileWithPreview);
        }, 500);
      }
    }, 50);
  };

  const handleRemoveFile = () => {
    onFileChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return bytes + ' bytes';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="mb-6">
      <div 
        className={`border-2 border-dashed ${isDragging ? 'border-primary' : 'border-primary-light'} rounded-lg p-8 ${file ? 'bg-white' : 'bg-primary-light/30 hover:bg-primary-light/50'} cursor-pointer transition`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !file && fileInputRef.current?.click()}
      >
        {!file && (
          <>
            <div className="flex flex-col items-center text-center">
              <UploadCloud className="h-12 w-12 text-primary mb-4" />
              <p className="text-neutral-700 mb-2">Drag and drop your medical records (PDF)</p>
              <p className="text-neutral-500 text-sm">or</p>
              
              <Button variant="default" className="mt-4">
                <UploadCloud className="mr-2 h-4 w-4" /> Upload Files
              </Button>
              <input 
                type="file" 
                ref={fileInputRef}
                accept={accept} 
                className="hidden" 
                onChange={handleFileInputChange}
              />
            </div>
          </>
        )}
      </div>
      
      {showProgress && (
        <div className="mt-4">
          <Progress value={uploadProgress} className="h-2.5 w-full" />
          <p className="text-sm text-neutral-600 mt-2">
            Uploading and processing... {uploadProgress}%
          </p>
        </div>
      )}
      
      {file && (
        <div className="mt-4 p-3 bg-primary-light rounded-lg flex items-center">
          <div className="bg-primary rounded-full p-2 text-white mr-3">
            <FileText className="h-4 w-4" />
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium text-neutral-800 truncate">{file.name}</p>
            <p className="text-xs text-neutral-600">{formatFileSize(file.size)}</p>
          </div>
          <button 
            className="text-neutral-400 hover:text-destructive"
            onClick={handleRemoveFile}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
};

export default FileUpload;
