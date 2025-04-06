import React from 'react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';

interface PrivateAlphaBadgeProps {
  className?: string;
}

const PrivateAlphaBadge: React.FC<PrivateAlphaBadgeProps> = ({ className }) => {
  return (
    <TooltipProvider>
      <Tooltip delayDuration={300}>
        <TooltipTrigger asChild>
          <div className={cn(
            "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium", 
            "bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-700 border border-green-500/30",
            "cursor-help transition-all duration-300 animate-pulse-subtle",
            className
          )}>
            <span className="flex items-center">
              <span className="h-1.5 w-1.5 rounded-full bg-green-500 mr-1.5 animate-pulse-slow"></span>
              Private Alpha
            </span>
          </div>
        </TooltipTrigger>
        <TooltipContent 
          side="top" 
          className="max-w-xs text-sm bg-white border border-gray-200 shadow-md p-3"
        >
          <p className="font-medium text-gray-900 mb-1">HealthSync AI Alpha Program</p>
          <p className="text-gray-700">
            Our AI-powered health analysis tool is currently in private alpha testing. Join the waitlist to get early access and help shape the future of personalized healthcare.
          </p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default PrivateAlphaBadge;