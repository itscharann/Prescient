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
    onError: (error: Error) => {
      console.error('Analysis failed:', error);
      toast({
        title: 'Analysis Failed',
        description: error.message || 'Failed to analyze your health data. Please try again.',
        variant: 'destructive',
      });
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
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <header className="text-center mb-10">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 flex items-center justify-center">
          Less guessing, more living <span className="text-yellow-400 ml-2">✨</span>
        </h1>
      </header>

      <div className="space-y-12">
        <UploadSection 
          onAnalyze={handleAnalyze} 
          isAnalyzing={analysisMutation.isPending} 
          file={file}
          onFileChange={handleFileChange}
        />
        
        {(analysis || analysisMutation.isPending) && (
          <ResultsSection 
            analysis={analysis} 
            isAnalyzing={analysisMutation.isPending} 
          />
        )}
        
        {analysis && communities.length > 0 && (
          <CommunitySection 
            analysis={analysis} 
            communities={communities} 
          />
        )}
      </div>
    </div>
  );
}