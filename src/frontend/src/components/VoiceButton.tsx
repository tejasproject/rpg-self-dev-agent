import { Mic, MicOff } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface VoiceButtonProps {
  isListening: boolean;
  isSupported: boolean;
  onClick: () => void;
}

export function VoiceButton({
  isListening,
  isSupported,
  onClick,
}: VoiceButtonProps) {
  return (
    <div className="relative flex items-center justify-center w-36 h-36">
      {/* Outer pulsing rings */}
      {isListening &&
        [0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="absolute inset-0 rounded-full border-2 border-primary/40"
            initial={{ scale: 1, opacity: 0.7 }}
            animate={{ scale: 1.8 + i * 0.35, opacity: 0 }}
            transition={{
              duration: 1.8,
              delay: i * 0.4,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeOut",
            }}
            aria-hidden="true"
          />
        ))}

      {/* Glow halo behind button when listening */}
      <AnimatePresence>
        {isListening && (
          <motion.span
            className="absolute inset-2 rounded-full bg-primary/20 blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>

      {/* Main button */}
      <motion.button
        type="button"
        onClick={onClick}
        disabled={!isSupported}
        whileTap={{ scale: 0.92 }}
        whileHover={isSupported ? { scale: 1.06 } : {}}
        animate={
          isListening
            ? { boxShadow: "0 0 32px 8px oklch(0.65 0.25 300 / 0.55)" }
            : { boxShadow: "0 0 0px 0px oklch(0.65 0.25 300 / 0)" }
        }
        transition={{ duration: 0.3 }}
        className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-colors duration-200 ${
          !isSupported
            ? "bg-muted text-muted-foreground cursor-not-allowed"
            : isListening
              ? "bg-destructive text-destructive-foreground"
              : "bg-primary text-primary-foreground"
        }`}
        data-ocid="voice.mic_button"
        aria-label={isListening ? "Stop listening" : "Start voice input"}
        aria-pressed={isListening}
      >
        <AnimatePresence mode="wait">
          {isListening ? (
            <motion.span
              key="off"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <MicOff className="h-10 w-10" />
            </motion.span>
          ) : (
            <motion.span
              key="on"
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Mic className="h-10 w-10" />
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
