import { useState, useEffect } from 'react';
import { HealthAnalysis, CommunityChannel } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Users, 
  Heart, 
  Activity, 
  Brain, 
  MessageSquare, 
  Send,
  ArrowRight
} from 'lucide-react';

interface CommunitySectionProps {
  analysis: HealthAnalysis | null;
  communities: CommunityChannel[];
}

// Type for channel definition
interface ChannelDefinition {
  name: string;
  markers: string[];
  type: 'critical' | 'abnormal';
}

// Predefined channels for different health markers
const channelDefinitions: ChannelDefinition[] = [
  { name: 'High Blood Pressure Management', markers: ['blood pressure', 'hypertension'], type: 'critical' },
  { name: 'Diabetes Prevention', markers: ['glucose', 'a1c', 'diabetes'], type: 'critical' },
  { name: 'Heart Health', markers: ['cholesterol', 'heart', 'cardiac'], type: 'critical' },
  { name: 'Cholesterol Control', markers: ['cholesterol', 'ldl', 'hdl', 'triglycerides'], type: 'abnormal' },
  { name: 'Vitamin D Optimization', markers: ['vitamin d', 'vitamin-d'], type: 'abnormal' },
  { name: 'Liver Health', markers: ['liver', 'alt', 'ast', 'albumin'], type: 'critical' },
  { name: 'Preventive Healthcare', markers: ['preventive', 'prevention'], type: 'abnormal' },
  { name: 'Nutrition Planning', markers: ['nutrition', 'diet'], type: 'abnormal' },
  { name: 'Exercise Programs', markers: ['exercise', 'fitness'], type: 'abnormal' },
  { name: 'Stress Management', markers: ['stress', 'cortisol'], type: 'abnormal' },
];

// Mock chat messages for demonstration
const mockMessages = [
  { 
    user: 'Anonymous', 
    time: '8:48:52 PM', 
    message: 'I have been managing my blood pressure through diet changes and regular exercise.',
    isCurrentUser: false
  },
  { 
    user: 'Anonymous', 
    time: '8:48:52 PM', 
    message: 'What specific dietary changes worked best for you?',
    isCurrentUser: false
  }
];

interface ChannelType {
  name: string;
  type: 'critical' | 'abnormal';
  isActive: boolean;
}

const CommunitySection: React.FC<CommunitySectionProps> = ({ analysis, communities }) => {
  // State for channel management
  const [relevantChannelsState, setRelevantChannelsState] = useState<ChannelType[]>([]);
  const [activeChannel, setActiveChannel] = useState<string>('');
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState('');

  // Use useEffect to set the relevant channels and initialize active channel
  // Use a separate useEffect for initializing channels
  useEffect(() => {
    if (!analysis) return;
    
    // Move getRelevantChannels inside useEffect to avoid infinite loops
    const getChannels = (): ChannelType[] => {
      const relevantChannels: ChannelType[] = [];
      const allMarkers = [
        ...analysis.criticalMarkers.map(m => ({ ...m, type: 'critical' as const })),
        ...analysis.abnormalMarkers.map(m => ({ ...m, type: 'abnormal' as const }))
      ];
      
      // Loop through all channel definitions
      for (const channel of channelDefinitions) {
        // Check if any of the user's markers match this channel
        const matchingMarker = allMarkers.find(marker => 
          channel.markers.some(term => 
            marker.name.toLowerCase().includes(term) || 
            (marker.description && marker.description.toLowerCase().includes(term))
          )
        );
        
        if (matchingMarker) {
          relevantChannels.push({
            name: channel.name,
            type: matchingMarker.type, // Use the marker type for styling
            isActive: false
          });
        }
      }
      
      // If no matching channels found, add a few default ones
      if (relevantChannels.length === 0) {
        relevantChannels.push(
          { name: 'Preventive Healthcare', type: 'abnormal', isActive: false },
          { name: 'Nutrition Planning', type: 'abnormal', isActive: false }
        );
      }
      
      return relevantChannels;
    };

    const channels = getChannels();
    setRelevantChannelsState(channels);
  }, [analysis]);
  
  // Use a separate useEffect for setting the active channel
  useEffect(() => {
    if (relevantChannelsState.length > 0 && !activeChannel) {
      setActiveChannel(relevantChannelsState[0].name);
    }
  }, [relevantChannelsState, activeChannel]);
  
  if (!analysis) {
    return null;
  }

  const handleSendMessage = () => {
    if (newMessage.trim() === '') return;
    
    const newMessageObj = {
      user: 'You',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      message: newMessage,
      isCurrentUser: true
    };
    
    setMessages([...messages, newMessageObj]);
    setNewMessage('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleChannelClick = (channel: string) => {
    setActiveChannel(channel);
    // In a real app, we would load channel-specific messages here
  };

  // We're now using the relevantChannelsState managed through useEffect
  
  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Users className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl font-semibold">Community Support</h2>
        </div>
        
        <h3 className="text-base font-medium mb-4">Join support channels related to your health markers</h3>
        
        <div className="flex flex-wrap gap-2 mb-8">
          {relevantChannelsState.map((channel) => (
            <Button
              key={channel.name}
              variant={channel.name === activeChannel ? "default" : "outline"}
              className={
                channel.name === activeChannel
                  ? `${channel.type === 'critical' ? 'bg-red-600 hover:bg-red-700' : 'bg-yellow-600 hover:bg-yellow-700'} text-white rounded-full`
                  : `${channel.type === 'critical' ? 'text-red-700 border-red-200 bg-red-50 hover:bg-red-100' : 'text-yellow-700 border-yellow-200 bg-yellow-50 hover:bg-yellow-100'} rounded-full`
              }
              onClick={() => handleChannelClick(channel.name)}
            >
              {channel.name}
            </Button>
          ))}
        </div>
        
        <div className="border-t border-gray-200 pt-5">
          <h3 className="text-lg font-medium mb-4">Discussion: {activeChannel}</h3>
          
          <div className="space-y-4 mb-4">
            {messages.map((msg, index) => (
              <div key={index} className="flex items-start space-x-2">
                <div className="bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1">
                  <MessageSquare className="h-4 w-4 text-gray-500" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-sm">{msg.user}</span>
                    <span className="text-gray-500 text-xs">• {msg.time}</span>
                  </div>
                  <p className="mt-1 text-gray-700">{msg.message}</p>
                </div>
              </div>
            ))}
          </div>
          
          <div className="flex items-center space-x-2 mt-6">
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Share your experience or ask a question..."
              className="flex-1 py-2"
            />
            <Button 
              onClick={handleSendMessage} 
              className="bg-blue-600 hover:bg-blue-700 rounded-md px-4"
            >
              Send
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CommunitySection;