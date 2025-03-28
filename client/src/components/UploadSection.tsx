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
      <div className="bg-gray-50 text-gray-800 p-6 rounded-lg border border-gray-200 border-dashed">
        <div className="grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 text-left">
            <div>
              <p className="text-lg font-medium text-gray-700">
                Your health, your control—securely store, access, and understand your medical history anytime.
              </p>
              <p className="text-base text-gray-600 mt-2">
                Unlock predictive AI—personalized health insights at your fingertips
              </p>
            </div>
          </div>
          
          <div className="md:col-span-7">
            <FileUpload
              accept=".pdf"
              maxSize={10 * 1024 * 1024} // 10MB
              onFileChange={onFileChange}
              file={file}
            />
            
            {file && (
              <div className="flex justify-center mt-4">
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
                      Analyze Health Data
                    </>
                  )}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Breaker to show distinction between input and output */}
      {(file || isAnalyzing) && (
        <div className="my-8 flex items-center">
          <div className="h-px bg-gray-200 flex-1"></div>
          <div className="px-4 text-gray-500 text-sm font-medium">ANALYSIS RESULTS</div>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>
      )}
    </section>
  );
};

export default UploadSection;