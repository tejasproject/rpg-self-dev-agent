import { Button } from "@/components/ui/button";
import { Send, X } from "lucide-react";
import { motion } from "motion/react";

interface TranscriptDisplayProps {
  transcript: string;
  interimTranscript: string;
  confidence: number;
  isListening: boolean;
  onSend: () => void;
  onClear: () => void;
}

function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color =
    pct >= 80
      ? "bg-[oklch(0.65_0.22_145)]"
      : pct >= 50
        ? "bg-[oklch(0.7_0.2_65)]"
        : "bg-destructive";

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground font-body">
          Confidence
        </span>
        <span className="text-xs font-mono text-foreground">{pct}%</span>
      </div>
      <div
        className="h-1.5 rounded-full bg-muted overflow-hidden"
        aria-label={`Speech recognition confidence: ${pct}%`}
      >
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

export function TranscriptDisplay({
  transcript,
  interimTranscript,
  confidence,
  isListening,
  onSend,
  onClear,
}: TranscriptDisplayProps) {
  const hasContent = transcript || interimTranscript;
  if (!hasContent) return null;

  return (
    <motion.div
      className="w-full max-w-sm rounded-2xl border border-border bg-card p-4 space-y-3"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      data-ocid="voice.transcript_panel"
    >
      <p className="text-xs text-muted-foreground font-body uppercase tracking-widest">
        You said
      </p>

      <p className="font-body text-foreground min-h-[2rem] leading-relaxed">
        {transcript}
        {interimTranscript && (
          <span className="text-muted-foreground italic">
            {" "}
            {interimTranscript}
          </span>
        )}
        {isListening && (
          <motion.span
            className="inline-block w-0.5 h-4 bg-primary ml-1 rounded-full align-middle"
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.6, repeat: Number.POSITIVE_INFINITY }}
            aria-hidden="true"
          />
        )}
      </p>

      {transcript && confidence > 0 && <ConfidenceBar value={confidence} />}

      {transcript && !isListening && (
        <div className="flex gap-2 pt-1">
          <Button
            type="button"
            onClick={onSend}
            className="flex-1 btn-purple gap-2 font-body text-sm"
            data-ocid="voice.send_button"
          >
            <Send className="h-4 w-4" /> Process Command
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={onClear}
            aria-label="Clear transcript"
            data-ocid="voice.clear_button"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      )}
    </motion.div>
  );
}
