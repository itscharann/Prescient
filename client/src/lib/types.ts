import { HealthAnalysis, CommunityChannel } from "@shared/schema";

export interface FileWithPreview extends File {
  preview?: string;
}

export interface UploadProps {
  onFileChange: (file: File | null) => void;
  isAnalyzing: boolean;
  file: FileWithPreview | null;
}

export interface ResultsSectionProps {
  analysis: HealthAnalysis | null;
  isAnalyzing: boolean;
}

export interface CommunitySectionProps {
  analysis: HealthAnalysis | null;
  communities: CommunityChannel[];
}

export interface HealthMarkerCardProps {
  marker: {
    name: string;
    value: string;
    unit?: string;
    percentageFromRange?: number;
    description: string;
    recommendations: string[];
    status: 'critical' | 'abnormal' | 'normal';
  };
  type: 'critical' | 'abnormal' | 'normal';
}

export interface MarkerSummaryProps {
  critical: number;
  abnormal: number;
  normal: number;
}

export interface CommunityChannelCardProps {
  channel: CommunityChannel;
}
