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
      <div className="bg-gray-50 text-gray-800 p-8 rounded-lg border border-gray-200 border-dashed max-w-4xl mx-auto animate-fade-in-slow">
        <div className="text-center mb-6 animate-slide-down-fade">
          <h2 className="text-xl font-semibold text-gray-800">Upload Your Health Record</h2>
          <p className="text-base text-gray-600 mt-2 max-w-2xl mx-auto">
            Your health, your control.
          </p>
          <p className="text-base text-gray-600 mt-2 max-w-2xl mx-auto font-medium">
            Unlock predictive AI; personalized health insights at your fingertips.
          </p>
        </div>
        
        <div className="max-w-md mx-auto animate-fade-in" style={{ animationDelay: '0.3s' }}>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-medium text-gray-700">Select health record</h3>
            {file && (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => onFileChange(null)} 
                className="text-xs border-gray-300 text-gray-600 hover:bg-gray-50 animate-fade-in"
              >
                <ArrowUpFromLine className="mr-1 h-3 w-3" />
                Fresh upload
              </Button>
            )}
          </div>

          <div className="animate-slide-up-fade" style={{ animationDelay: '0.5s' }}>
            <FileUpload
              accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,*"
              maxSize={10 * 1024 * 1024} // 10MB
              onFileChange={onFileChange}
              file={file}
            />
            
            <p className="text-xs text-gray-500 mt-3 text-center">
              Supports PDF, JPG, PNG, and other formats. Max size: 10MB
            </p>
          </div>
          
          {file && (
            <div className="flex justify-center mt-6 animate-fade-in" style={{ animationDelay: '0.7s' }}>
              <Button 
                onClick={handleSubmit}
                disabled={isAnalyzing}
                className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-2 rounded-full transition-all duration-300 hover:scale-105"
                size="lg"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-5 w-5" />
                    Analyze Health Record
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </div>
      
      {/* Breaker to show distinction between input and output */}
      {(file || isAnalyzing) && (
        <div className="my-8 flex items-center animate-fade-in-slow" style={{ animationDelay: '0.8s' }}>
          <div className="h-px bg-gray-200 flex-1"></div>
          <div className="px-4 text-gray-500 text-sm font-medium">ANALYSIS RESULTS</div>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>
      )}
    </section>
  );
};

export default UploadSection;