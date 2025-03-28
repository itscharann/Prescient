import { useState } from 'react';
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

const supportChannels = [
  { name: 'High Blood Pressure Management', isActive: false },
  { name: 'Diabetes Prevention', isActive: false },
  { name: 'Heart Health', isActive: false },
  { name: 'Cholesterol Control', isActive: false },
  { name: 'Vitamin D Optimization', isActive: true },
  { name: 'Liver Health', isActive: false },
  { name: 'Preventive Healthcare', isActive: false },
  { name: 'Nutrition Planning', isActive: false },
  { name: 'Exercise Programs', isActive: false },
  { name: 'Stress Management', isActive: false },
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

const CommunitySection: React.FC<CommunitySectionProps> = ({ analysis, communities }) => {
  const [activeChannel, setActiveChannel] = useState('Vitamin D Optimization');
  const [messages, setMessages] = useState(mockMessages);
  const [newMessage, setNewMessage] = useState('');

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

  return (
    <Card className="border border-gray-200 shadow-sm">
      <CardContent className="p-6">
        <div className="flex items-center space-x-2 mb-6">
          <Users className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl font-semibold">Community Support</h2>
        </div>
        
        <h3 className="text-base font-medium mb-4">Join support channels related to your health markers</h3>
        
        <div className="flex flex-wrap gap-2 mb-8">
          {supportChannels.map((channel) => (
            <Button
              key={channel.name}
              variant={channel.isActive || channel.name === activeChannel ? "default" : "outline"}
              className={
                channel.isActive || channel.name === activeChannel
                  ? "bg-blue-600 hover:bg-blue-700 text-white rounded-full"
                  : "bg-gray-50 text-gray-700 hover:bg-gray-100 rounded-full border-gray-200"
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