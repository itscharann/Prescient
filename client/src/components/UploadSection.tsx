import { FileWithPreview } from '@/lib/types';
import { FileUpload } from '@/components/ui/file-upload';
import { Button } from '@/components/ui/button';
import { ArrowUpFromLine, FileText, Loader2, Upload } from 'lucide-react';

interface UploadSectionProps {
  onAnalyze: (file: File) => void;
  isAnalyzing: boolean;
  file: FileWithPreview | null;
  onFileChange: (file: FileWithPreview | null) => void;
}

const UploadSection: React.FC<UploadSectionProps> = ({ 
  onAnalyze, 
  isAnalyzing, 
  file, 
  onFileChange 
}) => {
  const handleSubmit = () => {
    if (file) {
      onAnalyze(file);
    }
  };

  return (
    <section>
      <div className="bg-gray-50 text-gray-800 p-8 rounded-lg border border-gray-200 border-dashed">
        <div className="text-center max-w-3xl mx-auto">
          <p className="text-lg font-medium mb-6 text-gray-700">
            Drop your medical records, test results, and health data to 
            get personalized insights and predictions.
          </p>
          
          <div className="space-y-6">
            <FileUpload
              accept=".pdf"
              maxSize={10 * 1024 * 1024} // 10MB
              onFileChange={onFileChange}
              file={file}
            />
            
            {file && (
              <div className="flex justify-center mt-6">
                <Button 
                  onClick={handleSubmit}
                  disabled={isAnalyzing}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-full"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload Files
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default UploadSection;