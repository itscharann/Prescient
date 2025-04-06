import React, { useState } from 'react';
import { HealthAnalysis, HealthMarker } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertCircle, AlertTriangle, CheckCircle, ChevronDown, ChevronUp, Lock as LockIcon, ShieldCheck } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { WaitlistButton } from '@/components/waitlist/WaitlistButton';


interface ResultsSectionProps {
  analysis: HealthAnalysis | null;
  isAnalyzing: boolean;
}

const ResultsSection: React.FC<ResultsSectionProps> = ({ analysis, isAnalyzing }) => {
  if (isAnalyzing) {
    return <AnalysisLoadingState />;
  }

  if (!analysis) {
    return null;
  }

  const { summary, criticalMarkers, abnormalMarkers, normalMarkers } = analysis;
  const totalMarkers = summary.critical + summary.abnormal + summary.normal;

  return (
    <div className="space-y-8">
      <h2 className="text-2xl font-semibold animate-slide-down-fade">Analysis Results</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="animate-slide-up-fade" style={{ animationDelay: '0.1s' }}>
          <MarkerSummaryCard 
            count={summary.critical} 
            total={totalMarkers}
            label="Critical"
            icon={<AlertCircle className="h-5 w-5 text-red-600" />} 
            color="border-red-200"
          />
        </div>
        <div className="animate-slide-up-fade" style={{ animationDelay: '0.3s' }}>
          <MarkerSummaryCard 
            count={summary.abnormal} 
            total={totalMarkers}
            label="Abnormal"
            icon={<AlertTriangle className="h-5 w-5 text-yellow-600" />} 
            color="border-yellow-200"
          />
        </div>
        <div className="animate-slide-up-fade" style={{ animationDelay: '0.5s' }}>
          <MarkerSummaryCard 
            count={summary.normal} 
            total={totalMarkers}
            label="Normal"
            icon={<CheckCircle className="h-5 w-5 text-green-600" />} 
            color="border-green-200"
          />
        </div>
      </div>
      
      <div className="space-y-10">
        {criticalMarkers.length > 0 && (
          <div className="animate-fade-in-slow" style={{ animationDelay: '0.7s' }}>
            <h3 className="text-xl font-semibold mb-4 flex items-center text-red-600">
              <AlertCircle className="mr-2 h-5 w-5" />
              Critical Markers
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {criticalMarkers.map((marker: HealthMarker, index: number) => (
                <div key={`critical-${index}`} className="animate-slide-left-fade" style={{ animationDelay: `${0.9 + index * 0.2}s` }}>
                  <HealthMarkerCard 
                    marker={marker} 
                    type="critical" 
                  />
                </div>
              ))}
            </div>
          </div>
        )}
        
        {abnormalMarkers.length > 0 && (
          <div className="animate-fade-in-slow" style={{ animationDelay: '1.1s' }}>
            <h3 className="text-xl font-semibold mb-4 flex items-center text-yellow-600">
              <AlertTriangle className="mr-2 h-5 w-5" />
              Abnormal Markers
            </h3>
            <div className="grid md:grid-cols-2 gap-4">
              {abnormalMarkers.map((marker: HealthMarker, index: number) => (
                <div key={`abnormal-${index}`} className="animate-slide-right-fade" style={{ animationDelay: `${1.3 + index * 0.1}s` }}>
                  <HealthMarkerCard 
                    marker={marker} 
                    type="abnormal" 
                  />
                </div>
              ))}
            </div>
          </div>
        )}
        
        {normalMarkers.length > 0 && (
          <div className="animate-fade-in-slow" style={{ animationDelay: '1.5s' }}>
            <h3 className="text-xl font-semibold mb-4 flex items-center text-green-600">
              <CheckCircle className="mr-2 h-5 w-5" />
              Normal Markers
            </h3>
            <div className="grid md:grid-cols-3 gap-3">
              {normalMarkers.map((marker: HealthMarker, index: number) => (
                <div key={`normal-${index}`} className="flex justify-center animate-fade-in" style={{ animationDelay: `${1.7 + index * 0.05}s` }}>
                  <HealthMarkerCard 
                    marker={marker} 
                    type="normal" 
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      {/* Waitlist Component */}
      <div className="mt-10 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg p-6 shadow-sm animate-fade-in-slow" style={{ animationDelay: '2s' }}>
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="mb-4 md:mb-0 md:mr-6">
            <h3 className="text-xl font-semibold text-blue-800 mb-2">Unlock Your Complete Health Story</h3>
            <p className="text-blue-700 max-w-2xl">
              Sync your account to track your full health history, spot predictive markers, and uncover hidden trends; let's help you find root causes before they become problems.
            </p>
            <div className="mt-4">
              <WaitlistButton 
                buttonText="Join the Waitlist" 
                buttonClass="shadow-md transition-all duration-300 hover:shadow-lg hover:scale-102 rounded-full px-5 py-2 font-medium bg-blue-600 hover:bg-blue-700 text-white"
                buttonSize="default"
                showInCardView={true}
              />
            </div>
          </div>
          <div className="hidden md:inline-block">
            <WaitlistButton 
              buttonText="Join Now" 
              buttonClass="shadow-lg transition-all duration-500 hover:shadow-xl hover:scale-105 rounded-full px-6 font-medium animate-pulse-subtle bg-blue-600 hover:bg-blue-700 text-white"
              buttonSize="lg"
              showInCardView={true}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

interface MarkerSummaryCardProps {
  count: number;
  total: number;
  label: string;
  icon: React.ReactNode;
  color: string;
}

const MarkerSummaryCard: React.FC<MarkerSummaryCardProps> = ({ 
  count, 
  total, 
  label, 
  icon, 
  color 
}) => {
  const percentage = total > 0 ? Math.round((count / total) * 100) : 0;
  
  return (
    <Card className={`border-2 ${color}`}>
      <CardContent className="p-4">
        <div className="flex justify-between items-center mb-2">
          <div className="font-semibold">{label}</div>
          {icon}
        </div>
        <div className="text-3xl font-bold mb-2">{count}</div>
        <Progress value={percentage} className="h-2 mb-1" />
        <div className="text-xs text-muted-foreground">{percentage}% of markers</div>
      </CardContent>
    </Card>
  );
};

interface HealthMarkerCardProps {
  marker: HealthMarker;
  type: 'critical' | 'abnormal' | 'normal';
}

const HealthMarkerCard: React.FC<HealthMarkerCardProps> = ({ marker, type }) => {
  const [expanded, setExpanded] = useState(false);
  
  const colorMap = {
    critical: 'border-red-200 bg-red-50',
    abnormal: 'border-yellow-200 bg-yellow-50',
    normal: 'border-green-200 bg-green-50'
  };
  
  const badgeMap = {
    critical: 'bg-red-100 text-red-800 hover:bg-red-100',
    abnormal: 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100',
    normal: 'bg-green-100 text-green-800 hover:bg-green-100'
  };
  
  const iconMap = {
    critical: <AlertCircle className="h-5 w-5 text-red-600" />,
    abnormal: <AlertTriangle className="h-5 w-5 text-yellow-600" />,
    normal: <CheckCircle className="h-5 w-5 text-green-600" />
  };

  const showDeeperInsights = type === 'critical' || type === 'abnormal';

  return (
    <Card className={`border ${colorMap[type]} ${type === 'normal' ? 'text-sm w-full max-w-[90%]' : 'w-full'}`}>
      <CardHeader className={type === 'normal' ? 'p-3 pb-1' : 'pb-2'}>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className={type === 'normal' ? 'text-sm font-semibold' : 'text-lg'}>{marker.name}</CardTitle>
            <CardDescription className="flex items-center mt-1">
              <span className="font-medium">{marker.value}</span>
              {marker.unit && <span className="ml-1 text-muted-foreground">{marker.unit}</span>}
              
              {marker.percentageFromRange !== undefined && type !== 'normal' && (
                <span className="ml-2 text-xs">
                  ({marker.percentageFromRange > 0 ? '+' : ''}{marker.percentageFromRange}% from normal range)
                </span>
              )}
            </CardDescription>
          </div>
          <Badge variant="outline" className={`${badgeMap[type]} ${type === 'normal' ? 'text-xs px-2 py-0' : ''}`}>
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className={type === 'normal' ? 'p-3 pt-0 pb-1' : 'pb-2'}>
        <div 
          className="flex items-center justify-between cursor-pointer" 
          onClick={() => setExpanded(!expanded)}
        >
          <p className={`${type === 'normal' ? 'text-xs' : 'text-sm'} font-medium`}>Details</p>
          <Button variant="ghost" size="sm" className="p-0 h-auto">
            {expanded ? 
              <ChevronUp className={type === 'normal' ? 'h-4 w-4' : 'h-5 w-5'} /> : 
              <ChevronDown className={type === 'normal' ? 'h-4 w-4' : 'h-5 w-5'} />
            }
          </Button>
        </div>
        
        {expanded && (
          <div className="pt-3 pb-2">
            <p className={`${type === 'normal' ? 'text-xs' : 'text-sm'} mb-3`}>{marker.description}</p>
            
            {marker.recommendations.length > 0 && (
              <>
                <Separator className="my-3" />
                <div className={type === 'normal' ? 'text-xs' : 'text-sm'}>
                  <p className="font-medium mb-2">Recommendations:</p>
                  <ul className="list-disc pl-4 space-y-1">
                    {marker.recommendations.map((rec: string, index: number) => (
                      <li key={index}>{rec}</li>
                    ))}
                  </ul>
                  
                  {showDeeperInsights && (
                    <div className="mt-4 bg-blue-50 border border-blue-100 p-3 rounded-md">
                      <div className="flex items-start">
                        <LockIcon className="h-5 w-5 text-blue-500 mt-0.5 mr-2 flex-shrink-0" />
                        <div>
                          <p className="font-medium text-blue-700">Unlock Deeper Insights:</p>
                          <p className="text-sm text-blue-600 mt-1">
                            Connect your account to access your full health history, tracking predictive markers, potential causes, and long-term trends
                          </p>
                          <WaitlistButton 
                            buttonText="Join the Waitlist" 
                            buttonClass="mt-2 shadow-md transition-all duration-300 hover:shadow-lg rounded-full px-4 py-1 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white"
                            buttonSize="sm"
                            showInCardView={true}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const AnalysisLoadingState: React.FC = () => {
  // Facts that appear during loading
  const loadingFacts = [
    {
      title: "Did you know?",
      content: "80% of health outcomes are influenced by lifestyle and environment—your data helps uncover personalized risks."
    },
    {
      title: "Health Fact",
      content: "Predictive AI can detect early signs of chronic conditions years before symptoms appear. Prevention starts now."
    },
    {
      title: "Secure by Design",
      content: "Your medical history is securely encrypted on the blockchain—only you control who sees it."
    },
    {
      title: "Beyond Symptoms",
      content: "AI analyzes patterns in your health data, helping doctors make smarter, faster decisions."
    },
    {
      title: "A Global Health Passport",
      content: "No matter where you are, access your complete medical history in seconds—goodbye lost records."
    }
  ];
  
  // Get a random fact
  const [randomFact, setRandomFact] = React.useState(() => {
    const randomIndex = Math.floor(Math.random() * loadingFacts.length);
    return loadingFacts[randomIndex];
  });
  
  // Rotate facts every 6 seconds
  React.useEffect(() => {
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * loadingFacts.length);
      setRandomFact(loadingFacts[randomIndex]);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);
  
  return (
    <div className="font-sans animate-fade-in-slow">
      <h2 className="text-2xl font-semibold mb-4 animate-slide-down-fade">Analyzing Your Health Data</h2>
      <p className="text-muted-foreground mb-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
        Please wait while our AI analyzes your health report...
      </p>
      
      {/* Loading progress */}
      <div className="mb-10 animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <div className="h-1 w-full bg-gray-200 rounded-full mb-4 overflow-hidden">
          <div className="h-full bg-blue-500 animate-pulse rounded-full"></div>
        </div>
        
        {/* Loading fact card */}
        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mb-8 animate-pulse-subtle">
          <div className="flex items-start">
            <div className="bg-blue-100 rounded-full p-2 mr-4 animate-float">
              <AlertCircle className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-black-800">{randomFact.title}</h3>
              <p className="text-black-700 mt-1 text-sm">{randomFact.content}</p>
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border animate-fade-in" style={{ animationDelay: `${0.3 + i * 0.2}s` }}>
            <CardContent className="p-4">
              <Skeleton className="h-4 w-20 mb-2" />
              <Skeleton className="h-8 w-12 mb-2" />
              <Skeleton className="h-2 w-full mb-1" />
              <Skeleton className="h-3 w-16" />
            </CardContent>
          </Card>
        ))}
      </div>
      
      <div className="space-y-6">
        {[1, 2].map((section) => (
          <div key={section} className="animate-fade-in-slow" style={{ animationDelay: `${0.8 + section * 0.3}s` }}>
            <Skeleton className="h-6 w-40 mb-4" />
            <div className="grid md:grid-cols-2 gap-4">
              {[1, 2].map((card) => (
                <Card key={`${section}-${card}`} className="border animate-slide-up-fade" style={{ animationDelay: `${1 + section * 0.3 + card * 0.2}s` }}>
                  <CardHeader className="pb-2">
                    <div className="flex justify-between">
                      <div>
                        <Skeleton className="h-5 w-32 mb-2" />
                        <Skeleton className="h-4 w-24" />
                      </div>
                      <Skeleton className="h-6 w-16" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-full mb-2" />
                    <Skeleton className="h-4 w-3/4 mb-4" />
                    <Separator className="mb-4" />
                    <Skeleton className="h-4 w-32 mb-2" />
                    <Skeleton className="h-3 w-full mb-1" />
                    <Skeleton className="h-3 w-full mb-1" />
                    <Skeleton className="h-3 w-4/5" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Waitlist Component - Skeleton */}
      <div className="mt-10 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg p-6 shadow-sm animate-fade-in-slow" style={{ animationDelay: '2s' }}>
        <div className="flex flex-col md:flex-row items-center justify-between">
          <div className="mb-4 md:mb-0 md:mr-6">
            <Skeleton className="h-6 w-64 mb-3" />
            <Skeleton className="h-4 w-full max-w-2xl mb-1" />
            <Skeleton className="h-4 w-full max-w-xl" />
          </div>
          <div>
            <Skeleton className="h-10 w-36 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultsSection;