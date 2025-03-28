import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { FileWithPreview, HealthAnalysis, CommunityChannel } from '@/lib/types';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

// Components
import UploadSection from './UploadSection';
import ResultsSection from './ResultsSection';
import CommunitySection from './CommunitySection';

export default function HealthAnalysisApp() {
  const [file, setFile] = useState<FileWithPreview | null>(null);
  const [analysis, setAnalysis] = useState<HealthAnalysis | null>(null);
  const [communities, setCommunities] = useState<CommunityChannel[]>([]);
  const { toast } = useToast();

  // Setup mutation for file upload and analysis
  const analysisMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await apiRequest('POST', '/api/health/analyze', undefined, formData);
      const data = await response.json();
      
      return data;
    },
    onSuccess: (data) => {
      setAnalysis(data.analysis);
      setCommunities(data.communities);
      toast({
        title: 'Analysis Complete',
        description: 'Your health data has been analyzed successfully.',
      });
    },
    onError: (error: any) => {
      console.error('Analysis failed:', error);
      
      // Check if this is the non-health data validation error
      if (error.response && error.response.status === 400) {
        error.response.json().then((data: any) => {
          if (data && !data.isValidHealthData) {
            toast({
              title: 'Not Health Data',
              description: data.message || 'Haha! Caught you there! Please upload valid health records!',
              variant: 'destructive',
            });
          } else {
            toast({
              title: 'Analysis Failed',
              description: data.message || 'Failed to analyze your health data. Please try again.',
              variant: 'destructive',
            });
          }
        }).catch(() => {
          // If json parsing fails, show generic error
          toast({
            title: 'Analysis Failed',
            description: error.message || 'Failed to analyze your health data. Please try again.',
            variant: 'destructive',
          });
        });
      } else {
        toast({
          title: 'Analysis Failed',
          description: error.message || 'Failed to analyze your health data. Please try again.',
          variant: 'destructive',
        });
      }
    },
  });

  const handleAnalyze = (file: File) => {
    analysisMutation.mutate(file);
  };

  const handleFileChange = (newFile: FileWithPreview | null) => {
    // Reset analysis if file is cleared
    if (!newFile && file) {
      setAnalysis(null);
      setCommunities([]);
    }
    setFile(newFile);
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <header className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2 flex items-center justify-center">
          Less guessing, more living <span className="text-yellow-400 ml-2">✨</span>
        </h1>
      </header>

      {/* Full-width upload section at the top */}
      <div className="mb-8">
        <UploadSection 
          onAnalyze={handleAnalyze} 
          isAnalyzing={analysisMutation.isPending} 
          file={file}
          onFileChange={handleFileChange}
        />
      </div>
      
      {/* Two-column layout for results and community */}
      {(analysis || analysisMutation.isPending) && (
        <div className="grid gap-8 grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ResultsSection 
              analysis={analysis} 
              isAnalyzing={analysisMutation.isPending} 
            />
          </div>
          
          <div className="lg:col-span-5 space-y-8">
            {/* Only show community section when analysis exists */}
            {analysis && (
              <CommunitySection 
                analysis={analysis} 
                communities={communities} 
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}