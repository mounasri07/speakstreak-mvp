import { useEffect, useState } from "react";
import { Flame } from "lucide-react";

const StreakTracker = () => {
  const [streak, setStreak] = useState(0);
  const [lastPracticeDate, setLastPracticeDate] = useState<string | null>(null);

  useEffect(() => {
    const savedStreak = localStorage.getItem("speakStreak");
    const savedDate = localStorage.getItem("lastPracticeDate");
    
    if (savedStreak && savedDate) {
      const today = new Date().toDateString();
      const lastDate = new Date(savedDate).toDateString();
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      
      if (lastDate === yesterday) {
        setStreak(parseInt(savedStreak));
        setLastPracticeDate(savedDate);
      } else if (lastDate === today) {
        setStreak(parseInt(savedStreak));
        setLastPracticeDate(savedDate);
      } else {
        // Streak broken
        localStorage.setItem("speakStreak", "0");
        setStreak(0);
      }
    }
  }, []);

  const updateStreak = () => {
    const today = new Date().toDateString();
    
    if (lastPracticeDate !== today) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setLastPracticeDate(today);
      localStorage.setItem("speakStreak", newStreak.toString());
      localStorage.setItem("lastPracticeDate", today);
    }
  };

  // Expose updateStreak to parent components
  useEffect(() => {
    (window as any).updateStreak = updateStreak;
  }, [streak, lastPracticeDate]);

  return (
    <div className="gradient-card rounded-xl p-6 shadow-soft transition-smooth hover:shadow-medium border-2 border-border">
      <div className="flex items-center justify-center gap-4">
        <div className="relative">
          <Flame 
            className={`h-14 w-14 ${
              streak > 0 ? 'text-accent animate-bounce-subtle' : 'text-muted-foreground'
            } transition-smooth`}
            fill={streak > 0 ? "currentColor" : "none"}
          />
          {streak > 0 && (
            <div className="absolute -top-1 -right-1 h-7 w-7 rounded-full gradient-warm text-white flex items-center justify-center text-xs font-bold shadow-accent-glow">
              {streak}
            </div>
          )}
        </div>
        <div className="text-center">
          <h2 className="text-4xl font-bold text-foreground">{streak}</h2>
          <p className="text-sm font-medium text-muted-foreground">
            {streak === 0 ? "Start your streak!" : streak === 1 ? "Day streak" : "Days streak"}
          </p>
        </div>
      </div>
      {streak > 0 && (
        <p className="mt-4 text-center text-xs text-muted-foreground font-medium border-t border-border pt-3">
          Keep it up! Practice daily to maintain your streak 🔥
        </p>
      )}
    </div>
  );
};

export default StreakTracker;
