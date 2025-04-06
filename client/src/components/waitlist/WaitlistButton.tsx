import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Drawer,
  DrawerTrigger,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
} from '@/components/ui/drawer';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth-context';

export function WaitlistButton() {
  const { isLoggedIn } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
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
    
    // Close drawer after a delay
    setTimeout(() => {
      setIsOpen(false);
      // Reset submission state after drawer closes
      setTimeout(() => setIsSubmitted(false), 300);
    }, 2000);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <Drawer open={isOpen} onOpenChange={setIsOpen}>
        <DrawerTrigger asChild>
          <Button 
            size="lg" 
            className="shadow-lg transition-all duration-300 hover:shadow-xl hover:scale-105 rounded-full px-6 font-medium animate-float"
          >
            Join the Waitlist
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Join Our Private Alpha</DrawerTitle>
            <DrawerDescription>
              Be the first to experience our revolutionary health data platform.
            </DrawerDescription>
          </DrawerHeader>
          <form onSubmit={handleSubmit} className="p-4 space-y-4">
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
                </div>
                <DrawerFooter>
                  <Button type="submit" className="w-full">
                    Join
                  </Button>
                </DrawerFooter>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="text-green-500 mb-2">✓</div>
                <h3 className="text-lg font-medium">Thank you!</h3>
                <p className="text-sm text-muted-foreground">
                  We'll notify you when access is available.
                </p>
              </div>
            )}
          </form>
        </DrawerContent>
      </Drawer>
    </div>
  );
}