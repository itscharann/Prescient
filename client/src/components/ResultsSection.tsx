import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { HealthMarker } from '@shared/schema';
import { ResultsSectionProps, MarkerSummaryProps, HealthMarkerCardProps } from '@/lib/types';
import { AlertTriangle, AlertCircle, CheckCircle2, ChevronDown } from 'lucide-react';

const MarkerSummary: React.FC<MarkerSummaryProps> = ({ critical, abnormal, normal }) => {
  return (
    <div className="p-6 border-b">
      <h3 className="text-lg font-medium mb-4">Health Markers Overview</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-50 rounded-lg p-4 border-l-4 border-red-500">
          <div className="flex items-center mb-2">
            <div className="h-3 w-3 rounded-full bg-red-500 mr-2"></div>
            <h4 className="font-medium">Critical Attention</h4>
          </div>
          <p className="text-2xl font-bold">{critical}</p>
          <p className="text-sm text-neutral-600">markers requiring immediate attention</p>
        </div>
        
        <div className="bg-amber-50 rounded-lg p-4 border-l-4 border-amber-500">
          <div className="flex items-center mb-2">
            <div className="h-3 w-3 rounded-full bg-amber-500 mr-2"></div>
            <h4 className="font-medium">Abnormal</h4>
          </div>
          <p className="text-2xl font-bold">{abnormal}</p>
          <p className="text-sm text-neutral-600">markers requiring monitoring</p>
        </div>
        
        <div className="bg-green-50 rounded-lg p-4 border-l-4 border-green-500">
          <div className="flex items-center mb-2">
            <div className="h-3 w-3 rounded-full bg-green-500 mr-2"></div>
            <h4 className="font-medium">Normal</h4>
          </div>
          <p className="text-2xl font-bold">{normal}</p>
          <p className="text-sm text-neutral-600">markers within healthy range</p>
        </div>
      </div>
    </div>
  );
};

const HealthMarkerCard: React.FC<HealthMarkerCardProps> = ({ marker, type }) => {
  const getBackgroundColor = () => {
    switch (type) {
      case 'critical':
        return 'bg-red-50';
      case 'abnormal':
        return 'bg-amber-50';
      default:
        return 'bg-green-50';
    }
  };

  const getBadgeColor = () => {
    switch (type) {
      case 'critical':
        return 'bg-red-500';
      case 'abnormal':
        return 'bg-amber-500';
      default:
        return 'bg-green-500';
    }
  };

  const getTextColor = () => {
    switch (type) {
      case 'critical':
        return 'text-red-500';
      case 'abnormal':
        return 'text-amber-500';
      default:
        return 'text-green-500';
    }
  };

  const getBadgeText = () => {
    switch (type) {
      case 'critical':
        return 'Critical';
      case 'abnormal':
        return 'Abnormal';
      default:
        return 'Normal';
    }
  };

  return (
    <div className="bg-white border border-neutral-200 rounded-lg mb-3 overflow-hidden shadow-sm">
      <div className={`${getBackgroundColor()} p-4`}>
        <div className="flex justify-between items-start">
          <div>
            <h5 className="font-medium text-neutral-900">{marker.name}</h5>
            <p className="text-sm text-neutral-600">
              {marker.value} {marker.unit} 
              {marker.percentageFromRange && (
                <span className={getTextColor()}>
                  {' '}({marker.percentageFromRange > 0 ? '+' : ''}{marker.percentageFromRange}% {marker.percentageFromRange > 0 ? 'above' : 'below'} normal range)
                </span>
              )}
            </p>
          </div>
          <span className={`${getBadgeColor()} text-white text-xs px-2 py-1 rounded-full`}>
            {getBadgeText()}
          </span>
        </div>
      </div>
      <div className="p-4">
        <p className="text-neutral-700 mb-3">{marker.description}</p>
        
        <div className="mb-3">
          <h6 className="text-sm font-medium mb-2">Recommended Actions:</h6>
          <ul className="list-disc pl-5 text-sm text-neutral-700 space-y-1">
            {marker.recommendations.map((rec, index) => (
              <li key={index}>{rec}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};

const ResultsSection: React.FC<ResultsSectionProps> = ({ analysis, isAnalyzing }) => {
  const [showAllAbnormal, setShowAllAbnormal] = useState(false);
  
  if (!analysis && !isAnalyzing) return null;

  return (
    <section className="mb-16">
      <Card>
        <CardHeader className="bg-primary text-white">
          <CardTitle>Your Health Analysis</CardTitle>
          <CardDescription className="text-primary-light/80">
            Personalized insights based on your medical data
          </CardDescription>
        </CardHeader>
        
        {isAnalyzing ? (
          <CardContent className="p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary mb-4"></div>
            <p className="text-neutral-600">Our AI is analyzing your health data...</p>
          </CardContent>
        ) : analysis && (
          <>
            <MarkerSummary 
              critical={analysis.summary.critical} 
              abnormal={analysis.summary.abnormal} 
              normal={analysis.summary.normal} 
            />
            
            <CardContent className="p-6">
              <h3 className="text-lg font-medium mb-4">Detailed Analysis</h3>
              
              {/* Critical Markers Section */}
              {analysis.criticalMarkers.length > 0 && (
                <div className="mb-8">
                  <h4 className="font-medium flex items-center text-red-500 mb-3">
                    <AlertTriangle className="mr-2 h-4 w-4" />
                    Critical Markers
                  </h4>
                  
                  {analysis.criticalMarkers.map((marker, index) => (
                    <HealthMarkerCard key={index} marker={marker} type="critical" />
                  ))}
                </div>
              )}
              
              {/* Abnormal Markers Section */}
              {analysis.abnormalMarkers.length > 0 && (
                <div className="mb-8">
                  <h4 className="font-medium flex items-center text-amber-500 mb-3">
                    <AlertCircle className="mr-2 h-4 w-4" />
                    Abnormal Markers
                  </h4>
                  
                  {analysis.abnormalMarkers.slice(0, showAllAbnormal ? analysis.abnormalMarkers.length : 1).map((marker, index) => (
                    <HealthMarkerCard key={index} marker={marker} type="abnormal" />
                  ))}
                  
                  {analysis.abnormalMarkers.length > 1 && !showAllAbnormal && (
                    <Button 
                      variant="link" 
                      onClick={() => setShowAllAbnormal(true)}
                      className="text-primary hover:text-primary-dark text-sm font-medium flex items-center mt-2"
                    >
                      <span>Show {analysis.abnormalMarkers.length - 1} more abnormal markers</span>
                      <ChevronDown className="ml-1 h-4 w-4" />
                    </Button>
                  )}
                </div>
              )}
              
              {/* Normal Markers (Collapsed by default) */}
              {analysis.normalMarkers.length > 0 && (
                <Accordion type="single" collapsible>
                  <AccordionItem value="normal-markers">
                    <AccordionTrigger className="w-full text-left p-4 bg-neutral-100 rounded-lg flex justify-between items-center hover:bg-neutral-200 transition">
                      <span className="font-medium flex items-center text-neutral-700">
                        <CheckCircle2 className="text-green-500 mr-2 h-4 w-4" />
                        Normal Markers ({analysis.normalMarkers.length})
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pt-4">
                      {analysis.normalMarkers.map((marker, index) => (
                        <HealthMarkerCard key={index} marker={marker} type="normal" />
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              )}
            </CardContent>
          </>
        )}
      </Card>
    </section>
  );
};

export default ResultsSection;
