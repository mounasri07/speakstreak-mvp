import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import StreakTracker from "@/components/StreakTracker";
import TopicGenerator from "@/components/TopicGenerator";
import Timer from "@/components/Timer";
import AudioRecorder from "@/components/AudioRecorder";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Sparkles, LogOut, History } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { getRecordingCount } from "@/lib/recordingsDB";

const Index = () => {
  const navigate = useNavigate();
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [userEmail, setUserEmail] = useState<string>("");
  const [currentTopic, setCurrentTopic] = useState("");
  const [showMotivation, setShowMotivation] = useState(false);
  const [recordingCount, setRecordingCount] = useState(0);

  const motivationalMessages = [
    "🎉 Amazing work! You're improving every day!",
    "⭐ Another streak completed! Keep it up!",
    "🚀 You're on fire! Great practice session!",
    "💪 Excellent progress! Your confidence is growing!",
    "🌟 Fantastic! You're building great speaking habits!",
    "🎯 Well done! Every practice makes you better!",
  ];

  useEffect(() => {
    // Check if user is logged in
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUserEmail(session.user.email || "");
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setUserEmail(session.user.email || "");
      }
    });

    // Load recording count
    loadRecordingCount();

    return () => subscription.unsubscribe();
  }, [navigate]);

  const loadRecordingCount = async () => {
    const count = await getRecordingCount();
    setRecordingCount(count);
  };

  const handleTimerStart = () => {
    setIsTimerActive(true);
    setShowMotivation(false);
  };

  const handleTimerComplete = () => {
    setIsTimerActive(false);
  };

  const handleRecordingComplete = () => {
    const randomMessage = motivationalMessages[
      Math.floor(Math.random() * motivationalMessages.length)
    ];
    
    setShowMotivation(true);
    loadRecordingCount();
    
    toast({
      title: randomMessage,
      description: "Your recording has been saved. Keep practicing!",
    });

    setTimeout(() => setShowMotivation(false), 5000);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Signed out",
      description: "Come back soon to continue your streak!",
    });
  };

  return (
    <div className="min-h-screen py-8 px-4 md:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
       <header className="flex flex-col items-center md:flex-row md:justify-between md:items-center py-4 px-2 relative">
  <div className="inline-flex items-center justify-center gap-2 mb-2 md:mb-0">
    <Sparkles className="h-8 w-8 text-accent" />
    <h1 className="text-4xl md:text-5xl font-bold text-foreground">SpeakStreak</h1>
  </div>
  <div className="flex items-center gap-3 mt-3 md:mt-0">
    <span className="text-sm text-muted-foreground">{userEmail}</span>
    <Button 
      variant="outline" 
      size="sm" 
      onClick={() => navigate("/recordings")}
      className="gap-2"
    >
      <History className="h-4 w-4" />
      My Recordings ({recordingCount})
    </Button>
    <Button 
      variant="outline" 
      size="sm" 
      onClick={handleLogout}
      className="gap-2"
    >
      <LogOut className="h-4 w-4" />
      Logout
    </Button>
  </div>
</header>

        {/* Streak Display */}
        <div className="max-w-md mx-auto">
          <StreakTracker />
        </div>

        {/* Motivational Message */}
        {showMotivation && (
          <Card className="p-6 text-center gradient-warm border-2 border-accent shadow-accent-glow animate-pop-in">
            <p className="text-lg font-semibold text-white">
              {motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)]}
            </p>
          </Card>
        )}

        {/* Main Practice Area */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            <TopicGenerator onTopicChange={setCurrentTopic} />
            <Timer 
              isActive={isTimerActive} 
              onComplete={handleTimerComplete}
            />
          </div>

          {/* Right Column */}
          <div className="flex items-start">
            <AudioRecorder 
              currentTopic={currentTopic}
              isTimerActive={isTimerActive}
              onTimerStart={handleTimerStart}
              onTimerComplete={handleTimerComplete}
              onRecordingComplete={handleRecordingComplete}
            />
          </div>
        </div>

        {/* Tips Section */}
        <div className="gradient-card rounded-xl p-6 shadow-soft border-2 border-border">
          <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
            <span className="text-2xl">💡</span>
            <span>Tips for Success</span>
          </h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <span className="text-accent font-bold text-lg mt-0.5">•</span>
              <span>Speak continuously for the full minute — don't worry about perfection</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-accent font-bold text-lg mt-0.5">•</span>
              <span>Focus on expressing your thoughts clearly and organizing your ideas</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-accent font-bold text-lg mt-0.5">•</span>
              <span>Listen to your recording to identify areas for improvement</span>
            </li>
            <li className="flex items-start gap-3">
              <span className="text-accent font-bold text-lg mt-0.5">•</span>
              <span>Practice daily to maintain your streak and build confidence</span>
            </li>
          </ul>
        </div>

        {/* Footer */}
        <footer className="text-center text-sm text-muted-foreground pt-8 pb-4">
          <p className="font-medium">Practice makes progress. Keep speaking, keep growing! 🎯</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
