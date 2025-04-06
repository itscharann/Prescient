import React from 'react';
import { Button } from '@/components/ui/button';
import { WaitlistButton } from './WaitlistButton';
import PrivateAlphaBadge from './PrivateAlphaBadge';
import { ScrollAnimation } from '@/components/ui/scroll-animation';
import { ArrowRight } from 'lucide-react';

interface WaitlistSectionProps {
  className?: string;
  variant?: 'full' | 'compact';
}

const WaitlistSection: React.FC<WaitlistSectionProps> = ({ 
  className = '',
  variant = 'full',
}) => {
  return (
    <ScrollAnimation 
      animation="animate-scroll-reveal" 
      className={`rounded-lg overflow-hidden ${className}`}
      offset={200}
    >
      <div className={`
        ${variant === 'full' 
          ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 shadow-sm p-6 md:p-8'
          : 'bg-gradient-to-r from-blue-50/80 to-blue-50/80 border border-blue-100 shadow-sm p-4'
        }
      `}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between">
          <div className="mb-4 md:mb-0 md:mr-6 flex-1">
            <div className="flex items-center mb-2">
              <h3 className="text-xl font-semibold text-blue-800">
                {variant === 'full' ? 'Unlock Your Complete Health Story' : 'Join Our Private Alpha'} 
              </h3>
              {variant === 'compact' && <PrivateAlphaBadge className="ml-3" />}
            </div>
            
            <p className="text-blue-700 max-w-2xl">
              {variant === 'full' 
                ? "Sync your account to track your full health history, spot predictive markers, and uncover hidden trends; let's help you find root causes before they become problems."
                : "Get early access to our AI-powered health analytics platform and be the first to know about new features."}
            </p>
          </div>
          
          {variant === 'compact' ? (
            <Button 
              onClick={() => document.querySelector<HTMLButtonElement>('.waitlist-trigger')?.click()}
              className="bg-blue-600 hover:bg-blue-700 text-white mt-2 md:mt-0 group"
            >
              Join the waitlist
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          ) : (
            <Button 
              onClick={() => document.querySelector<HTMLButtonElement>('.waitlist-trigger')?.click()}
              size="lg"
              className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-8 mt-2 md:mt-0"
            >
              Join the waitlist
            </Button>
          )}
        </div>
      </div>
      
      {/* Hidden button that will be triggered */}
      <div className="hidden">
        <WaitlistButton />
      </div>
    </ScrollAnimation>
  );
};

export default WaitlistSection;