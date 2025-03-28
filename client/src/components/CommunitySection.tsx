import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CommunitySectionProps, CommunityChannelCardProps } from '@/lib/types';
import { CommunityChannel } from '@shared/schema';
import { Heart, Droplet, Sun } from 'lucide-react';

const CommunityChannelCard: React.FC<CommunityChannelCardProps> = ({ channel }) => {
  const getIcon = () => {
    switch (channel.icon) {
      case 'heart':
        return <Heart className="h-4 w-4" />;
      case 'droplet':
        return <Droplet className="h-4 w-4" />;
      case 'sun':
        return <Sun className="h-4 w-4" />;
      default:
        return <Heart className="h-4 w-4" />;
    }
  };

  const getBgColor = () => {
    return channel.status === 'critical' ? 'bg-red-50' : 'bg-amber-50';
  };

  const getTextColor = () => {
    return channel.status === 'critical' ? 'text-red-500' : 'text-amber-500';
  };

  const getBorderHoverColor = () => {
    return channel.status === 'critical' ? 'hover:border-red-500' : 'hover:border-amber-500';
  };

  return (
    <div className={`border border-neutral-200 rounded-lg p-4 ${getBorderHoverColor()} transition cursor-pointer`}>
      <div className="flex items-center">
        <div className={`${getBgColor()} p-2 rounded-full ${getTextColor()} mr-3`}>
          {getIcon()}
        </div>
        <div>
          <h5 className="font-medium">{channel.name}</h5>
          <p className="text-sm text-neutral-500">{channel.memberCount.toLocaleString()} members</p>
        </div>
      </div>
    </div>
  );
};

const CommunitySection: React.FC<CommunitySectionProps> = ({ analysis, communities }) => {
  if (!analysis) return null;

  const criticalCommunities = communities.filter(c => c.status === 'critical');
  const abnormalCommunities = communities.filter(c => c.status === 'abnormal');

  return (
    <section className="mb-10">
      <Card>
        <CardHeader className="bg-neutral-800 text-white">
          <CardTitle>Community Support</CardTitle>
          <CardDescription className="text-neutral-300">
            Connect with others managing similar health conditions
          </CardDescription>
        </CardHeader>
        
        <CardContent className="p-6">
          <p className="text-neutral-700 mb-6">
            Chat with users similar to your report to gain knowledge, support, and insights based on your health markers.
          </p>
          
          <div className="mb-6">
            <h3 className="text-lg font-medium mb-4">Recommended Communities</h3>
            
            {criticalCommunities.length > 0 && (
              <div className="mb-4">
                <h4 className="font-medium text-sm text-red-500 mb-2">Based on critical markers</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {criticalCommunities.map((community, index) => (
                    <CommunityChannelCard key={index} channel={community} />
                  ))}
                </div>
              </div>
            )}
            
            {abnormalCommunities.length > 0 && (
              <div>
                <h4 className="font-medium text-sm text-amber-500 mb-2">Based on abnormal markers</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {abnormalCommunities.map((community, index) => (
                    <CommunityChannelCard key={index} channel={community} />
                  ))}
                </div>
              </div>
            )}
          </div>
          
          <div className="rounded-lg border border-neutral-200 overflow-hidden mt-8">
            <div className="bg-neutral-100 p-4 border-b">
              <h3 className="font-medium">Community Chat</h3>
            </div>
            
            <div className="p-4 relative">
              <div className="filter blur-sm">
                <div className="flex mb-4">
                  <div className="h-10 w-10 rounded-full bg-neutral-300 mr-3 flex-shrink-0"></div>
                  <div className="bg-neutral-100 p-3 rounded-lg max-w-[80%]">
                    <p className="text-neutral-500">Has anyone tried the new cholesterol management app that tracks diet and medication adherence?</p>
                  </div>
                </div>
                
                <div className="flex mb-4 justify-end">
                  <div className="bg-primary-light p-3 rounded-lg max-w-[80%]">
                    <p className="text-neutral-500">Yes! I've been using it for 3 months and my LDL dropped by 15 points. It really helps stay consistent.</p>
                  </div>
                  <div className="h-10 w-10 rounded-full bg-neutral-300 ml-3 flex-shrink-0"></div>
                </div>
                
                <div className="flex mb-4">
                  <div className="h-10 w-10 rounded-full bg-neutral-300 mr-3 flex-shrink-0"></div>
                  <div className="bg-neutral-100 p-3 rounded-lg max-w-[80%]">
                    <p className="text-neutral-500">I'm trying to find a cardiologist who specializes in familial hypercholesterolemia, any recommendations?</p>
                  </div>
                </div>
              </div>
              
              <div className="absolute inset-0 bg-white bg-opacity-80 flex flex-col items-center justify-center p-6 text-center">
                <h4 className="text-lg font-medium mb-2">Join the conversation</h4>
                <p className="text-neutral-600 mb-4">Connect with others managing similar health conditions.</p>
                <Button>
                  Log In / Sign Up
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  );
};

export default CommunitySection;
