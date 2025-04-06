import React, { useEffect, useRef, useState } from 'react';

interface ScrollAnimationProps {
  children: React.ReactNode;
  animation: string;
  delay?: number;
  offset?: number; // How far from the bottom of the viewport to trigger the animation (in pixels)
  className?: string;
  once?: boolean; // Whether to only trigger the animation once
}

export const ScrollAnimation: React.FC<ScrollAnimationProps> = ({
  children,
  animation,
  delay = 0,
  offset = 100,
  className = '',
  once = true,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        // If the element is visible and we haven't shown it yet (or we're showing it multiple times)
        if (entry.isIntersecting && (!once || !isVisible)) {
          setIsVisible(true);
        } else if (!entry.isIntersecting && !once && isVisible) {
          // Reset the animation when the element is out of view (only if 'once' is false)
          setIsVisible(false);
        }
      },
      {
        root: null, // viewport
        rootMargin: `0px 0px ${offset}px 0px`, // trigger when element is 'offset' pixels from the bottom of the viewport
        threshold: 0.1, // trigger when 10% of the element is visible
      }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [offset, once, isVisible]);

  return (
    <div
      ref={ref}
      className={`${className} ${isVisible ? animation : 'opacity-0'}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};