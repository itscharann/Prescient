import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/lib/auth-context';

export function WaitlistButton() {
  const { isLoggedIn } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Don't render if user is logged in
  if (isLoggedIn) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Here you would connect to a backend to register for waitlist
    console.log('Waitlist submission:', email);
    
    // Show success state
    setIsSubmitted(true);
    
    // Reset form after submission
    setEmail('');
    
    // Close dialog after a delay
    setTimeout(() => {
      setIsOpen(false);
      // Reset submission state after dialog closes
      setTimeout(() => setIsSubmitted(false), 300);
    }, 2000);
  };

  const { login } = useAuth();
  
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Invite code submitted:', inviteCode);
    login(inviteCode);
    setInviteCode('');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <Button 
            size="lg" 
            className="shadow-lg transition-all duration-500 hover:shadow-xl hover:scale-105 rounded-full px-6 font-medium animate-pulse-subtle"
          >
            Join the Waitlist
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Join Our Private Alpha</DialogTitle>
            <DialogDescription>
              Be the first to experience our revolutionary health data platform.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            {!isSubmitted ? (
              <>
                <div className="space-y-2">
                  <Input
                    type="email"
                    placeholder="Enter your email to join the waitlist"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-12"
                  />
                  <Button type="submit" className="w-full mt-2">
                    Join Waitlist
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <div className="text-green-500 mb-2">✓</div>
                <h3 className="text-lg font-medium">Thank you!</h3>
                <p className="text-sm text-muted-foreground">
                  We'll notify you when access is available.
                </p>
              </div>
            )}
          </form>
          
          <Separator className="my-4" />
          
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-center text-muted-foreground">Have an invite code?</h3>
            <form onSubmit={handleLogin} className="flex flex-col space-y-2">
              <Input
                type="text"
                placeholder="Enter your invite code"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                className="h-10 bg-muted/30"
              />
              <Button type="submit" variant="outline" className="w-full">
                Log In
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}