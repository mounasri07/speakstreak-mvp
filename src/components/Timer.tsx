import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface TimerProps {
  isActive: boolean;
  onComplete: () => void;
}

const Timer = ({ isActive, onComplete }: TimerProps) => {
  const [seconds, setSeconds] = useState(60);

  useEffect(() => {
    if (!isActive) return;
    
    if (seconds === 0) {
      onComplete();
      return;
    }

    const timer = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [isActive, seconds, onComplete]);

  useEffect(() => {
    if (!isActive) {
      setSeconds(60);
    }
  }, [isActive]);

  const progress = ((60 - seconds) / 60) * 100;
  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="gradient-card rounded-xl p-8 shadow-soft flex items-center justify-center">
      <div className="relative">
        <svg className="transform -rotate-90 w-40 h-40">
          {/* Background circle */}
          <circle
            cx="80"
            cy="80"
            r="70"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-muted"
          />
          {/* Progress circle */}
          <circle
            cx="80"
            cy="80"
            r="70"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={`transition-all duration-1000 ${
              isActive ? 'text-accent' : 'text-primary'
            }`}
            strokeLinecap="round"
          />
        </svg>
        
        {/* Timer display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Clock className={`h-6 w-6 mb-2 ${isActive ? 'text-accent' : 'text-muted-foreground'}`} />
          <span className={`text-4xl font-bold ${isActive ? 'text-accent' : 'text-foreground'}`}>
            {seconds}
          </span>
          <span className="text-sm text-muted-foreground">seconds</span>
        </div>
      </div>
    </div>
  );
};

export default Timer;
