import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth-context';

export function InviteCodeInput() {
  const { isLoggedIn } = useAuth();
  const [inviteCode, setInviteCode] = useState('');

  // Don't render if user is logged in
  if (isLoggedIn) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Here you would connect to a backend to validate the invite code
    console.log('Invite code submitted:', inviteCode);
    // Reset the input
    setInviteCode('');
  };

  return (
    <div className="fixed bottom-4 right-4 z-30 translate-y-16 mb-2 mr-2 animate-fade-in">
      <form onSubmit={handleSubmit} className="flex items-center space-x-2">
        <Input
          type="text"
          placeholder="Have an invite code?"
          value={inviteCode}
          onChange={(e) => setInviteCode(e.target.value)}
          className="h-10 w-44 bg-background/90 backdrop-blur-sm shadow-sm transition-all duration-300 focus:shadow-md"
        />
        <Button 
          type="submit" 
          variant="outline" 
          size="sm" 
          className="h-10 bg-background/90 backdrop-blur-sm shadow-sm transition-all duration-300 hover:shadow-md"
        >
          Enter
        </Button>
      </form>
    </div>
  );
}