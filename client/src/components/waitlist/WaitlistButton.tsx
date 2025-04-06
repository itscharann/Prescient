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
import { CheckCircle2, Lock as LockIcon } from 'lucide-react';

interface WaitlistButtonProps {
  buttonText?: string;
  buttonClass?: string;
  buttonSize?: "default" | "sm" | "lg" | "icon";
  showInCardView?: boolean;
}

export function WaitlistButton({
  buttonText = "Join the Waitlist",
  buttonClass = "shadow-lg transition-all duration-500 hover:shadow-xl hover:scale-105 rounded-full px-6 font-medium animate-pulse-subtle bg-blue-600 hover:bg-blue-700 text-white",
  buttonSize = "lg",
  showInCardView = false
}: WaitlistButtonProps = {}) {
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);
    
    try {
      // Validate email format
      if (!email || !email.includes('@') || !email.includes('.')) {
        setErrorMessage('Please enter a valid email address');
        setIsSubmitting(false);
        return;
      }
      
      // Submit email to our API endpoint
      const response = await fetch('/api/waitlist/join', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        setErrorMessage(data.message || 'Failed to join waitlist. Please try again.');
        setIsSubmitting(false);
        return;
      }
      
      console.log('Waitlist submission successful:', data);
      
      // Show success state
      setIsSubmitted(true);
      
      // Reset form after submission
      setEmail('');
      
      // Close dialog after a delay
      setTimeout(() => {
        setIsOpen(false);
        // Reset submission state after dialog closes
        setTimeout(() => {
          setIsSubmitted(false);
          setIsSubmitting(false);
          setErrorMessage(null);
        }, 300);
      }, 2000);
      
    } catch (error) {
      console.error('Error submitting to waitlist:', error);
      setErrorMessage('Network error. Please check your connection and try again.');
      setIsSubmitting(false);
    }
  };

  // Disabled login function
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Login functionality disabled');
    setInviteCode('');
  };

  const renderButton = () => (
    <Button 
      size={buttonSize} 
      className={buttonClass}
    >
      {buttonText}
    </Button>
  );

  return (
    <div className={showInCardView ? '' : 'fixed bottom-4 right-4 z-40'}>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          {renderButton()}
        </DialogTrigger>
        <DialogContent className="sm:max-w-md bg-white border-gray-200">
          <DialogHeader>
            <DialogTitle className="text-gray-800">Join Our Private Alpha</DialogTitle>
            <DialogDescription className="text-gray-600">
              Be the first to access and manage your health information, the right way.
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
                    disabled={isSubmitting}
                    className={`h-12 bg-white text-gray-800 ${errorMessage ? 'border-red-300' : 'border-gray-200'} ${isSubmitting ? 'cursor-not-allowed opacity-70' : ''}`}
                  />
                  {errorMessage && (
                    <div className="text-red-500 text-sm font-medium px-1 animate-fade-in">
                      {errorMessage}
                    </div>
                  )}
                  <Button 
                    type="submit" 
                    className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white transition-all duration-300"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <div className="flex items-center justify-center">
                        <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-r-transparent"></span>
                        <span>Processing...</span>
                      </div>
                    ) : (
                      'Join Waitlist'
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-4 animate-fade-in">
                <div className="mx-auto w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-3">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-800">Thank you!</h3>
                <p className="text-sm text-gray-600 mt-1">
                  We'll notify you when access is available.
                </p>
              </div>
            )}
          </form>
          
          <Separator className="my-4 bg-gray-200" />
          
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-center text-gray-600">Have an invite code?</h3>
            <form onSubmit={handleLogin} className="flex flex-col space-y-2">
              <Input
                type="text"
                placeholder="Enter your invite code"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                className="h-10 bg-white border-gray-200 text-gray-800 cursor-not-allowed opacity-70"
                disabled
                aria-disabled="true"
              />
              <Button 
                type="button" 
                variant="outline" 
                className="w-full text-gray-400 border-gray-300 cursor-not-allowed opacity-70"
                disabled
                aria-disabled="true"
              >
                <span className="flex items-center justify-center">
                  <LockIcon className="h-3 w-3 mr-2" />
                  Coming Soon
                </span>
              </Button>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}