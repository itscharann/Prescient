import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { FileWithPreview, HealthAnalysis, CommunityChannel } from '@/lib/types';
import { apiRequest, ApiError } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

// Components
import UploadSection from './UploadSection';
import ResultsSection from './ResultsSection';
import CommunitySection from './CommunitySection';
import TokenInfoCard from './TokenInfoCard';

export default function HealthAnalysisApp() {
  const [file, setFile] = useState<FileWithPreview | null>(null);
  const [analysis, setAnalysis] = useState<HealthAnalysis | null>(null);
  const [communities, setCommunities] = useState<CommunityChannel[]>([]);
  const [tokenId, setTokenId] = useState<string | null>(null);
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
      if (data.token) {
        setTokenId(data.token);
      }
      toast({
        title: 'Analysis Complete',
        description: 'Your health data has been analyzed successfully.',
      });
    },
    onError: async (error: any) => {
      console.error('Analysis failed:', error);
      
      // Check if this is an API error with response data
      if (error instanceof ApiError) {
        try {
          const data = await error.response.json();
          
          // Handle specific validation error for non-health data
          if (data && !data.isValidHealthData) {
            toast({
              title: 'Not Health Data',
              description: data.message || 'Uh-oh! That file looks about as healthy as a donut. Try a valid health record',
              variant: 'destructive',
            });
          } else {
            // Other API errors with response data
            toast({
              title: 'Analysis Failed',
              description: data.message || 'Oops! That file’s feeling under the weather. Try uploading a real health record',
              variant: 'destructive',
            });
          }
        } catch (jsonError) {
          // If JSON parsing fails, use the response status text
          toast({
            title: 'Analysis Failed',
            description: `Error ${error.response.status}: ${error.response.statusText}`,
            variant: 'destructive',
          });
        }
      } else {
        // Generic errors (network issues, etc.)
        toast({
          title: 'Analysis Failed',
          description: error.message || 'Not quite! This file isn't passing its own health check. Give it another shot',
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
      setTokenId(null);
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
        <>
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
                <>
                  <CommunitySection 
                    analysis={analysis} 
                    communities={communities} 
                  />
                  
                  {/* Display token info below community section if available */}
                  {tokenId && (
                    <div className="mt-6">
                      <TokenInfoCard tokenId={tokenId} />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
          
          {/* Footer disclaimer */}
          <footer className="mt-12 py-4 border-t border-gray-200">
            <p className="text-center text-gray-500 text-sm">
              Your health data is not stored. This is a simulated test result.
            </p>
          </footer>
        </>
      )}
    </div>
  );
}