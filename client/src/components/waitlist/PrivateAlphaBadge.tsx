import React, { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { InfoIcon } from 'lucide-react';

export function PrivateAlphaBadge() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="fixed top-4 right-4 z-40 flex flex-col items-end space-y-2">
      <Badge 
        variant="default" 
        className="px-3 py-1 text-sm shadow-md animate-pulse-slow"
      >
        Private Alpha
      </Badge>
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs flex items-center shadow-sm bg-background/80 backdrop-blur-sm"
          >
            <InfoIcon className="mr-1 h-3 w-3" />
            What's this about?
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>About This Private Alpha</DialogTitle>
            <DialogDescription>
              You're accessing our health data platform in its early development stage.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Our platform analyzes complex medical data to provide you with actionable insights.
              This private alpha version gives early access to our core features while we continue to refine and expand the platform.
            </p>
            <div className="space-y-2">
              <h4 className="text-sm font-medium">Features in development:</h4>
              <ul className="text-sm list-disc list-inside space-y-1 text-muted-foreground">
                <li>Multi-format document processing</li>
                <li>AI-powered health analysis</li>
                <li>Personalized health recommendations</li>
                <li>Secure data management</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}