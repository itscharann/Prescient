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

// Chat message type
interface ChatMessage {
  user: string;
  time: string;
  message: string;
  isCurrentUser: boolean;
}

// Chat messages for each channel topic
const channelMessages: Record<string, ChatMessage[]> = {
  'High Blood Pressure Management': [
    { 
      user: 'HealthSeeker92', 
      time: '2:15 PM', 
      message: "I've reduced my blood pressure from 160/95 to 128/82 in 3 months by cutting sodium and walking daily.",
      isCurrentUser: false
    },
    { 
      user: 'BP_Warrior', 
      time: '2:18 PM', 
      message: "That's amazing! Did you also change your caffeine intake? That made a big difference for me.",
      isCurrentUser: false
    },
    { 
      user: 'DrLivingWell', 
      time: '2:22 PM', 
      message: "Remember that consistency is key with BP management. Small daily changes add up over time!",
      isCurrentUser: false
    }
  ],
  'Diabetes Prevention': [
    { 
      user: 'GlucoseGuardian', 
      time: '1:45 PM', 
      message: "My A1C dropped from 6.4 to 5.7 after following a low-glycemic diet for 6 months.",
      isCurrentUser: false
    },
    { 
      user: 'SugarFighter', 
      time: '1:48 PM', 
      message: "Has anyone tried intermittent fasting? My doctor suggested it for insulin sensitivity.",
      isCurrentUser: false
    },
    { 
      user: 'HealthCoachJen', 
      time: '1:52 PM', 
      message: "Besides diet, strength training twice weekly has shown great results for improving glucose metabolism.",
      isCurrentUser: false
    }
  ],
  'Heart Health': [
    { 
      user: 'CardioChampion', 
      time: '3:05 PM', 
      message: "Just got my cholesterol results back - LDL down 30 points after switching to Mediterranean diet!",
      isCurrentUser: false
    },
    { 
      user: 'HeartWarrior50', 
      time: '3:09 PM', 
      message: "Omega-3 supplements made a huge difference for my triglyceride levels. Anyone else tried them?",
      isCurrentUser: false
    },
    { 
      user: 'Dr_Heartwise', 
      time: '3:15 PM', 
      message: "Remember that stress management is just as important as diet for heart health. Try meditation or deep breathing.",
      isCurrentUser: false
    }
  ],
  'Cholesterol Control': [
    { 
      user: 'LipidLowerer', 
      time: '11:22 AM', 
      message: "Adding 2 tablespoons of ground flaxseed to my breakfast daily helped lower my LDL by 15%.",
      isCurrentUser: false
    },
    { 
      user: 'HDL_Booster', 
      time: '11:28 AM', 
      message: "Has anyone tried plant stanols/sterols? My doctor recommended them instead of medication.",
      isCurrentUser: false
    },
    { 
      user: 'NutritionNerd', 
      time: '11:32 AM', 
      message: "Don't forget soluble fiber! Beans, oats, apples, and barley are all excellent for cholesterol management.",
      isCurrentUser: false
    }
  ],
  'Vitamin D Optimization': [
    { 
      user: 'SunshineSeeker', 
      time: '4:15 PM', 
      message: "I've boosted my vitamin D from 18 to 42 ng/mL by taking 5000 IU daily and spending 15 minutes in morning sun.",
      isCurrentUser: false
    },
    { 
      user: 'BoneHealth30', 
      time: '4:20 PM', 
      message: "Does anyone know if vitamin K2 helps with D absorption? Heard they work together.",
      isCurrentUser: false
    },
    { 
      user: 'VitaminExpert', 
      time: '4:25 PM', 
      message: "Remember to check vitamin D levels every 3-6 months if supplementing, as it's fat-soluble and can build up.",
      isCurrentUser: false
    }
  ],
  'Liver Health': [
    { 
      user: 'LiverGuardian', 
      time: '10:05 AM', 
      message: "My ALT/AST levels normalized after eliminating sugar and alcohol completely for 90 days.",
      isCurrentUser: false
    },
    { 
      user: 'DetoxWarrior', 
      time: '10:12 AM', 
      message: "Has anyone tried milk thistle supplements? I've heard mixed results about their effectiveness.",
      isCurrentUser: false
    },
    { 
      user: 'HepaticHealth', 
      time: '10:18 AM', 
      message: "Cruciferous vegetables like broccoli and Brussels sprouts contain compounds that support liver detoxification pathways.",
      isCurrentUser: false
    }
  ],
  'Preventive Healthcare': [
    { 
      user: 'WellnessWatcher', 
      time: '9:30 AM', 
      message: "Just scheduled my annual physical, bloodwork, and skin check all in the same week! Prevention is key.",
      isCurrentUser: false
    },
    { 
      user: 'ProactivePatti', 
      time: '9:38 AM', 
      message: "What preventive screenings should someone in their 40s prioritize? Looking to be more systematic.",
      isCurrentUser: false
    },
    { 
      user: 'Dr_Prevention', 
      time: '9:45 AM', 
      message: "Remember that mental health checkups are just as important as physical ones for preventive care!",
      isCurrentUser: false
    }
  ],
  'Nutrition Planning': [
    { 
      user: 'MealPrepMaster', 
      time: '12:05 PM', 
      message: "Switching to a plant-forward diet with 2 meatless days per week has improved all my markers significantly.",
      isCurrentUser: false
    },
    { 
      user: 'NutrientHunter', 
      time: '12:15 PM', 
      message: "Anyone have tips for getting enough protein while reducing red meat? Looking for alternatives.",
      isCurrentUser: false
    },
    { 
      user: 'DietitianDan', 
      time: '12:25 PM', 
      message: "Try focusing on nutrient density rather than calories. Choose foods with the most nutrients per calorie!",
      isCurrentUser: false
    }
  ]
};

// Default messages if channel doesn't have specific messages
const defaultMessages: ChatMessage[] = [
  { 
    user: 'HealthyHelper', 
    time: '3:30 PM', 
    message: 'Welcome to the community! This is a safe place to discuss your health concerns and share experiences.',
    isCurrentUser: false
  },
  { 
    user: 'WellnessGuide', 
    time: '3:35 PM', 
    message: 'What specific aspects of this health topic are you most interested in learning about?',
    isCurrentUser: false
  }
];

// Mock messages for initial state
const mockMessages: ChatMessage[] = [
  { 
    user: 'Anonymous', 
    time: '8:48 PM', 
    message: 'I have been managing my blood pressure through diet changes and regular exercise.',
    isCurrentUser: false
  },
  { 
    user: 'Anonymous', 
    time: '8:50 PM', 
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
  const [messages, setMessages] = useState<ChatMessage[]>(mockMessages);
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
  
  // Use a separate useEffect for setting the active channel and loading channel-specific messages
  useEffect(() => {
    if (relevantChannelsState.length > 0 && !activeChannel) {
      const firstChannel = relevantChannelsState[0].name;
      setActiveChannel(firstChannel);
      
      // Load channel-specific messages
      const channelSpecificMessages = channelMessages[firstChannel] || defaultMessages;
      setMessages(channelSpecificMessages);
    }
  }, [relevantChannelsState, activeChannel]);
  
  if (!analysis) {
    return null;
  }

  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const handleSendMessage = () => {
    if (newMessage.trim() === '' || isSubmitting) return;
    
    setIsSubmitting(true);
    
    const newMessageObj = {
      user: 'You',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      message: newMessage,
      isCurrentUser: true
    };
    
    // Simulating a short delay for message processing
    setTimeout(() => {
      setMessages([...messages, newMessageObj]);
      setNewMessage('');
      setIsSubmitting(false);
    }, 500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleChannelClick = (channel: string) => {
    setActiveChannel(channel);
    // Load channel-specific messages when changing channels
    const channelSpecificMessages = channelMessages[channel] || defaultMessages;
    setMessages(channelSpecificMessages);
  };

  return (
    <Card className="border border-gray-200 shadow-sm animate-fade-in-slow">
      <CardContent className="p-6">
        <div className="flex items-center space-x-2 mb-6 animate-slide-down-fade" style={{ animationDelay: '0.3s' }}>
          <Users className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl font-semibold">Community Support</h2>
        </div>
        
        <h3 className="text-base font-medium mb-4 animate-fade-in" style={{ animationDelay: '0.5s' }}>Like Reddit, but discussions built around specific health traits.
          
        Engage with 12,200+ others who share similar markers.</h3>
        
        <div className="flex flex-wrap gap-2 mb-6 animate-fade-in" style={{ animationDelay: '0.7s' }}>
          {relevantChannelsState.map((channel, index) => (
            <Button
              key={channel.name}
              variant={channel.name === activeChannel ? "default" : "outline"}
              className={`
                ${channel.name === activeChannel
                  ? `${channel.type === 'critical' ? 'bg-red-600 hover:bg-red-700' : 'bg-yellow-600 hover:bg-yellow-700'} text-white rounded-full`
                  : `${channel.type === 'critical' ? 'text-red-700 border-red-200 bg-red-50 hover:bg-red-100' : 'text-yellow-700 border-yellow-200 bg-yellow-50 hover:bg-yellow-100'} rounded-full`
                } 
                transition-all duration-300 hover:scale-105
                animate-fade-in
              `}
              style={{ animationDelay: `${0.8 + index * 0.1}s` }}
              onClick={() => handleChannelClick(channel.name)}
            >
              {channel.name}
            </Button>
          ))}
        </div>
        
        <div className="border-t border-gray-200 pt-5 animate-fade-in-slow" style={{ animationDelay: '1.2s' }}>
          <h3 className="text-lg font-medium mb-4 animate-slide-down-fade" style={{ animationDelay: '1.3s' }}>Discussion: {activeChannel}</h3>
          
          <div className="space-y-4 mb-4 max-h-64 overflow-y-auto">
            {messages.map((msg, index) => (
              <div 
                key={index} 
                className={`flex items-start space-x-2 ${msg.isCurrentUser ? 'justify-end' : ''} animate-fade-in`}
                style={{ animationDelay: `${1.4 + index * 0.15}s` }}
              >
                {!msg.isCurrentUser && (
                  <div className="bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1 animate-pulse-subtle">
                    <MessageSquare className="h-4 w-4 text-gray-500" />
                  </div>
                )}
                <div className={`flex-1 ${msg.isCurrentUser ? 'max-w-[85%]' : 'max-w-[90%]'}`}>
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-sm">{msg.user}</span>
                    <span className="text-gray-500 text-xs">• {msg.time}</span>
                  </div>
                  <p className={`mt-1 ${msg.isCurrentUser ? 'bg-blue-500 text-white p-2 rounded-lg' : 'text-gray-700'}`}>
                    {msg.message}
                  </p>
                </div>
                {msg.isCurrentUser && (
                  <div className="bg-blue-500 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-1 animate-pulse-subtle">
                    <MessageSquare className="h-4 w-4 text-white" />
                  </div>
                )}
              </div>
            ))}
          </div>
          
          <div className="flex items-center space-x-2 mt-6 animate-slide-up-fade" style={{ animationDelay: '2s' }}>
            <Input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Share your experience or ask a question..."
              className="flex-1 py-2"
              disabled={isSubmitting}
              aria-disabled={isSubmitting}
            />
            <Button 
              onClick={handleSendMessage} 
              className="bg-blue-600 hover:bg-blue-700 rounded-md px-4 transition-all duration-300 hover:scale-105"
              disabled={isSubmitting}
              aria-disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="animate-spin h-4 w-4 border-2 border-white border-r-transparent rounded-full" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CommunitySection;