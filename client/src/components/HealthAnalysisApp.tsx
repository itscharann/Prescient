import React, { useState, useEffect } from 'react';
import { useToast } from "@/hooks/use-toast";
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import UploadSection from './UploadSection';
import ResultsSection from './ResultsSection';
import CommunitySection from './CommunitySection';
import { HealthAnalysis, CommunityChannel } from '@shared/schema';
import Sparkles from './ui/sparkles';

const HealthAnalysisApp: React.FC = () => {
  const [analysis, setAnalysis] = useState<HealthAnalysis | null>(null);
  const [communities, setCommunities] = useState<CommunityChannel[]>([]);
  const { toast } = useToast();

  const analyzeFile = useMutation({
    mutationFn: async (file: File) => {
      console.log("Analyzing file:", file.name, file.type, file.size);
      
      const formData = new FormData();
      formData.append('file', file);
      
      console.log("FormData created with file");
      
      const response = await apiRequest('POST', '/api/health/analyze', undefined, formData);
      console.log("Response received:", response.status);
      return response.json();
    },
    onSuccess: (data) => {
      console.log("Analysis succeeded:", data);
      setAnalysis(data.analysis);
      setCommunities(data.communities);
      toast({
        title: "Analysis Complete",
        description: "Your health data has been analyzed successfully",
      });
    },
    onError: (error) => {
      console.error("Analysis failed:", error);
      toast({
        title: "Analysis Failed",
        description: error.message || "There was an error analyzing your health data",
        variant: "destructive",
      });
    },
  });

  const handleAnalyze = (file: File) => {
    analyzeFile.mutate(file);
  };

  // Generate community channels based on analysis
  useEffect(() => {
    if (analysis) {
      const newCommunities: CommunityChannel[] = [];
      
      // Generate channels for critical markers
      analysis.criticalMarkers.forEach(marker => {
        let icon = 'heart';
        if (marker.name.toLowerCase().includes('cholesterol')) icon = 'heart';
        else if (marker.name.toLowerCase().includes('glucose') || marker.name.toLowerCase().includes('a1c')) icon = 'droplet';
        
        newCommunities.push({
          name: `r/${marker.name.replace(/\s+/g, '')}`,
          icon,
          memberCount: Math.floor(Math.random() * 30000) + 5000,
          basedOn: marker.name,
          status: 'critical'
        });
      });
      
      // Generate channels for abnormal markers
      analysis.abnormalMarkers.forEach(marker => {
        let icon = 'sun';
        if (marker.name.toLowerCase().includes('vitamin')) icon = 'sun';
        
        newCommunities.push({
          name: `r/${marker.name.replace(/\s+/g, '')}`,
          icon,
          memberCount: Math.floor(Math.random() * 20000) + 2000,
          basedOn: marker.name,
          status: 'abnormal'
        });
      });
      
      setCommunities(newCommunities);
    }
  }, [analysis]);

  return (
    <div className="bg-neutral-100 font-sans text-neutral-800 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 py-8 md:py-12">
        <header className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-neutral-900 mb-2 flex items-center justify-center">
            Less guessing, more living <Sparkles />
          </h1>
          <p className="text-neutral-600 max-w-xl mx-auto text-lg">
            Your health data, analyzed with precision for personalized insights.
          </p>
        </header>

        <UploadSection onAnalyze={handleAnalyze} isAnalyzing={analyzeFile.isPending} />
        
        <ResultsSection analysis={analysis} isAnalyzing={analyzeFile.isPending} />
        
        {analysis && <CommunitySection analysis={analysis} communities={communities} />}
        
        <footer className="text-center text-neutral-500 text-sm">
          <p>Your health data is encrypted and protected. We never share your information without your explicit consent.</p>
        </footer>
      </div>
    </div>
  );
};

export default HealthAnalysisApp;
