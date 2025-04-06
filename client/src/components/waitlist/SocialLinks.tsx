import React, { useState, useEffect } from 'react';
import { FaXTwitter } from "react-icons/fa6";
import { FaTelegram } from "react-icons/fa";

export function SocialLinks() {
  const [showLinks, setShowLinks] = useState(true);
  
  useEffect(() => {
    // Function to check if analysis is completed
    const checkIfAnalysisCompleted = () => {
      // Check if a token exists in URL or any other indicator that file was uploaded
      const hasTokenInUrl = window.location.href.includes('tokenId=');
      const hasAnalysisResult = document.querySelector('[data-testid="results-section"]');
      
      if (hasTokenInUrl || hasAnalysisResult) {
        setShowLinks(false);
      } else {
        setShowLinks(true);
      }
    };
    
    // Check initially
    checkIfAnalysisCompleted();
    
    // Setup an interval to check periodically (every 2 seconds)
    const interval = setInterval(checkIfAnalysisCompleted, 2000);
    
    // Clean up interval
    return () => clearInterval(interval);
  }, []);
  
  if (!showLinks) return null;
  
  return (
    <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-30 flex items-center space-x-6 animate-fade-in">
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