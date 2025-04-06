import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Simple function to determine if a user is logged in
// In a real app, this would likely check a token in localStorage or cookies
export function isUserLoggedIn(): boolean {
  // For demo purposes, always return false to show the waitlist UI
  return false;
}
