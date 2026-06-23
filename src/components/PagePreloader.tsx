import React, { useState, useEffect } from "react";

interface PagePreloaderProps {
  onComplete: () => void;
  images: string[];
}

export const PagePreloader: React.FC<PagePreloaderProps> = ({ onComplete, images }) => {
  const [progress, setProgress] = useState(1);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // 1. Preload images
  useEffect(() => {
    const uniqueImages: string[] = Array.from(new Set(images));
    uniqueImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [images]);

  // 2. High frequency sequence rotation: frame-by-frame effect
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 85); // fast rate (~12 frames/sec) to signify active loading

    return () => clearInterval(interval);
  }, [images]);

  // 3. Counter loading logic: discreet fast step progression
  // Must reach 100% within 1.5 - 2.0s
  useEffect(() => {
    let currentVal = 1;
    
    const interval = setInterval(() => {
      // Discrete, non-uniform jumps (e.g., +1, +3, +5, +8)
      const isNearEnd = currentVal > 85;
      const step = isNearEnd 
        ? Math.floor(Math.random() * 2) + 1 // slow down near the finish to ensure robust feel
        : Math.floor(Math.random() * 6) + 2; // quick jump early on
      
      currentVal = Math.min(100, currentVal + step);
      setProgress(currentVal);

      if (currentVal >= 100) {
        clearInterval(interval);
      }
    }, 45); // highly responsive update interval

    return () => clearInterval(interval);
  }, []);

  // 4. Verification & completion with native fade-out transition
  const onCompleteRef = React.useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (progress === 100) {
      setIsFadingOut(true);
      
      const fadeTimer = setTimeout(() => {
        onCompleteRef.current();
      }, 500); // Wait for the 500ms CSS transition to finish
      
      return () => clearTimeout(fadeTimer);
    }
  }, [progress]);

  const normalizedProgress = progress / 100;
  // Using an exponential power of 4 curve: stays very clear until ~70% and accelerates rapidly afterwards
  const blurFactor = Math.pow(normalizedProgress, 4);
  const blurAmount = blurFactor * 18; // Max blur of 18px at 100%

  return (
    <div 
      className="fixed inset-0 bg-black z-[9999] flex flex-col items-center justify-center select-none overflow-hidden transition-opacity duration-500 ease-in-out"
      style={{ 
        opacity: isFadingOut ? 0 : 1,
        pointerEvents: isFadingOut ? "none" : "auto"
      }}
    >
      {/* Center Card Container */}
      <div 
        className="relative shadow-[0_16px_48px_rgba(0,0,0,0.85)]"
        style={{
          width: "100px",
          height: "100px",
          borderRadius: "1.5em", // Exactly matching the carousel cards
          overflow: "hidden",
          filter: `blur(${blurAmount}px)`,
          transform: `scale(${1 - (progress / 100) * 0.1})`, // subtle shrinking as it blurs
          transition: "filter 0.1s ease-out, transform 0.1s ease-out",
          willChange: "filter, transform"
        }}
        id="preloader-card"
      >
        <img
          src={images[currentImageIndex]}
          alt="loading preview"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            borderRadius: "1.5em",
          }}
          className="select-none pointer-events-none"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Discrete loading counter in bottom-right corner */}
      <div 
        className="fixed bottom-8 right-8 md:bottom-12 md:right-16 z-[10000] font-sans font-[300] tracking-[-0.015em] text-[5rem] leading-none text-white select-none pointer-events-none tabular-nums"
        style={{
          filter: `blur(${blurAmount * 0.6}px)`, // blur text slightly less so it remains visible but heavily blurred at 100%
          transition: "filter 0.1s ease-out",
          willChange: "filter"
        }}
        id="preloader-counter"
      >
        {progress}%
      </div>
    </div>
  );
};
