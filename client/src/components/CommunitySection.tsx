import { HealthAnalysis, CommunityChannel } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Heart, Activity, Brain, MessageSquare } from 'lucide-react';

interface CommunitySectionProps {
  analysis: HealthAnalysis | null;
  communities: CommunityChannel[];
}

const CommunitySection: React.FC<CommunitySectionProps> = ({ 
  analysis, 
  communities 
}) => {
  if (!analysis || communities.length === 0) {
    return null;
  }

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold mb-2">Community Support</h2>
        <p className="text-muted-foreground">
          Connect with others who share similar health concerns and learn from their experiences.
        </p>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6">
        {communities.map((community, index) => (
          <CommunityChannelCard key={index} community={community} />
        ))}
      </div>
    </section>
  );
};

interface CommunityChannelCardProps {
  community: CommunityChannel;
}

const CommunityChannelCard: React.FC<CommunityChannelCardProps> = ({ community }) => {
  const { name, icon, memberCount, basedOn, status } = community;
  
  const statusColors = {
    critical: "text-red-600 bg-red-50 border-red-200",
    abnormal: "text-yellow-600 bg-yellow-50 border-yellow-200"
  };
  
  const statusBadges = {
    critical: "bg-red-100 text-red-800 hover:bg-red-100",
    abnormal: "bg-yellow-100 text-yellow-800 hover:bg-yellow-100"
  };
  
  const iconMap = {
    heart: <Heart className="h-6 w-6" />,
    brain: <Brain className="h-6 w-6" />,
    activity: <Activity className="h-6 w-6" />,
    users: <Users className="h-6 w-6" />
  };
  
  const IconComponent = iconMap[icon as keyof typeof iconMap] || <Users className="h-6 w-6" />;
  
  return (
    <Card className={`border ${statusColors[status]}`}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div className="flex items-start">
            <div className={`p-2 rounded-full mr-3 ${status === 'critical' ? 'bg-red-100' : 'bg-yellow-100'}`}>
              {IconComponent}
            </div>
            <div>
              <CardTitle className="text-lg">{name}</CardTitle>
              <CardDescription className="mt-1">
                {memberCount.toLocaleString()} members
              </CardDescription>
            </div>
          </div>
          <Badge variant="outline" className={statusBadges[status]}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm mb-4">
          Based on your {basedOn}. Connect with others managing similar health conditions.
        </p>
        <div className="flex space-x-2">
          <Button className="flex-1">
            <MessageSquare className="h-4 w-4 mr-2" />
            Join Community
          </Button>
          <Button variant="outline" className="flex-1">
            Learn More
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default CommunitySection;