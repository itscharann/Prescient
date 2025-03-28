import { FileWithPreview } from '@/lib/types';
import { FileUpload } from '@/components/ui/file-upload';
import { Button } from '@/components/ui/button';
import { ArrowUpCircle, FileText, Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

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
      <h2 className="text-2xl font-semibold mb-6">Upload Your Health Data</h2>
      
      <Card>
        <CardContent className="pt-6">
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-xl font-medium mb-3">Upload Health Report</h3>
              <p className="text-muted-foreground mb-6">
                Upload your health report in PDF format. We'll analyze your test results and provide
                personalized insights and recommendations.
              </p>
              
              <FileUpload
                accept=".pdf"
                maxSize={10 * 1024 * 1024} // 10MB
                onFileChange={onFileChange}
                file={file}
              />
            </div>
            
            <div className="flex flex-col">
              <h3 className="text-xl font-medium mb-3">Accepted Documents</h3>
              <div className="space-y-4 flex-1">
                <div className="flex items-start">
                  <FileText className="h-5 w-5 mr-2 mt-0.5 text-primary" />
                  <div>
                    <p className="font-medium">Lab Test Results</p>
                    <p className="text-sm text-muted-foreground">Blood tests, urine analysis, etc.</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <FileText className="h-5 w-5 mr-2 mt-0.5 text-primary" />
                  <div>
                    <p className="font-medium">Medical Reports</p>
                    <p className="text-sm text-muted-foreground">Patient summaries, discharge reports</p>
                  </div>
                </div>
                
                <div className="flex items-start">
                  <FileText className="h-5 w-5 mr-2 mt-0.5 text-primary" />
                  <div>
                    <p className="font-medium">Annual Health Checkups</p>
                    <p className="text-sm text-muted-foreground">Yearly physical reports, health screenings</p>
                  </div>
                </div>
              </div>
              
              <Button 
                className="w-full mt-4" 
                size="lg"
                onClick={handleSubmit}
                disabled={!file || isAnalyzing}
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <ArrowUpCircle className="mr-2 h-5 w-5" />
                    Analyze Report
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};

export default UploadSection;