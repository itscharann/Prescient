import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import FileUpload from '@/components/ui/file-upload';
import { FileWithPreview } from '@/lib/types';
import { Sparkle } from 'lucide-react';

interface UploadSectionProps {
  onAnalyze: (file: File) => void;
  isAnalyzing: boolean;
}

const UploadSection: React.FC<UploadSectionProps> = ({ onAnalyze, isAnalyzing }) => {
  const [file, setFile] = useState<FileWithPreview | null>(null);

  const handleFileChange = (newFile: File | null) => {
    setFile(newFile);
  };

  const handleAnalyze = () => {
    if (file) {
      onAnalyze(file);
    }
  };

  return (
    <section className="mb-10">
      <div className="border-2 border-dashed border-neutral-300 rounded-xl p-8 text-center bg-white">
        <div className="max-w-md mx-auto">
          <p className="text-lg text-neutral-700 mb-6">
            Drop your medical records, test results, and health data to get personalized insights and predictions.
          </p>
          
          <FileUpload
            onFileChange={handleFileChange}
            file={file}
          />
          
          {file && (
            <Button 
              onClick={handleAnalyze} 
              disabled={isAnalyzing}
              className="w-full md:w-auto"
            >
              <Sparkle className="mr-2 h-4 w-4" /> Analyze Data
            </Button>
          )}
        </div>
      </div>
    </section>
  );
};

export default UploadSection;
