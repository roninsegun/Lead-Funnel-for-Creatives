/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArrowRight, Mail, Cookie } from "lucide-react";
import { KineticTextReveal } from "./components/KineticTextReveal";
import { PagePreloader } from "./components/PagePreloader";

// The 3 new optimized custom image URLs combined with alternating separators to avoid duplicates and create a seamless 12-element carousel loop
const DATA = [
  "https://i.ibb.co/1GjcLb2j/Frame-512.png",
  "https://i.ibb.co/gFyGKsKC/temp-Imagel0c-NFL-heic-202606192014.jpg",
  "https://i.ibb.co/0dcZSC8/Frame-514.png",
  "https://i.ibb.co/7JXNrt9z/temp-Imagel0c-NFL-heic-202606192011.jpg",
  "https://i.ibb.co/8Ln3XcfV/Frame-513.png",
  "https://i.ibb.co/hJj4nxBT/temp-Imagel0c-NFL-heic-202606192019.jpg",
  "https://i.ibb.co/1GjcLb2j/Frame-512.png",
  "https://i.ibb.co/gFyGKsKC/temp-Imagel0c-NFL-heic-202606192014.jpg",
  "https://i.ibb.co/0dcZSC8/Frame-514.png",
  "https://i.ibb.co/7JXNrt9z/temp-Imagel0c-NFL-heic-202606192011.jpg",
  "https://i.ibb.co/8Ln3XcfV/Frame-513.png",
  "https://i.ibb.co/hJj4nxBT/temp-Imagel0c-NFL-heic-202606192019.jpg"
];

const N = DATA.length;
const BASE_ANGLE = 360 / N;
const CARD_HEIGHT_EM = 24; // Square 24em matching style in index.css
const BACK_COLOR = "#000000"; // Main page background

type ProgressiveBlurProps = {
  className?: string;
  backgroundColor?: string;
  position?: "top" | "bottom" | "left" | "right";
  width?: string;
  height?: string;
  blurAmount?: string;
};

const ProgressiveBlur = ({
  className = "",
  backgroundColor = BACK_COLOR,
  position = "left",
  width = "25%",
  height = "100%",
  blurAmount = "12px",
}: ProgressiveBlurProps) => {
  const isLeft = position === "left";
  const isRight = position === "right";
  const isTop = position === "top";

  const style: React.CSSProperties = {
    position: "absolute",
    pointerEvents: "none",
    zIndex: 10,
    userSelect: "none",
    WebkitUserSelect: "none",
    WebkitBackdropFilter: `blur(${blurAmount})`,
    backdropFilter: `blur(${blurAmount})`,
  };

  if (isLeft || isRight) {
    style.top = 0;
    style[isLeft ? "left" : "right"] = 0;
    style.width = width;
    style.height = "100%";
    style.background = isLeft
      ? `linear-gradient(to left, transparent, ${backgroundColor})`
      : `linear-gradient(to right, transparent, ${backgroundColor})`;
    const mask = isLeft
      ? `linear-gradient(to right, ${backgroundColor} 30%, transparent)`
      : `linear-gradient(to left, ${backgroundColor} 30%, transparent)`;
    style.maskImage = mask;
    style.WebkitMaskImage = mask;
  } else {
    style.left = 0;
    style[isTop ? "top" : "bottom"] = 0;
    style.width = "100%";
    style.height = height;
    style.background = isTop
      ? `linear-gradient(to top, transparent, ${backgroundColor})`
      : `linear-gradient(to bottom, transparent, ${backgroundColor})`;
    const mask = isTop
      ? `linear-gradient(to bottom, ${backgroundColor} 30%, transparent)`
      : `linear-gradient(to top, ${backgroundColor} 30%, transparent)`;
    style.maskImage = mask;
    style.WebkitMaskImage = mask;
  }

  return <div className={`select-none pointer-events-none ${className}`} style={style} />;
};

const Ticker = ({ rotationY, widthClass = "w-[270px]" }: { rotationY: number; widthClass?: string }) => {
  const textRef = useRef<HTMLDivElement>(null);
  const [textWidth, setTextWidth] = useState(0);

  useEffect(() => {
    if (!textRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const fullWidth = textRef.current?.getBoundingClientRect().width || entry.contentRect.width + 48;
        if (fullWidth > 0) {
          setTextWidth(fullWidth);
        }
      }
    });
    observer.observe(textRef.current);
    return () => observer.disconnect();
  }, []);

  const speedScale = -1.35;
  const rawOffset = rotationY * speedScale;
  let offset = 0;
  if (textWidth > 0) {
    offset = rawOffset % textWidth;
    if (offset > 0) {
      offset -= textWidth;
    }
  }

  const tickerContent = (
    <div className="flex flex-row shrink-0 items-center pr-5 gap-x-5">
      <span className="text-white text-[12px] md:text-[13px] font-sans font-light tracking-normal select-none leading-none">
        We build websites that convert.
      </span>
      <span className="text-white/30 text-[12px] md:text-[13px] font-sans font-light tracking-normal select-none leading-none">
        Designed to reduce friction and maximize leads.
      </span>
    </div>
  );

  return (
    <div className={`relative ${widthClass} h-[18px] overflow-hidden select-none pointer-events-none flex items-center font-sans`}>
      {/* Left gradient shading through black */}
      <div className="absolute left-0 top-0 bottom-0 w-[24px] bg-gradient-to-r from-black via-black/35 to-transparent z-10 pointer-events-none" />
      
      {/* Right gradient shading through black */}
      <div className="absolute right-0 top-0 bottom-0 w-[24px] bg-gradient-to-l from-black via-black/35 to-transparent z-10 pointer-events-none" />

      {/* Ticker Track */}
      <div 
        className="flex flex-row whitespace-nowrap"
        style={{
          transform: `translateX(${offset}px)`,
          willChange: "transform"
        }}
      >
        <div ref={textRef} className="flex flex-row shrink-0">
          {tickerContent}
        </div>
        {tickerContent}
        {tickerContent}
        {tickerContent}
      </div>
    </div>
  );
};

export default function App() {
  const [isPreloaderActive, setIsPreloaderActive] = useState(true);

  // Interactive Money input states
  const [step, setStep] = useState(1);
  const stepRef = useRef(1);
  stepRef.current = step;

  const [rawAmount, setRawAmount] = useState(""); // initially empty to show placeholder "your budget"
  const [rawEmail, setRawEmail] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showCookies, setShowCookies] = useState(true);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const focusInput = () => {
    inputRef.current?.focus();
    if (step === 1) {
      inputRef.current?.select();
    }
  };

  useEffect(() => {
    if (step === 2) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [step]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    
    // Convert any commas to dots first for decimal uniformity
    val = val.replace(/,/g, ".");
    
    // Smooth initial input override:
    // If the old value was "0.0" and a non-empty string is typed,
    // let's check what was typed and set it as the new value directly instead of appending to "0.0".
    if (rawAmount === "0.0" && val !== "0.0" && val !== "") {
      const added = val.replace("0.0", "");
      if (/^[0-9]$/.test(added)) {
        val = added;
      } else if (val.length === 1 && /^[0-9.]$/.test(val)) {
        val = val;
      } else if (val.startsWith("0.0") && val.length > 3) {
        val = val.substring(3);
      } else if (val.endsWith("0.0") && val.length > 3) {
        val = val.slice(0, -3);
      }
    }
    
    let cleaned = val.replace(/[^0-9.]/g, "");
    
    // Split on first dot if multiple dots are typed
    const parts = cleaned.split(".");
    if (parts.length > 2) {
      cleaned = parts[0] + "." + parts.slice(1).join("");
    }
    
    // Restrict decimal points to 2 digits max
    if (parts.length === 2 && parts[1].length > 2) {
      cleaned = parts[0] + "." + parts[1].slice(0, 2);
    }
    
    // Avoid leading zeroes like "05" instead of "5"
    if (cleaned.length > 1 && cleaned.startsWith("0") && cleaned[1] !== ".") {
      cleaned = cleaned.replace(/^0+/, "");
      if (cleaned === "" || cleaned.startsWith(".")) {
        cleaned = "0" + cleaned;
      }
    }
    
    setRawAmount(cleaned);
  };

  // Helper to format raw value with dot thousands separator and comma decimal separator
  const formatCurrency = (val: string) => {
    if (!val) return "";
    const parts = val.split(".");
    const integerPart = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    if (parts.length > 1) {
      return integerPart + "," + parts[1];
    }
    return integerPart;
  };

  const formattedAmount = formatCurrency(rawAmount);

  // Check if minimum of a 4-digit sum is entered (value is 1000 or greater), or email has at least 4 characters for step 2
  const numericValue = parseFloat(rawAmount);
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail);
  const showNext = !isSubmitted && (step === 1 
    ? (!isNaN(numericValue) && numericValue >= 1000)
    : rawEmail.length >= 4);

  // Dynamic Font Scaling boundary calculator using CSS Scale instead of discrete font-size changes
  // Under 80px font-size, digits are ~42px wide, lowercase letters are ~36px wide, and delimiters are smaller.
  // We keep scale at 1.0 until the text width exceeds the available container space of 480px.
  const getScaleFactor = (text: string) => {
    if (step === 2) {
      if (rawEmail === "") return 1.0;
      const len = rawEmail.length;
      if (len <= 3) return 1.0;
      // Scales down gradually starting from the 4th character, similar to how amount digits scale down
      return Math.max(0.35, 1.0 - (len - 3) * 0.022);
    }

    if (rawAmount === "") return 1.0; // "your budget" fits at scale 1.0
    
    const parts = rawAmount.split(".");
    const integerDigits = parts[0].replace(/[^0-9]/g, "");
    const digitCount = integerDigits.length;
    
    let scale = 1.0;
    if (digitCount <= 3) {
      scale = 1.0;
    } else if (digitCount === 4) {
      scale = 0.92;
    } else if (digitCount === 5) {
      scale = 0.82;
    } else if (digitCount === 6) {
      scale = 0.72;
    } else if (digitCount === 7) {
      scale = 0.62;
    } else if (digitCount === 8) {
      scale = 0.52;
    } else if (digitCount === 9) {
      scale = 0.44;
    } else if (digitCount === 10) {
      scale = 0.38;
    } else {
      scale = Math.max(0.25, 0.38 - (digitCount - 10) * 0.05);
    }
    
    // If there is a fractional part (e.g., .5 or .50), scale down slightly more
    if (parts.length > 1 && parts[1].length > 0) {
      scale = Math.max(0.25, scale - 0.08);
    }
    
    return scale;
  };

  const scaleFactor = getScaleFactor(
    step === 1 
      ? (rawAmount !== "" ? formattedAmount : "your budget") 
      : (rawEmail !== "" ? rawEmail : "your email")
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && showNext) {
      if (step === 1) {
        setStep(2);
        // Reduced from 18 to 4.5 for a gentle, natural and controlled spin
        velocityRef.current = 4.5 * scrollDirectionRef.current;
        setTimeout(() => {
          inputRef.current?.focus();
        }, 120);
      } else {
        setIsSubmitted(true);
        // Reduced from 28 to 7.5 for a polished, gentle and organic deceleration
        velocityRef.current = 7.5 * scrollDirectionRef.current;
      }
    }
  };

  const [rotationY, setRotationY] = useState(0);
  const targetRotationRef = useRef(0);
  const currentRotationRef = useRef(0);
  const isDraggingRef = useRef(false);

  // Time memory, programmatic target tracking and dynamic drag/scroll direction tracking (1 = right, -1 = left)
  const lastInputTimeRef = useRef<number>(0);
  const clickTargetRotationRef = useRef<number | null>(null);
  const scrollDirectionRef = useRef<number>(1);

  // Interaction refs
  const startXRef = useRef(0);
  const startRotationYRef = useRef(0);

  // Velocity kinetic scrolling tracking
  const lastDragXRef = useRef(0);
  const lastDragTimeRef = useRef(0);
  const velocityRef = useRef(0);

  // Dynamic deformation tracking variables
  const prevRotationRef = useRef(0);
  const deformationVelRef = useRef(0);
  const deformationForceRef = useRef(0);

  // Render loop using requestAnimationFrame for buttery smooth motion & customizable slow-decelerating easing
  useEffect(() => {
    let animId: number;

    const tick = () => {
      const target = targetRotationRef.current;
      let current = currentRotationRef.current;
      const now = Date.now();
      const timeSinceInput = now - lastInputTimeRef.current;

      if (isDraggingRef.current) {
        // High fidelity dragging tracking
        currentRotationRef.current = target;
        velocityRef.current = currentRotationRef.current - prevRotationRef.current;
      } else if (clickTargetRotationRef.current !== null) {
        // Click and keyboard seek transitions
        const diff = clickTargetRotationRef.current - current;
        if (Math.abs(diff) < 0.05) {
          currentRotationRef.current = clickTargetRotationRef.current;
          clickTargetRotationRef.current = null;
          velocityRef.current = 0;
        } else {
          const step = diff * 0.08;
          currentRotationRef.current += step;
          velocityRef.current = step;
        }
        targetRotationRef.current = currentRotationRef.current;
      } else {
        // Silky smooth velocity-based manual decay + auto-drift integration!
        // No speed dips, no separate branches, no pauses - just a single continuous equation!
        const autoScrollSpeed = 0.24 * scrollDirectionRef.current;
        const decayFactor = 0.982; // very silky, slow decay
        
        velocityRef.current = autoScrollSpeed + (velocityRef.current - autoScrollSpeed) * decayFactor;
        
        currentRotationRef.current += velocityRef.current;
        targetRotationRef.current = currentRotationRef.current;
      }

      // Calculate instantaneous carousel rotation velocity (derivative of current motion)
      const instantV = currentRotationRef.current - prevRotationRef.current;
      prevRotationRef.current = currentRotationRef.current;

      // Spring-damper integration to create physical inertia (elastic response, trailing wobble & decay)
      const k = 0.16;
      const c = 0.52;
      const force = -k * (deformationVelRef.current - instantV) - c * deformationForceRef.current;
      deformationForceRef.current += force;
      deformationVelRef.current += deformationForceRef.current;

      // Ensure system stability by capping max deformation amplitude (under high speed scrolls or wild cursor flicks)
      if (Math.abs(deformationVelRef.current) > 25) {
        deformationVelRef.current = Math.sign(deformationVelRef.current) * 25;
      }
      if (Math.abs(deformationForceRef.current) > 8) {
        deformationForceRef.current = Math.sign(deformationForceRef.current) * 8;
      }

      // Snap exactly to zero when tiny to guarantee clean return-to-identity state
      if (Math.abs(deformationVelRef.current) < 0.001 && Math.abs(instantV) < 0.001) {
        deformationVelRef.current = 0;
        deformationForceRef.current = 0;
      }

      setRotationY(currentRotationRef.current);
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Keyboard and wheel hooks
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      clickTargetRotationRef.current = null; // direct scroll interrupts click seeking
      
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      
      // Save user scrolling direction memory (positive rotation = Right, negative = Left)
      if (delta > 0) {
        scrollDirectionRef.current = -1;
      } else if (delta < 0) {
        scrollDirectionRef.current = 1;
      }
      
      // Convert physical wheel input to an angular velocity impulse
      // Match the fast, snappy sensitivity requested by the user
      const wheelVelocityImpulse = -delta * 0.052;
      
      // Soft-clamp the impulse to prevent extreme wheel clicks from spinning instantly forever
      const clampedImpulse = Math.max(-8, Math.min(8, wheelVelocityImpulse));
      
      // Smoothly blend the current velocity with the new impulse for an elegant, non-discrete interaction
      velocityRef.current = velocityRef.current * 0.45 + clampedImpulse * 0.55;
      
      lastInputTimeRef.current = Date.now();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        const currentCard = Math.round(-currentRotationRef.current / BASE_ANGLE);
        const nextRotation = -(currentCard - 1) * BASE_ANGLE;
        clickTargetRotationRef.current = nextRotation;
        targetRotationRef.current = nextRotation;
        
        // Save direction memory: rotating positive (right)
        scrollDirectionRef.current = 1;
        
        lastInputTimeRef.current = Date.now();
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        const currentCard = Math.round(-currentRotationRef.current / BASE_ANGLE);
        const nextRotation = -(currentCard + 1) * BASE_ANGLE;
        clickTargetRotationRef.current = nextRotation;
        targetRotationRef.current = nextRotation;
        
        // Save direction memory: rotating negative (left)
        scrollDirectionRef.current = -1;
        
        lastInputTimeRef.current = Date.now();
      }
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Pointer event handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    clickTargetRotationRef.current = null; // direct touch interrupts click seeking
    startXRef.current = e.clientX;
    startRotationYRef.current = currentRotationRef.current;
    
    lastDragXRef.current = e.clientX;
    lastDragTimeRef.current = Date.now();
    velocityRef.current = 0;
    
    lastInputTimeRef.current = Date.now();

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const deltaX = e.clientX - startXRef.current;
    
    const degrees = deltaX * 0.18;
    const nextRotation = startRotationYRef.current + degrees;
    
    targetRotationRef.current = nextRotation;
    lastInputTimeRef.current = Date.now();

    // Save direction memory based on pointer drag motion direction
    if (deltaX > 0) {
      scrollDirectionRef.current = 1;
    } else if (deltaX < 0) {
      scrollDirectionRef.current = -1;
    }

    // Track instant touch release velocity (converted to degrees per frame assuming ~16.6ms intervals)
    const now = Date.now();
    const dt = now - lastDragTimeRef.current;
    if (dt > 0) {
      const dx = e.clientX - lastDragXRef.current;
      const frameFraction = dt / 16.666;
      velocityRef.current = (dx * 0.18) / frameFraction;
    }
    
    lastDragXRef.current = e.clientX;
    lastDragTimeRef.current = now;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
    lastInputTimeRef.current = Date.now();

    // Clamp peak release velocity to prevent infinite/crazy speeds
    const maxVelocity = 12;
    if (Math.abs(velocityRef.current) > maxVelocity) {
      velocityRef.current = Math.sign(velocityRef.current) * maxVelocity;
    }
  };

  // Cylinder dynamic radius calculation formula
  const angleRad = Math.PI / N;
  const radiusEm = (0.5 * CARD_HEIGHT_EM + 0.5) / Math.tan(angleRad);
  const zTrans = `calc(-1 * ${radiusEm}em)`;

  const handleCardClick = (idx: number) => {
    lastInputTimeRef.current = Date.now();
    const currentRot = currentRotationRef.current;
    const targetAngle = idx * BASE_ANGLE;
    const currentLap = Math.round(currentRot / 360) * 360;

    const candidates = [
      currentLap + targetAngle,
      currentLap - 360 + targetAngle,
      currentLap + 360 + targetAngle
    ];

    let bestTarget = candidates[0];
    let minDistance = Math.abs(candidates[0] - currentRot);
    for (let i = 1; i < candidates.length; i++) {
      const dist = Math.abs(candidates[i] - currentRot);
      if (dist < minDistance) {
        minDistance = dist;
        bestTarget = candidates[i];
      }
    }

    // Save direction memory based on clicked card animation direction
    if (bestTarget > currentRot) {
      scrollDirectionRef.current = 1;
    } else if (bestTarget < currentRot) {
      scrollDirectionRef.current = -1;
    }

    clickTargetRotationRef.current = bestTarget;
    targetRotationRef.current = bestTarget;
  };

  const handlePreloaderComplete = React.useCallback(() => {
    setIsPreloaderActive(false);
  }, []);

  useEffect(() => {
    if (!isPreloaderActive && step === 1) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 350); // wait for entrance animation to settle
      return () => clearTimeout(timer);
    }
  }, [isPreloaderActive, step]);

  return (
    <div className="relative w-full h-full min-h-screen flex items-center justify-center overflow-hidden" style={{ background: BACK_COLOR }}>
      {isPreloaderActive ? (
        <PagePreloader images={DATA} onComplete={handlePreloaderComplete} />
      ) : (
        <>
          {/* Responsive Top Header Bar */}
      <div className="absolute top-6 left-6 right-6 z-50 flex flex-col gap-4 pointer-events-none">
        {/* Top Row: Avatar on Left, Menu/Burger on Right */}
        <div className="flex items-center justify-between w-full pointer-events-none">
          {/* Left Part: Profile Badge Button & Desktop Ticker */}
          <div className="flex items-center gap-4 pointer-events-auto">
            {/* Profile Badge Button */}
            <motion.a 
              href="https://www.instagram.com/dmitriyinin/"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                type: "spring",
                stiffness: 350,
                damping: 25,
                mass: 0.8,
                opacity: { type: "tween", ease: "easeInOut", duration: 0.8, delay: 0.3 },
                y: { type: "tween", ease: "easeInOut", duration: 0.8, delay: 0.3 }
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center p-[6px] pr-3.5 rounded-full bg-white/10 hover:bg-white/15 active:bg-white/20 backdrop-blur-md transition-colors duration-200 cursor-pointer select-none shadow-[0_4px_16px_rgba(0,0,0,0.4)] h-[38px] gap-2.5 group flex-shrink-0"
            >
              <div className="w-[26px] h-[26px] rounded-full overflow-hidden flex-shrink-0 bg-white/10 relative">
                <img 
                  src="https://i.ibb.co/pv7z1gJS/image.png" 
                  alt="Dmitry Inin" 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-sans font-medium text-[12px] leading-[18px] tracking-normal text-white/80 group-hover:text-white transition-colors duration-200">
                @dmitriyinin
              </span>
            </motion.a>

            {/* Dynamic Scrolling Ticker (Desktop only) */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ 
                type: "spring",
                stiffness: 350,
                damping: 25,
                mass: 0.8,
                opacity: { type: "tween", ease: "easeInOut", duration: 0.8, delay: 0.4 },
                x: { type: "tween", ease: "easeInOut", duration: 0.8, delay: 0.4 }
              }}
              className="hidden sm:block flex-shrink-0"
            >
              <Ticker rotationY={rotationY} />
            </motion.div>
          </div>

          {/* Right Part: Desktop Menu Links OR Mobile Burger Button */}
          <div className="flex items-center h-[38px] pointer-events-auto">
            {/* Desktop Links (hidden on mobile) */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="hidden sm:flex items-center gap-5 md:gap-7"
            >
              <a 
                href="#about" 
                onClick={(e) => e.preventDefault()}
                className="font-sans text-[12px] md:text-[13px] text-white/30 underline hover:text-white transition-colors duration-200 cursor-pointer tracking-wide"
              >
                About
              </a>
              <a 
                href="#portfolio" 
                onClick={(e) => e.preventDefault()}
                className="font-sans text-[12px] md:text-[13px] text-white/30 underline hover:text-white transition-colors duration-200 cursor-pointer tracking-wide"
              >
                Portfolio
              </a>
              <a 
                href="#contact" 
                onClick={(e) => e.preventDefault()}
                className="font-sans text-[12px] md:text-[13px] text-white/30 underline hover:text-white transition-colors duration-200 cursor-pointer tracking-wide"
              >
                Contact
              </a>
            </motion.div>

            {/* Mobile Burger Button (hidden on desktop) */}
            <div className="sm:hidden flex items-center">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="flex items-center justify-center w-[38px] h-[38px] rounded-full bg-white/10 hover:bg-white/15 active:bg-white/20 backdrop-blur-md text-white/80 hover:text-white transition-colors duration-200 shadow-[0_4px_16px_rgba(0,0,0,0.4)] cursor-pointer select-none"
                aria-label="Toggle menu"
              >
                <div className="w-4 h-[10px] relative flex flex-col justify-between">
                  <motion.span
                    animate={isMobileMenuOpen ? { rotate: 45, y: 4.25 } : { rotate: 0, y: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="absolute top-0 left-0 w-full h-[1.5px] bg-current rounded-full"
                  />
                  <motion.span
                    animate={isMobileMenuOpen ? { opacity: 0, scale: 0.5 } : { opacity: 1, scale: 1 }}
                    transition={{ duration: 0.12 }}
                    className="absolute top-[4.25px] left-0 w-full h-[1.5px] bg-current rounded-full"
                  />
                  <motion.span
                    animate={isMobileMenuOpen ? { rotate: -45, y: -4.25 } : { rotate: 0, y: 0 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className="absolute bottom-0 left-0 w-full h-[1.5px] bg-current rounded-full"
                  />
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Ticker (hidden on desktop): stretched across the screen, positioned below the top row of buttons */}
        <div className="block sm:hidden w-full pointer-events-auto h-[18px]">
          <Ticker rotationY={rotationY} widthClass="w-full" />
        </div>
      </div>

      {/* Mobile Menu Fullscreen Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="fixed inset-0 bg-black/95 z-40 sm:hidden flex flex-col justify-center items-end px-12 select-none"
          >
            <motion.div 
              initial="hidden"
              animate="visible"
              exit="hidden"
              variants={{
                hidden: { transition: { staggerChildren: 0.05, staggerDirection: -1 } },
                visible: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } }
              }}
              className="flex flex-col gap-10 text-right items-end pr-4 pointer-events-auto w-full max-w-xs mr-2"
            >
              {[
                { label: "About", href: "#about" },
                { label: "Portfolio", href: "#portfolio" },
                { label: "Contact", href: "#contact" }
              ].map((item) => (
                <motion.div
                  key={item.label}
                  className="w-full text-right"
                  variants={{
                    hidden: { opacity: 0, x: 40, filter: "blur(4px)" },
                    visible: { 
                      opacity: 1, 
                      x: 0, 
                      filter: "blur(0px)", 
                      transition: { type: "spring", stiffness: 120, damping: 20 } 
                    }
                  }}
                >
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      setIsMobileMenuOpen(false);
                    }}
                    className="inline-block text-[20px] font-sans font-light tracking-wide text-white underline decoration-white decoration-[0.5px] hover:decoration-white underline-offset-[5px] transition-all duration-200"
                  >
                    {item.label}
                  </a>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ 
          opacity: 1,
          scale: 1,
          y: showNext ? "-1.5rem" : (isSubmitted ? "5rem" : "5rem") 
        }}
        transition={{
          type: "spring",
          stiffness: 350,
          damping: 25,
          mass: 0.8
        }}
        className="absolute top-[calc(7.5%_+_70px)] lg:top-[7.5%] mt-[20px] lg:mt-[30px] left-0 right-0 z-20 flex flex-col items-center justify-center text-center px-4 select-none pointer-events-none"
      >
        <motion.h1 
          animate={{ 
            scale: isSubmitted
              ? 1.0
              : step === 1 
                ? (rawAmount.length >= 4 ? Math.max(0.55, 1.0 - (rawAmount.length - 3) * 0.08) : 1.0)
                : (rawEmail.length >= 4 ? Math.max(0.55, 1.0 - (rawEmail.length - 3) * 0.08) : 1.0),
            y: 0,
            opacity: isSubmitted 
              ? 1.0 
              : (step === 1 
                  ? (rawAmount.length > 0 ? 0.45 : 1.0) 
                  : (rawEmail.length > 0 ? 0.45 : 1.0)),
            filter: isSubmitted
              ? "blur(0px)"
              : step === 1
                ? `blur(${Math.min(12, rawAmount.length * 1.5)}px)`
                : `blur(${Math.min(12, rawEmail.length * 1.5)}px)`
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 25,
            mass: 0.8
          }}
          style={{ transformOrigin: "bottom center" }}
          className={
            isSubmitted 
              ? "text-white w-full max-w-4xl flex items-center justify-center font-normal px-4 md:px-0" 
              : "text-[2.5rem] tracking-[-0.01em] text-white leading-[1.05] font-sans font-normal flex flex-col items-center"
          }
        >
          {isSubmitted ? (
            <div className="flex flex-col items-center justify-center text-center select-none pointer-events-auto w-full max-w-xl mx-auto px-6">
              {/* Submission Icon Container */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.8, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 25,
                  mass: 0.8,
                  delay: 0.05
                }}
                className="text-white mb-6"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="w-[48px] h-[48px] bi bi-check-circle-fill" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z"/>
                </svg>
              </motion.div>

              {/* Headline Container with Kinetic Reveal */}
              <div className="flex flex-col items-center leading-[1.05] text-center mb-6 text-[2.5rem] tracking-[-0.01em]">
                <KineticTextReveal 
                  text="Submission" 
                  splitBy="characters"
                  direction="up"
                  distance={15}
                  stagger={0.05}
                  delay={0.15}
                  blur={true}
                  segmentClassName="text-white font-sans font-light tracking-[-0.015em] pb-1 inline-block"
                />
                <KineticTextReveal 
                  text="accepted." 
                  splitBy="characters"
                  direction="up"
                  distance={15}
                  stagger={0.05}
                  delay={0.3}
                  blur={true}
                  className="mt-[-0.06em]"
                  segmentClassName="font-serif italic font-[280] text-neutral-100 inline-block"
                />
              </div>
              
              {/* Subhead Info Text */}
              <motion.span 
                initial={{ opacity: 0, scale: 0.96, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 25,
                  mass: 0.8,
                  delay: 0.45
                }}
                className="text-white/80 text-[1.1rem] md:text-[1.3rem] lg:text-[1.4rem] font-sans font-light tracking-normal leading-[1.2] mb-12 max-w-[24rem]"
              >
                We’ll be in touch shortly.
              </motion.span>

              {/* Metadata list */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.96, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 25,
                  mass: 0.8,
                  delay: 0.6
                }}
                className="flex flex-col gap-2 text-center select-none items-center justify-center text-[13px] md:text-[14px]"
              >
                {/* Budget block */}
                <div className="flex flex-row items-center gap-1.5 leading-none">
                  <span className="font-sans text-white/35 lowercase font-light">
                    budget
                  </span>
                  <span className="font-sans text-white font-light tracking-tight">
                    $ {formattedAmount}
                  </span>
                </div>
                
                {/* Email block */}
                <div className="flex flex-row items-center gap-1.5 leading-none mt-1">
                  <span className="font-sans text-white/35 lowercase font-light">
                    email
                  </span>
                  <span className="font-sans text-white font-light break-all max-w-[280px] md:max-w-md">
                    {rawEmail}
                  </span>
                </div>
              </motion.div>
            </div>
          ) : (
            <>
              <KineticTextReveal 
                text="More High-Intent Leads." 
                splitBy="words"
                direction="up"
                distance={15}
                stagger={0.08}
                delay={0.1}
                blur={true}
                segmentClassName="font-sans font-[300] text-white pb-1"
              />
              <KineticTextReveal 
                text="Less Friction." 
                splitBy="words"
                direction="up"
                distance={15}
                stagger={0.08}
                delay={0.4}
                blur={true}
                className="mt-[-0.06em]"
                segmentClassName="font-serif italic font-[280] text-neutral-100 pb-1"
              />
            </>
          )}
        </motion.h1>

        {/* Currency or Email Input Component */}
        {!isSubmitted && (
          <div 
            onClick={focusInput} 
            className="mt-[2.5rem] pointer-events-auto relative cursor-text group select-none w-full max-w-[33.75rem] h-[6rem] flex items-center justify-center text-center px-4"
          >
          {/* Invisible Native Input underlying */}
          {step === 1 ? (
            <input
              ref={inputRef}
              key="input-budget"
              type="text"
              inputMode="decimal"
              value={rawAmount}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={(e) => {
                setIsFocused(true);
                e.currentTarget.select();
              }}
              onBlur={() => {
                setIsFocused(false);
                if (rawAmount === "" || rawAmount === "0" || rawAmount === "0.0") {
                  setRawAmount("");
                }
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-text z-20"
              aria-label="Sum Input"
            />
          ) : (
            <input
              ref={inputRef}
              key="input-email"
              type="email"
              value={rawEmail}
              onChange={(e) => setRawEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                setIsFocused(true);
              }}
              onBlur={() => {
                setIsFocused(false);
              }}
              className="absolute inset-0 w-full h-full opacity-0 cursor-text z-20"
              aria-label="Email Input"
            />
          )}
          
          <AnimatePresence mode="wait">
            {step === 1 ? (
              <motion.div 
                key="budget-step"
                initial={{ scale: 0.92, opacity: 0, y: 15 }}
                animate={{ 
                  scale: scaleFactor, 
                  opacity: 1, 
                  y: 0 
                }}
                exit={{ scale: 0.92, opacity: 0, y: -15 }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 25,
                  mass: 0.8
                }}
                className="flex items-center justify-center select-none"
                style={{ 
                  transformOrigin: "center center"
                }}
              >
                {/* Dollar Icon from SVG provided by the user */}
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 24 24" 
                  fill="currentColor" 
                  className={`mr-3 w-[4.5rem] h-[4.5rem] select-none transition-colors duration-150 ${
                    rawAmount !== "" ? "text-white" : "text-white/20"
                  }`}
                >
                  <path d="M10.464 8.746c.227-.18.497-.311.786-.394v2.795a2.252 2.252 0 0 1-.786-.393c-.394-.313-.546-.681-.546-1.004 0-.323.152-.691.546-1.004ZM12.75 15.662v-2.824c.347.085.664.228.921.421.427.32.579.686.579.991 0 .305-.152.671-.579.991a2.534 2.534 0 0 1-.921.42Z" />
                  <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v.816a3.836 3.836 0 0 0-1.72.756c-.712.566-1.112 1.35-1.112 2.178 0 .829.4 1.612 1.113 2.178.502.4 1.102.647 1.719.756v2.978a2.536 2.536 0 0 1-.921-.421l-.879-.66a.75.75 0 0 0-.9 1.2l.879.66c.533.4 1.169.645 1.821.75V18a.75.75 0 0 0 1.5 0v-.81a4.124 4.124 0 0 0 1.821-.749c.745-.559 1.179-1.344 1.179-2.191 0-.847-.434-1.632-1.179-2.191a4.122 4.122 0 0 0-1.821-.75V8.354c.29.082.559.213.786.393l.415.33a.75.75 0 0 0 .933-1.175l-.415-.33a3.836 3.836 0 0 0-1.719-.755V6Z" clipRule="evenodd" />
                </svg>

                {/* Formatted amount numbers & dynamic sharp-blinking cursor line. Tighter letter spacing used! */}
                <span 
                  className={`font-sans font-[300] select-none tabular-nums text-[5rem] leading-none relative flex items-center tracking-[-0.015em] transition-colors duration-150 ${
                    rawAmount !== "" ? "text-white" : "text-white/20"
                  }`}
                >
                  {rawAmount !== "" ? formattedAmount : "your budget"}
                  <span 
                    className={`w-[2px] bg-white inline-block ml-1 h-[0.85em] transition-opacity duration-150 ${
                      isFocused ? "animate-cursor-blink opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                  />
                </span>
              </motion.div>
            ) : (
              <motion.div 
                key="email-step"
                initial={{ scale: 0.92, opacity: 0, y: 15 }}
                animate={{ 
                  scale: scaleFactor, 
                  opacity: 1, 
                  y: 0 
                }}
                exit={{ scale: 0.92, opacity: 0, y: -15 }}
                transition={{
                  type: "spring",
                  stiffness: 350,
                  damping: 25,
                  mass: 0.8
                }}
                className="flex items-center justify-center select-none"
                style={{ 
                  transformOrigin: "center center"
                }}
              >
                {/* Envelope Icon from SVG provided by the user */}
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  viewBox="0 0 24 24" 
                  fill="currentColor" 
                  className={`mr-3 w-[4.5rem] h-[4.5rem] select-none transition-colors duration-150 ${
                    rawEmail !== "" ? "text-white" : "text-white/20"
                  }`}
                >
                  <path d="M1.5 8.67v8.58a3 3 0 0 0 3 3h15a3 3 0 0 0 3-3V8.67l-8.928 5.493a3 3 0 0 1-3.144 0L1.5 8.67Z" />
                  <path d="M22.5 6.908V6.75a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3v.158l9.714 5.978a1.5 1.5 0 0 0 1.572 0L22.5 6.908Z" />
                </svg>

                {/* Email text & dynamic sharp-blinking cursor line. */}
                <span 
                  className={`font-sans font-[300] select-none text-[5rem] leading-none relative flex items-center tracking-[-0.015em] transition-colors duration-150 ${
                    rawEmail !== "" ? "text-white" : "text-white/20"
                  }`}
                >
                  {rawEmail !== "" ? rawEmail : "your email"}
                  <span 
                    className={`w-[2px] bg-white inline-block ml-1 h-[0.85em] transition-opacity duration-150 ${
                      isFocused ? "animate-cursor-blink opacity-100" : "opacity-0 pointer-events-none"
                    }`}
                  />
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        )}

        {/* Animated Next Button in the matching minimalist style */}
        <AnimatePresence>
          {showNext && (
            <motion.button
              id="btn-next"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{
                type: "spring",
                stiffness: 350, // snappy & responsive
                damping: 25,
                mass: 0.8
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="mt-[1.5rem] pointer-events-auto flex items-center justify-center h-[50px] md:h-[60px] px-[2.1875rem] rounded-full bg-white/10 hover:bg-white/15 text-white font-sans font-normal text-[clamp(13px,0.93rem,15px)] transition-colors duration-200 cursor-pointer select-none shadow-[0_8px_32px_rgba(255,255,255,0.02)] backdrop-blur-md"
              onClick={() => {
                if (step === 1) {
                  setStep(2);
                  // Reduced velocity for a smoother and more natural spin
                  velocityRef.current = 4.5 * scrollDirectionRef.current;
                } else {
                  setIsSubmitted(true);
                  // Reduced velocity for a softer and elegant landing
                  velocityRef.current = 7.5 * scrollDirectionRef.current;
                }
              }}
            >
              {step === 1 ? "Okay, next" : "Submit"}
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Dynamic Progressive Blurs Over the left and right bounds of the horizontal 3D scene */}
      <ProgressiveBlur position="left" backgroundColor={BACK_COLOR} />
      <ProgressiveBlur position="right" backgroundColor={BACK_COLOR} />

      <motion.div 
        className="scene" 
        id="carousel-scene" 
        initial={{ opacity: 0, scale: 0.9, y: "16rem" }}
        animate={{ 
          opacity: isSubmitted ? 0 : 1,
          scale: isSubmitted ? 0.80 : 1,
          y: isSubmitted ? "15rem" : "12rem"
        }}
        transition={{ 
          duration: 1.2, 
          ease: [0.16, 1, 0.3, 1] 
        }}
        style={{
          pointerEvents: isSubmitted ? "none" : "auto"
        }}
      >
        <div 
          className="a3d cursor-grab active:cursor-grabbing select-none"
          style={{ 
            "--n": N,
            "--z-trans": zTrans,
            "--vel": deformationVelRef.current,
            "--abs-vel": Math.abs(deformationVelRef.current),
            transform: `rotateY(${rotationY}deg)`
          } as React.CSSProperties}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          id="carousel-rotator"
        >
          {DATA.map((imgUrl, idx) => {
            const cardAngle = idx * BASE_ANGLE;
            let angleDiff = (cardAngle + rotationY) % 360;
            if (angleDiff > 180) angleDiff -= 360;
            if (angleDiff < -180) angleDiff += 360;

            const absDiff = Math.abs(angleDiff);
            
            // Cards rotated behind the cylinder are mathematically hidden (beyond 90 deg)
            const isOutOfView = absDiff > 90;

            return (
              <img
                key={idx}
                className="card"
                src={imgUrl}
                alt="pinterest image"
                referrerPolicy="no-referrer"
                style={{
                  "--i": idx,
                  opacity: isOutOfView ? 0 : 1, // Full clean opacity - no card opacity fading inside the viewport
                  filter: "none",
                  pointerEvents: isOutOfView ? "none" : "auto"
                } as React.CSSProperties}
                onClick={(e) => {
                  e.stopPropagation();
                  handleCardClick(idx);
                }}
                id={`card-${idx}`}
              />
            );
          })}
        </div>
      </motion.div>

      {/* Modern Cookie Consent Banner */}
      <AnimatePresence>
        {showCookies && (
          <motion.div
            initial={{ opacity: 0, y: 55, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 35, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 350, damping: 28, mass: 0.8 }}
            className="fixed bottom-6 left-4 right-4 md:left-1/2 md:-translate-x-1/2 z-50 flex flex-col md:flex-row items-center justify-between p-2 gap-3 md:gap-8 rounded-xl md:rounded-full bg-white/10 backdrop-blur-md shadow-[0_12px_45px_rgba(0,0,0,0.85)] w-[calc(100%-2rem)] max-w-4xl md:h-[45px]"
          >
            <div className="flex items-center gap-2.5 w-full md:w-auto">
              {/* Cookie Circle Icon Container */}
              <div className="w-[29px] h-[29px] rounded-full overflow-hidden flex-shrink-0 bg-white/10 flex items-center justify-center relative">
                <svg 
                  className="w-[15px] h-[15px] text-white" 
                  xmlns="http://www.w3.org/2000/svg" 
                  fill="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path d="M15.5 2A1.5 1.5 0 1 0 15.5 5 1.5 1.5 0 1 0 15.5 2z"/>
                  <path d="M21 5A1 1 0 1 0 21 7 1 1 0 1 0 21 5z"/>
                  <path d="m21.6,11.04c-.25-.19-.56-.25-.85-.17-.29.07-.52.11-.74.11-1.65,0-3-1.35-3-2.95,0-.03.02-.13.02-.17.01-.32-.13-.62-.37-.82-.25-.2-.58-.27-.88-.19-.29.08-.53.11-.76.11-1.65,0-3-1.35-3-3.01,0-.22.03-.45.1-.72.08-.31,0-.65-.21-.89-.21-.25-.53-.37-.85-.34C5.88,2.5,2,6.79,2,11.98c0,5.53,4.49,10.02,10,10.02s10-4.5,10-10.02v-.16c-.01-.31-.16-.59-.4-.78Zm-12.6-3.04c.55,0,1,.45,1,1s-.45,1-1,1-1-.45-1-1,.45-1,1-1Zm-1.5,6c-.83,0-1.5-.67-1.5-1.5s.67-1.5,1.5-1.5,1.5.67,1.5,1.5-.67,1.5-1.5,1.5Zm3,4c-.83,0-1.5-.67-1.5-1.5s.67-1.5,1.5-1.5,1.5.67,1.5,1.5-.67,1.5-1.5,1.5Zm2-5c-.83,0-1.5-.67-1.5-1.5s.67-1.5,1.5-1.5,1.5.67,1.5,1.5-.67,1.5-1.5,1.5Zm2.5,3c-.55,0-1-.45-1-1s.45-1,1-1,1,.45,1,1-.45,1-1,1Z"/>
                </svg>
              </div>
              <p className="font-sans font-light text-[12px] md:text-[13px] leading-relaxed text-white/80 tracking-normal">
                We use cookies to understand how you use our site. Accept to help us improve.{" "}
                <a 
                  href="/privacy" 
                  onClick={(e) => {
                    e.preventDefault();
                  }}
                  className="text-white/30 underline hover:text-white transition-colors"
                >
                  Privacy Policy
                </a>
              </p>
            </div>
            
            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 350, damping: 25, mass: 0.8 }}
                onClick={() => {
                  localStorage.setItem("cookie_consent", "declined");
                  setShowCookies(false);
                }}
                className="flex-1 md:flex-none flex items-center justify-center px-4 py-1 h-[29px] min-w-[76px] rounded-full bg-white/5 hover:bg-white/10 active:bg-white/15 text-white/80 hover:text-white transition-colors duration-200 text-[12px] font-sans font-medium cursor-pointer"
              >
                Decline
              </motion.button>
              <motion.button 
                id="cookie-accept-button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: "spring", stiffness: 350, damping: 25, mass: 0.8 }}
                onClick={() => {
                  localStorage.setItem("cookie_consent", "accepted");
                  setShowCookies(false);
                }}
                className="flex-1 md:flex-none flex items-center justify-center px-4 py-1 h-[29px] min-w-[76px] rounded-full bg-white hover:bg-white/90 text-black transition-colors duration-200 text-[12px] font-sans font-medium cursor-pointer"
              >
                Accept
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
        </>
      )}
    </div>
  );
}
