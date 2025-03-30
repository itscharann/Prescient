import React, { useCallback, useState } from 'react';
import { FileWithPreview } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trash2, Upload, FileText, X, Check, AlertCircle } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface FileUploadProps {
  accept?: string;
  maxSize?: number;
  onFileChange: (file: FileWithPreview | null) => void;
  file: FileWithPreview | null;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  accept = '.pdf,.jpg,.jpeg,.png,.heic,.doc,.docx,*',
  maxSize = 10 * 1024 * 1024, // 10MB
  onFileChange,
  file
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<number>(0);
  const [isUploading, setIsUploading] = useState(false);
  
  const handleDrag = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);
  
  const validateAndProcessFile = (file: File) => {
    // Reset error state
    setError(null);
    
    // Check file size
    if (file.size > maxSize) {
      // Randomize error messages for size limit as well
      const sizeErrorMessages = [
        `Health record too large! Please upload a smaller file (max ${Math.round(maxSize / (1024 * 1024))}MB).`,
        `Whoa, that's a big file! Keep it under ${Math.round(maxSize / (1024 * 1024))}MB please.`,
        `Your file is too powerful for our servers! Max size: ${Math.round(maxSize / (1024 * 1024))}MB.`,
        `Size matters! Please keep your records under ${Math.round(maxSize / (1024 * 1024))}MB.`,
        `That's a heavyweight file. We need something under ${Math.round(maxSize / (1024 * 1024))}MB.`
      ];
      const randomSizeIndex = Math.floor(Math.random() * sizeErrorMessages.length);
      setError(sizeErrorMessages[randomSizeIndex]);
      return null;
    }
    
    // Check file type if accept is specified
    if (accept !== '*') {
      const fileType = file.type;
      const acceptTypes = accept.split(',').map(type => type.trim());
      
      if (!acceptTypes.some(type => {
        if (type.startsWith('.')) {
          // Check file extension
          return file.name.toLowerCase().endsWith(type.toLowerCase());
        } else {
          // Check MIME type
          return fileType === type || 
            (type.endsWith('/*') && fileType.startsWith(type.replace('*', '')));
        }
      })) {
        // Randomize error messages
        const errorMessages = [
          "Almost had us! But we need valid health records for real insights. Try again.",
          "Nice trick, but our AI only works with real health data. Let's keep it legit.",
          "Clever! But we're here for serious health insights—upload valid records.",
          "We see what you did there. Now, how about some actual health data?",
          "Good one! But AI can't predict much from fake records. Let's do this right."
        ];
        const randomIndex = Math.floor(Math.random() * errorMessages.length);
        setError(errorMessages[randomIndex]);
        return null;
      }
    }
    
    // Create a URL for the file preview
    const fileWithPreview = Object.assign(file, {
      preview: URL.createObjectURL(file)
    }) as FileWithPreview;
    
    // Simulate upload progress
    simulateUploadProgress(file);
    
    return fileWithPreview;
  };
  
  const simulateUploadProgress = (file: File) => {
    setIsUploading(true);
    setProgress(0);
    
    const totalTime = 1000; // 1 second
    const interval = 50; // update every 50ms
    const steps = totalTime / interval;
    let currentStep = 0;
    
    const progressInterval = setInterval(() => {
      currentStep++;
      const nextProgress = Math.min(Math.round((currentStep / steps) * 100), 100);
      setProgress(nextProgress);
      
      if (currentStep >= steps) {
        clearInterval(progressInterval);
        setIsUploading(false);
      }
    }, interval);
  };
  
  const handleDrop = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      const fileWithPreview = validateAndProcessFile(droppedFile);
      
      if (fileWithPreview) {
        onFileChange(fileWithPreview);
      }
    }
  }, [maxSize, accept, onFileChange]);
  
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const selectedFile = e.target.files[0];
      const fileWithPreview = validateAndProcessFile(selectedFile);
      
      if (fileWithPreview) {
        onFileChange(fileWithPreview);
      }
      
      // Reset the input
      e.target.value = '';
    }
  };
  
  const handleRemoveFile = () => {
    if (file && file.preview) {
      URL.revokeObjectURL(file.preview);
    }
    onFileChange(null);
    setError(null);
  };
  
  return (
    <div className="space-y-2">
      {!file ? (
        <>
          <div
            className={`border-2 border-dashed cursor-pointer transition-colors rounded-lg ${
              isDragging 
                ? 'border-blue-400 bg-blue-50' 
                : 'border-gray-300 hover:border-blue-300'
            }`}
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => document.getElementById('file-upload')?.click()}
          >
            <div className="py-8 flex flex-col items-center justify-center space-y-2 text-center">
              <div className="h-14 w-14 bg-blue-100 rounded-full flex items-center justify-center mb-2">
                <Upload className="h-7 w-7 text-blue-500" />
              </div>
              <div className="text-center">
                <p className="font-medium text-gray-700 text-center">
                  Drag and drop your health record here
                </p>
                <p className="text-sm text-gray-500 mt-1 text-center">
                  or <span className="text-blue-500 font-medium">browse records</span>
                </p>
              </div>
              <input
                id="file-upload"
                type="file"
                accept={accept}
                onChange={handleFileInputChange}
                className="hidden"
              />
            </div>
          </div>
          
          {error && (
            <div className="flex items-center justify-center text-red-600 text-sm mt-4">
              <div className="flex items-center bg-red-50 border border-red-100 rounded-lg px-4 py-3 max-w-md">
                <AlertCircle className="h-5 w-5 mr-2 text-red-500 flex-shrink-0" />
                <span className="text-center">{error}</span>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
          <div className="p-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-50 p-2 rounded">
                  <FileText className="h-6 w-6 text-blue-500" />
                </div>
                <div className="max-w-[200px]">
                  <p className="font-medium text-sm truncate">{file.name}</p>
                  <p className="text-xs text-gray-500">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
              </div>
              
              <div className="flex space-x-2">
                {!isUploading ? (
                  <>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveFile();
                      }}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                      <Check className="h-4 w-4 text-green-600" />
                    </div>
                  </>
                ) : (
                  <div className="text-xs text-gray-500">
                    {progress}%
                  </div>
                )}
              </div>
            </div>
            
            {isUploading && (
              <Progress 
                value={progress} 
                className="h-1 mt-3 bg-gray-100" 
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};