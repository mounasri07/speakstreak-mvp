import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Mic, Square, Play, Pause, Save } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { saveRecording } from "@/lib/recordingsDB";

interface AudioRecorderProps {
  currentTopic: string;
  isTimerActive: boolean;
  onTimerStart: () => void;
  onTimerComplete: () => void;
  onRecordingComplete: () => void;
}

const AudioRecorder = ({ 
  currentTopic, 
  isTimerActive, 
  onTimerStart, 
  onTimerComplete,
  onRecordingComplete 
}: AudioRecorderProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [audioURL, setAudioURL] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasRecorded, setHasRecorded] = useState(false);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [savedAudioBlob, setSavedAudioBlob] = useState<Blob | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const startTimeRef = useRef<number>(0);

  // Auto-stop recording when timer completes
  useEffect(() => {
    if (!isTimerActive && isRecording) {
      stopRecording();
    }
  }, [isTimerActive, isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      startTimeRef.current = Date.now();

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const duration = Math.round((Date.now() - startTimeRef.current) / 1000);
        setRecordingDuration(duration);
        
        const audioBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setSavedAudioBlob(audioBlob);
        const url = URL.createObjectURL(audioBlob);
        setAudioURL(url);
        setHasRecorded(true);
        
        stream.getTracks().forEach(track => track.stop());
        onTimerComplete();
      };

      mediaRecorder.start();
      setIsRecording(true);
      onTimerStart();
      
      toast({
        title: "Recording started!",
        description: "Speak for 60 seconds on the given topic.",
      });
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast({
        title: "Microphone access denied",
        description: "Please allow microphone access to record audio.",
        variant: "destructive",
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const saveCurrentRecording = async () => {
    if (!savedAudioBlob) return;

    try {
      await saveRecording({
        topic: currentTopic,
        date: new Date().toISOString(),
        audioBlob: savedAudioBlob,
        duration: recordingDuration,
      });

      // Update streak when recording is saved
      if ((window as any).updateStreak) {
        (window as any).updateStreak();
      }

      onRecordingComplete();
      
      toast({
        title: "🎉 Recording saved!",
        description: "Great job! Keep up the momentum!",
      });

      resetRecording();
    } catch (error) {
      console.error("Error saving recording:", error);
      toast({
        title: "Error",
        description: "Failed to save recording. Please try again.",
        variant: "destructive",
      });
    }
  };

  const togglePlayback = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(audioURL!);
      audioRef.current.onended = () => setIsPlaying(false);
    }

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const resetRecording = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setAudioURL(null);
    setIsPlaying(false);
    setHasRecorded(false);
    setSavedAudioBlob(null);
    setRecordingDuration(0);
  };

  return (
    <div className="gradient-card rounded-xl p-8 shadow-soft space-y-6 border-2 border-border">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-foreground mb-2">
          {!hasRecorded ? "Ready to Practice?" : "Your Recording"}
        </h3>
        <p className="text-sm text-muted-foreground">
          {!hasRecorded 
            ? "Start your 60-second JAM session" 
            : "Listen back and save your progress"}
        </p>
      </div>

      <div className="flex flex-col items-center gap-4">
        {!hasRecorded ? (
          <Button
            onClick={isRecording ? stopRecording : startRecording}
            variant={isRecording ? "recording" : "hero"}
            size="lg"
            className="w-full max-w-xs h-14 text-lg"
          >
            {isRecording ? (
              <>
                <Square className="mr-2 h-5 w-5" />
                Stop Recording
              </>
            ) : (
              <>
                <Mic className="mr-2 h-5 w-5" />
                Start Practice
              </>
            )}
          </Button>
        ) : (
          <div className="w-full space-y-4">
            <div className="flex gap-3 justify-center">
              <Button
                onClick={togglePlayback}
                variant="default"
                size="lg"
                className="flex-1 max-w-[200px] h-14 text-lg"
              >
                {isPlaying ? (
                  <>
                    <Pause className="mr-2 h-5 w-5" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-5 w-5" />
                    Play
                  </>
                )}
              </Button>
              <Button
                onClick={saveCurrentRecording}
                variant="hero"
                size="lg"
                className="flex-1 max-w-[200px] h-14 text-lg"
              >
                <Save className="mr-2 h-5 w-5" />
                Save
              </Button>
            </div>
            <Button
              onClick={resetRecording}
              variant="outline"
              className="w-full max-w-xs mx-auto block"
            >
              Discard & Practice Again
            </Button>
          </div>
        )}
      </div>

      {isRecording && (
        <div className="text-center animate-pop-in">
          <div className="inline-flex items-center gap-2 px-5 py-3 rounded-full gradient-warm text-white shadow-accent-glow">
            <div className="h-2.5 w-2.5 rounded-full bg-white animate-pulse-soft" />
            <span className="text-sm font-semibold">Recording in progress...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AudioRecorder;
