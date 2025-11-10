import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Play, Pause, Trash2, Calendar, FileAudio } from "lucide-react";
import { getAllRecordings, deleteRecording, Recording } from "@/lib/recordingsDB";
import { toast } from "@/hooks/use-toast";

const MyRecordings = () => {
  const navigate = useNavigate();
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [audioElements, setAudioElements] = useState<Map<number, HTMLAudioElement>>(new Map());

  useEffect(() => {
    // Check authentication
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      }
    });

    loadRecordings();
  }, [navigate]);

  const loadRecordings = async () => {
    try {
      const allRecordings = await getAllRecordings();
      setRecordings(allRecordings.sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      ));
    } catch (error) {
      console.error("Error loading recordings:", error);
      toast({
        title: "Error",
        description: "Failed to load recordings.",
        variant: "destructive",
      });
    }
  };

  const togglePlayback = (recording: Recording) => {
    if (!recording.id) return;

    const audioMap = new Map(audioElements);
    let audio = audioMap.get(recording.id);

    if (!audio) {
      const url = URL.createObjectURL(recording.audioBlob);
      audio = new Audio(url);
      audio.onended = () => setPlayingId(null);
      audioMap.set(recording.id, audio);
      setAudioElements(audioMap);
    }

    if (playingId === recording.id) {
      audio.pause();
      setPlayingId(null);
    } else {
      // Pause any currently playing audio
      audioElements.forEach((elem, id) => {
        if (id !== recording.id) {
          elem.pause();
        }
      });
      audio.play();
      setPlayingId(recording.id);
    }
  };

  const handleDelete = async (id: number | undefined) => {
    if (!id) return;

    try {
      // Stop and cleanup audio if playing
      const audio = audioElements.get(id);
      if (audio) {
        audio.pause();
        URL.revokeObjectURL(audio.src);
      }

      await deleteRecording(id);
      setRecordings(recordings.filter((r) => r.id !== id));
      
      const newAudioMap = new Map(audioElements);
      newAudioMap.delete(id);
      setAudioElements(newAudioMap);
      
      if (playingId === id) {
        setPlayingId(null);
      }

      toast({
        title: "Deleted",
        description: "Recording removed successfully.",
      });
    } catch (error) {
      console.error("Error deleting recording:", error);
      toast({
        title: "Error",
        description: "Failed to delete recording.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen py-8 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-foreground">My Recordings</h1>
            <p className="text-muted-foreground">
              Review your past JAM sessions and track your progress
            </p>
          </div>
        </div>

        {/* Recordings List */}
        {recordings.length === 0 ? (
          <Card className="p-12 text-center">
            <FileAudio className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold text-foreground mb-2">
              No recordings yet
            </h3>
            <p className="text-muted-foreground mb-6">
              Start your first JAM session to see your recordings here
            </p>
            <Button onClick={() => navigate("/")}>
              Start Practicing
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {recordings.map((recording) => (
              <Card
                key={recording.id}
                className="p-6 hover:shadow-medium transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <h3 className="font-semibold text-foreground text-lg">
                      {recording.topic}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {formatDate(recording.date)}
                      </span>
                      <span>{recording.duration}s</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => togglePlayback(recording)}
                    >
                      {playingId === recording.id ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleDelete(recording.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Stats */}
        {recordings.length > 0 && (
          <Card className="p-6">
            <h3 className="font-semibold text-foreground mb-4">Your Progress</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-3xl font-bold text-primary">
                  {recordings.length}
                </div>
                <div className="text-sm text-muted-foreground">Total Sessions</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-accent">
                  {Math.round(recordings.reduce((sum, r) => sum + r.duration, 0) / 60)}
                </div>
                <div className="text-sm text-muted-foreground">Minutes Practiced</div>
              </div>
              <div className="col-span-2 md:col-span-1">
                <div className="text-3xl font-bold text-success">
                  {new Set(recordings.map(r => r.topic)).size}
                </div>
                <div className="text-sm text-muted-foreground">Topics Covered</div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};

export default MyRecordings;
