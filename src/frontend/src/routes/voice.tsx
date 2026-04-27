import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  Dumbbell,
  FlaskConical,
  HelpCircle,
  Mic,
  Music,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { TranscriptDisplay } from "../components/TranscriptDisplay";
import { VoiceButton } from "../components/VoiceButton";
import {
  useAddXP,
  useGetActivityConfigs,
  useGetProfile,
  useLogActivity,
} from "../hooks/useBackend";
import { useCharacter } from "../hooks/useCharacter";
import { useSpeechRecognition } from "../hooks/useSpeechRecognition";
import { useTextToSpeech } from "../hooks/useTextToSpeech";
import type { ActivityCategory } from "../types";
import { Route as rootRoute } from "./__root";

export const Route = createRoute({
  getParentRoute: () => rootRoute,
  path: "/voice",
  component: VoicePage,
});

// ─── Types ────────────────────────────────────────────────────────────────────

interface CommandEntry {
  id: string;
  text: string;
  result: string;
  success: boolean;
  timestamp: number;
  category?: ActivityCategory;
  activityName?: string;
  xpEarned?: number;
}

interface ActivityMatch {
  activityId: string;
  activityName: string;
  category: ActivityCategory;
  extractedValue?: string;
  matchLength: number;
}

// ─── Category meta ─────────────────────────────────────────────────────────────

const CATEGORY_META: Record<
  ActivityCategory,
  { label: string; color: string; bg: string; icon: React.ReactNode }
> = {
  physical: {
    label: "Physical",
    color: "text-[oklch(0.75_0.22_145)]",
    bg: "bg-[oklch(0.75_0.22_145)/15%] border-[oklch(0.75_0.22_145)/30%]",
    icon: <Dumbbell className="h-3 w-3" />,
  },
  mental: {
    label: "Mental",
    color: "text-[oklch(0.75_0.22_260)]",
    bg: "bg-[oklch(0.75_0.22_260)/15%] border-[oklch(0.75_0.22_260)/30%]",
    icon: <Zap className="h-3 w-3" />,
  },
  learning: {
    label: "Learning",
    color: "text-[oklch(0.75_0.22_60)]",
    bg: "bg-[oklch(0.75_0.22_60)/15%] border-[oklch(0.75_0.22_60)/30%]",
    icon: <BookOpen className="h-3 w-3" />,
  },
  recreation: {
    label: "Recreation",
    color: "text-[oklch(0.75_0.22_330)]",
    bg: "bg-[oklch(0.75_0.22_330)/15%] border-[oklch(0.75_0.22_330)/30%]",
    icon: <Music className="h-3 w-3" />,
  },
};

// ─── Keyword Map ───────────────────────────────────────────────────────────────

interface KeywordRule {
  activityId: string;
  keywords: string[];
  valueExtractor?: (lower: string) => string | undefined;
}

const KEYWORD_RULES: KeywordRule[] = [
  // Physical
  {
    activityId: "workout",
    keywords: [
      "workout",
      "trained",
      "exercise",
      "exercised",
      "gym",
      "lift",
      "lifting",
    ],
  },
  {
    activityId: "martial-arts",
    keywords: [
      "martial arts",
      "judo",
      "karate",
      "boxing",
      "bjj",
      "jiu jitsu",
      "muay thai",
      "sparring",
      "taekwondo",
      "kung fu",
      "wrestling",
    ],
  },
  {
    activityId: "running",
    keywords: ["run", "ran", "running", "jogged", "jog", "jogging"],
    valueExtractor: (lower) => {
      const m =
        lower.match(/(\d+(?:\.\d+)?)\s*(?:k(?:m)?(?:s)?|kilometers?)\b/) ??
        lower.match(/ran?\s+(\d+(?:\.\d+)?)\s*(?:k\b)?/);
      return m ? `${m[1]} km` : undefined;
    },
  },
  {
    activityId: "sports",
    keywords: [
      "played",
      "football",
      "basketball",
      "tennis",
      "cricket",
      "badminton",
      "volleyball",
      "hockey",
      "sport",
      "sports",
    ],
    valueExtractor: (lower) => {
      const sportNames = [
        "football",
        "soccer",
        "basketball",
        "tennis",
        "cricket",
        "badminton",
        "volleyball",
        "hockey",
        "rugby",
        "golf",
        "ping pong",
        "table tennis",
      ];
      const found = sportNames.find((s) => lower.includes(s));
      if (found) return found.charAt(0).toUpperCase() + found.slice(1);
      const m = lower.match(/played\s+(\w+)/);
      return m ? m[1].charAt(0).toUpperCase() + m[1].slice(1) : undefined;
    },
  },
  // Mental
  { activityId: "reading", keywords: ["read", "reading", "book", "books"] },
  {
    activityId: "meditation",
    keywords: ["meditated", "meditation", "meditate", "mindfulness"],
  },
  {
    activityId: "no-distraction",
    keywords: [
      "no distraction",
      "no distractions",
      "avoided",
      "no social media",
      "focus",
      "focused",
      "off phone",
    ],
  },
  {
    activityId: "diary-entry",
    keywords: ["diary", "journal", "journaled", "wrote"],
    valueExtractor: (lower) => {
      const m = lower.match(/(?:diary|journal)[:\s]+(.+)/);
      return m ? m[1].trim() : undefined;
    },
  },
  // Learning
  {
    activityId: "chess",
    keywords: ["chess", "played chess"],
  },
  {
    activityId: "knowledge",
    keywords: [
      "knowledge",
      "studied",
      "study",
      "learned",
      "learning",
      "documentary",
      "watched documentary",
    ],
  },
  {
    activityId: "public-speaking",
    keywords: [
      "public speaking",
      "speech",
      "presentation",
      "presented",
      "spoke",
    ],
  },
  // Recreation
  {
    activityId: "guitar",
    keywords: ["guitar", "played guitar", "practiced guitar", "strummed"],
  },
  {
    activityId: "drawing",
    keywords: ["drawing", "drew", "sketched", "sketch", "painted", "painting"],
  },
];

// ─── Voice command examples per category ──────────────────────────────────────

const VOICE_EXAMPLES: Record<
  ActivityCategory,
  { activity: string; example: string }[]
> = {
  physical: [
    { activity: "Workout", example: "I did a workout today" },
    { activity: "Martial Arts", example: "Did some boxing training" },
    { activity: "Running", example: "Ran 5 km this morning" },
    { activity: "Sports", example: "Played football today" },
  ],
  mental: [
    { activity: "Reading", example: "Read a book today" },
    { activity: "Meditation", example: "I meditated for 20 minutes" },
    { activity: "No Distraction", example: "No social media today" },
    { activity: "Diary", example: "Wrote in my diary" },
  ],
  learning: [
    { activity: "Chess", example: "Played chess today" },
    { activity: "Knowledge", example: "Studied something new" },
    { activity: "Public Speaking", example: "Gave a presentation" },
  ],
  recreation: [
    { activity: "Guitar", example: "Practiced guitar today" },
    { activity: "Drawing", example: "Drew something today" },
  ],
};

// ─── Activity Keyword Matcher ─────────────────────────────────────────────────

function matchActivity(
  lower: string,
  configs: { id: string; name: string; category: ActivityCategory }[],
): ActivityMatch | null {
  let best: ActivityMatch | null = null;

  for (const rule of KEYWORD_RULES) {
    const config = configs.find((c) => c.id === rule.activityId);
    if (!config) continue;
    for (const kw of rule.keywords) {
      if (lower.includes(kw)) {
        const len = kw.length;
        if (!best || len > best.matchLength) {
          best = {
            activityId: rule.activityId,
            activityName: config.name,
            category: config.category,
            extractedValue: rule.valueExtractor?.(lower),
            matchLength: len,
          };
        }
      }
    }
  }

  // Fuzzy match custom activities by name
  for (const cfg of configs) {
    if (cfg.id.startsWith("rpg-backend")) continue; // skip if somehow malformed
    const nameLower = cfg.name.toLowerCase();
    if (lower.includes(nameLower)) {
      const len = nameLower.length;
      if (!best || len > best.matchLength) {
        best = {
          activityId: cfg.id,
          activityName: cfg.name,
          category: cfg.category,
          matchLength: len,
        };
      }
    }
  }

  return best;
}

// ─── Category Badge ────────────────────────────────────────────────────────────

function CategoryBadge({ category }: { category: ActivityCategory }) {
  const meta = CATEGORY_META[category];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-body border ${meta.bg} ${meta.color}`}
    >
      {meta.icon}
      {meta.label}
    </span>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

function VoicePage() {
  const { character } = useCharacter();
  const { data: profile } = useGetProfile();
  const { data: activityConfigs = [] } = useGetActivityConfigs();
  const logActivity = useLogActivity();
  const addXPMutation = useAddXP();

  const speech = useSpeechRecognition();
  const tts = useTextToSpeech();

  const [greeting, setGreeting] = useState("");
  const [response, setResponse] = useState("");
  const [responseSuccess, setResponseSuccess] = useState(true);
  const [responseCategory, setResponseCategory] =
    useState<ActivityCategory | null>(null);
  const [commandHistory, setCommandHistory] = useState<CommandEntry[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  const [manualInput, setManualInput] = useState("");

  const greeted = useRef(false);

  // ─── Welcome greeting on mount ──────────────────────────────────────────────
  const speakRef = useRef(tts.speak);
  useEffect(() => {
    speakRef.current = tts.speak;
  });

  useEffect(() => {
    if (greeted.current) return;
    greeted.current = true;
    const name = profile?.name;
    const greetText = name ? `Welcome, Sir ${name}` : "Welcome, Sir";
    setGreeting(greetText);
    const t = setTimeout(() => speakRef.current(greetText), 600);
    return () => clearTimeout(t);
  }, [profile]);

  // ─── Command processor ──────────────────────────────────────────────────────

  const processCommand = async (text: string) => {
    const lower = text.toLowerCase().trim();
    let reply = "";
    let success = true;
    let matchedCategory: ActivityCategory | null = null;
    let matchedActivityName: string | undefined;
    let earnedXP: number | undefined;

    // XP / level query
    if (
      lower.includes("xp") ||
      lower.includes("level") ||
      lower.includes("how much") ||
      lower.includes("my stats") ||
      lower.includes("rank")
    ) {
      reply = `You are ranked ${character.rankTitle}. Level ${character.currentLevel}, the ${character.levelTitle}. You have ${character.currentXP} XP. Total earned: ${character.totalXPEarned} XP.`;
    }
    // Help
    else if (lower === "help" || lower.includes("what can you do")) {
      setShowHelp(true);
      reply =
        "Here are the voice commands I understand. Check the guide below!";
    }
    // Activity auto-logging
    else {
      const match = matchActivity(lower, activityConfigs);
      if (match) {
        try {
          const log = await logActivity.mutateAsync({
            activityId: match.activityId,
            value: match.extractedValue,
          });
          const xp = Number(log.xpEarned);
          await addXPMutation.mutateAsync(xp);
          earnedXP = xp;
          matchedCategory = match.category;
          matchedActivityName = match.activityName;
          const valueNote = match.extractedValue
            ? ` (${match.extractedValue})`
            : "";
          reply = `Got it, logging your ${match.activityName}${valueNote}! You earned ${xp} XP!`;
          toast.success(`✅ ${match.activityName} logged! +${xp} XP`);
        } catch {
          reply = "Something went wrong, please try again.";
          success = false;
        }
      } else {
        reply = `Sorry, I didn't catch that. Try saying something like "I did a workout today", "Ran 5 km", or "Played chess". Say "help" for all commands.`;
        success = false;
        tts.speak(reply);
      }
    }

    setResponse(reply);
    setResponseSuccess(success);
    setResponseCategory(matchedCategory);
    if (success && reply && !reply.startsWith("Sorry")) {
      tts.speak(reply);
    }

    const entry: CommandEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text,
      result: reply,
      success,
      timestamp: Date.now(),
      category: matchedCategory ?? undefined,
      activityName: matchedActivityName,
      xpEarned: earnedXP,
    };
    setCommandHistory((prev) => [entry, ...prev].slice(0, 8));
    return reply;
  };

  const handleSend = async () => {
    if (!speech.transcript.trim()) return;
    await processCommand(speech.transcript);
    speech.resetTranscript();
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    await processCommand(manualInput);
    setManualInput("");
  };

  const handleToggleMic = () => {
    if (speech.isListening) {
      speech.stopListening();
    } else {
      speech.startListening();
      setResponse("");
      setResponseCategory(null);
      setShowHelp(false);
    }
  };

  const timeAgo = (ts: number) => {
    const diff = Math.floor((Date.now() - ts) / 1000);
    if (diff < 60) return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return `${Math.floor(diff / 3600)}h ago`;
  };

  const testCategoryVoice = (example: string) => {
    processCommand(example);
  };

  return (
    <div
      className="min-h-screen bg-background flex flex-col"
      data-ocid="voice.page"
    >
      {/* ── Header ── */}
      <div className="bg-card border-b border-border px-4 pt-10 pb-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-black text-foreground">
            Voice Agent
          </h1>
          {greeting ? (
            <p className="text-sm text-primary font-body font-semibold">
              {greeting}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground font-body">
              Speak to log activities &amp; earn XP
            </p>
          )}
        </div>
        <div className="flex gap-2">
          {tts.isSpeaking && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={tts.cancel}
              aria-label="Stop speaking"
              data-ocid="voice.tts_stop_button"
            >
              <VolumeX className="h-5 w-5 text-primary" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setShowHelp((v) => !v)}
            aria-label="Toggle help"
            data-ocid="voice.help_toggle"
          >
            <HelpCircle className="h-5 w-5 text-muted-foreground" />
          </Button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center px-4 py-6 gap-5 overflow-y-auto">
        {/* ── Unsupported warning ── */}
        {!speech.isSupported && (
          <motion.div
            className="w-full max-w-sm rounded-2xl border border-[oklch(0.7_0.2_65)/30%] bg-[oklch(0.7_0.2_65)/10%] p-4 space-y-3"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            data-ocid="voice.unsupported_banner"
          >
            <div className="flex items-center gap-2 text-[oklch(0.7_0.2_65)]">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <p className="font-display font-bold text-sm">
                Voice not available
              </p>
            </div>
            <p className="text-sm text-muted-foreground font-body">
              Your browser doesn't support the Web Speech API. Use the manual
              input below.
            </p>
          </motion.div>
        )}

        {/* ── Error display ── */}
        {speech.error && (
          <motion.div
            className="w-full max-w-sm rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm font-body text-destructive flex items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            data-ocid="voice.error_state"
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            {speech.error}
          </motion.div>
        )}

        {/* ── Mic button ── */}
        <div className="flex flex-col items-center gap-3">
          <VoiceButton
            isListening={speech.isListening}
            isSupported={speech.isSupported}
            onClick={handleToggleMic}
          />
          <motion.p
            key={speech.isListening ? "listening" : "idle"}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-sm font-body text-muted-foreground text-center"
          >
            {!speech.isSupported
              ? "Use manual input below"
              : speech.isListening
                ? "Listening… speak your activity"
                : "Tap the mic to log an activity"}
          </motion.p>
        </div>

        {/* ── Transcript ── */}
        <AnimatePresence>
          {(speech.transcript || speech.interimTranscript) && (
            <TranscriptDisplay
              transcript={speech.transcript}
              interimTranscript={speech.interimTranscript}
              confidence={speech.confidence}
              isListening={speech.isListening}
              onSend={handleSend}
              onClear={speech.resetTranscript}
            />
          )}
        </AnimatePresence>

        {/* ── TTS Response ── */}
        <AnimatePresence>
          {response && (
            <motion.div
              className={`w-full max-w-sm rounded-2xl p-4 space-y-2.5 border ${
                responseSuccess
                  ? "border-primary/30 bg-primary/10"
                  : "border-destructive/30 bg-destructive/10"
              }`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              data-ocid="voice.response_panel"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex items-center gap-2 text-xs font-body uppercase tracking-wide ${
                    responseSuccess ? "text-primary" : "text-destructive"
                  }`}
                >
                  {responseSuccess ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <AlertCircle className="h-3 w-3" />
                  )}
                  Agent Response
                </div>
                {responseCategory && (
                  <CategoryBadge category={responseCategory} />
                )}
              </div>
              <p className="font-body text-foreground text-sm leading-relaxed">
                {response}
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => tts.speak(response)}
                className="text-primary gap-1 text-xs font-body px-0 h-auto"
                data-ocid="voice.replay_button"
              >
                <Volume2 className="h-3 w-3" /> Replay
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Manual fallback input ── */}
        <form
          onSubmit={handleManualSubmit}
          className="w-full max-w-sm space-y-2"
          data-ocid="voice.manual_form"
        >
          <p className="text-xs text-muted-foreground font-body uppercase tracking-widest text-center">
            Or type a command
          </p>
          <div className="flex gap-2">
            <Input
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder='e.g. "Ran 5 km", "Played chess"'
              className="flex-1 bg-card border-border font-body text-sm"
              data-ocid="voice.manual_input"
            />
            <Button
              type="submit"
              className="btn-purple font-body text-sm shrink-0"
              disabled={!manualInput.trim()}
              data-ocid="voice.manual_submit_button"
            >
              Send
            </Button>
          </div>
        </form>

        {/* ── Voice Commands Guide ── */}
        <AnimatePresence>
          {showHelp && (
            <motion.div
              className="w-full max-w-sm rounded-2xl border border-border bg-card p-4 space-y-4"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              data-ocid="voice.help_panel"
            >
              <div className="flex items-center gap-2 text-primary">
                <BookOpen className="h-4 w-4" />
                <p className="font-display font-bold text-sm">
                  Voice Commands Guide
                </p>
              </div>
              {(
                Object.entries(VOICE_EXAMPLES) as [
                  ActivityCategory,
                  (typeof VOICE_EXAMPLES)[ActivityCategory],
                ][]
              ).map(([cat, examples]) => {
                const meta = CATEGORY_META[cat];
                return (
                  <div key={cat} className="space-y-2">
                    <CategoryBadge category={cat} />
                    <div className="space-y-1.5 pl-1">
                      {examples.map((ex) => (
                        <div
                          key={ex.activity}
                          className="flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-xs font-mono text-foreground/80">
                              {ex.activity}
                            </p>
                            <p
                              className={`text-xs font-body italic ${meta.color}`}
                            >
                              "{ex.example}"
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="shrink-0 h-6 px-2 text-xs font-body text-muted-foreground"
                            onClick={() => testCategoryVoice(ex.example)}
                            data-ocid={`voice.test_button.${ex.activity.toLowerCase().replace(/\s+/g, "_")}`}
                          >
                            <Mic className="h-3 w-3 mr-1" />
                            Test
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Command History ── */}
        {commandHistory.length > 0 && (
          <div
            className="w-full max-w-sm space-y-3"
            data-ocid="voice.history_section"
          >
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground font-body uppercase tracking-widest">
                Recent Activity
              </p>
            </div>
            <div className="space-y-2">
              {commandHistory.map((entry, i) => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="rounded-xl border border-border bg-card px-3 py-2.5 space-y-1.5"
                  data-ocid={`voice.history.item.${i + 1}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-body text-foreground leading-snug flex-1 min-w-0 truncate">
                      {entry.text}
                    </p>
                    {entry.category ? (
                      <CategoryBadge category={entry.category} />
                    ) : (
                      <Badge
                        variant={entry.success ? "default" : "destructive"}
                        className={`shrink-0 text-xs ${entry.success ? "btn-purple" : ""}`}
                      >
                        {entry.success ? "✓" : "✗"}
                      </Badge>
                    )}
                  </div>
                  {entry.xpEarned !== undefined && (
                    <p className="text-xs font-body text-primary font-semibold">
                      <FlaskConical className="h-3 w-3 inline mr-1" />+
                      {entry.xpEarned} XP
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground font-body truncate">
                    {entry.result.slice(0, 70)}
                    {entry.result.length > 70 ? "…" : ""}
                  </p>
                  <p className="text-xs text-muted-foreground/60 font-mono">
                    {timeAgo(entry.timestamp)}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        <div className="h-4" />
      </div>
    </div>
  );
}
