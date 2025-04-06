import React from 'react';
import { FaXTwitter } from "react-icons/fa6";
import { FaTelegram } from "react-icons/fa";

export function SocialLinks() {
  return (
    <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-30 flex items-center space-x-6">
      <a 
        href="https://x.com/prescient.app" 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-muted-foreground/60 hover:text-primary transition-colors duration-300"
      >
        <FaXTwitter className="w-5 h-5" />
        <span className="sr-only">X (Twitter)</span>
      </a>
      
      <a 
        href="https://t.me/itsvcax" 
        target="_blank" 
        rel="noopener noreferrer"
        className="text-muted-foreground/60 hover:text-primary transition-colors duration-300"
      >
        <FaTelegram className="w-5 h-5" />
        <span className="sr-only">Telegram</span>
      </a>
    </div>
  );
}