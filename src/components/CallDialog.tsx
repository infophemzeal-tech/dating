import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Video, PhoneOff, Mic, MicOff, VideoOff, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

type CallType = "audio" | "video";

interface CallDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  callType: CallType;
  contactName: string;
  contactPhoto: string;
}

const CallDialog = ({ open, onOpenChange, callType, contactName, contactPhoto }: CallDialogProps) => {
  const [callState, setCallState] = useState<"ringing" | "connected" | "ended">("ringing");
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    if (!open) {
      setCallState("ringing");
      setDuration(0);
      setIsMuted(false);
      setIsVideoOff(false);
      return;
    }
    // Simulate connecting after 3s
    const timer = setTimeout(() => setCallState("connected"), 3000);
    return () => clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (callState !== "connected") return;
    const interval = setInterval(() => setDuration((d) => d + 1), 1000);
    return () => clearInterval(interval);
  }, [callState]);

  const formatDuration = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const endCall = () => {
    setCallState("ended");
    setTimeout(() => onOpenChange(false), 1000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm p-0 border-0 bg-gradient-to-b from-foreground/95 to-foreground overflow-hidden [&>button]:text-background/70">
        <div className="flex flex-col items-center justify-between min-h-[70vh] py-12 px-6 text-background">
          {/* Contact info */}
          <div className="flex flex-col items-center gap-4">
            <motion.div
              animate={callState === "ringing" ? { scale: [1, 1.05, 1] } : {}}
              transition={{ repeat: Infinity, duration: 2 }}
              className="relative"
            >
              <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-background/20 shadow-elevated">
                <img src={contactPhoto} alt={contactName} className="w-full h-full object-cover" />
              </div>
              {callState === "ringing" && (
                <motion.div
                  className="absolute inset-0 rounded-full border-2 border-background/30"
                  animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                />
              )}
            </motion.div>
            <div className="text-center">
              <h2 className="font-serif text-2xl font-semibold">{contactName}</h2>
              <p className="text-background/60 text-sm mt-1">
                {callState === "ringing" && (callType === "video" ? "Video calling..." : "Calling...")}
                {callState === "connected" && formatDuration(duration)}
                {callState === "ended" && "Call ended"}
              </p>
            </div>
          </div>

          {/* Video preview placeholder */}
          {callType === "video" && callState === "connected" && !isVideoOff && (
            <div className="w-full flex-1 my-6 rounded-2xl bg-background/10 flex items-center justify-center">
              <Video className="w-12 h-12 text-background/30" />
            </div>
          )}

          {/* Controls */}
          <AnimatePresence>
            {callState !== "ended" && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 20, opacity: 0 }}
                className="flex items-center gap-4"
              >
                <Button
                  variant="ghost"
                  size="icon-lg"
                  className={`rounded-full ${isMuted ? "bg-background/30 text-background" : "bg-background/10 text-background/80 hover:bg-background/20"}`}
                  onClick={() => setIsMuted(!isMuted)}
                >
                  {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                </Button>

                {callType === "video" && (
                  <Button
                    variant="ghost"
                    size="icon-lg"
                    className={`rounded-full ${isVideoOff ? "bg-background/30 text-background" : "bg-background/10 text-background/80 hover:bg-background/20"}`}
                    onClick={() => setIsVideoOff(!isVideoOff)}
                  >
                    {isVideoOff ? <VideoOff className="w-6 h-6" /> : <Video className="w-6 h-6" />}
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="icon-lg"
                  className="rounded-full bg-background/10 text-background/80 hover:bg-background/20"
                >
                  <Volume2 className="w-6 h-6" />
                </Button>

                <Button
                  size="icon-lg"
                  className="rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-elevated"
                  onClick={endCall}
                >
                  <PhoneOff className="w-6 h-6" />
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CallDialog;
