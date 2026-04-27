import { Star, Trophy, Zap } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { useCharacterStore } from "../store/characterStore";

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  vx: number;
  vy: number;
}

function generateParticles(): Particle[] {
  const colors = [
    "oklch(0.65 0.25 300)",
    "oklch(0.6 0.22 220)",
    "oklch(0.65 0.22 145)",
    "oklch(0.7 0.2 65)",
    "oklch(0.9 0.15 60)",
  ];
  return Array.from({ length: 30 }, (_, i) => ({
    id: i,
    x: 50 + (Math.random() - 0.5) * 20,
    y: 50 + (Math.random() - 0.5) * 20,
    color: colors[i % colors.length],
    size: Math.random() * 8 + 4,
    vx: (Math.random() - 0.5) * 80,
    vy: (Math.random() - 0.5) * 80 - 40,
  }));
}

export function LevelUpModal() {
  const { levelUpEvent, clearLevelUpEvent } = useCharacterStore();
  const [particles, setParticles] = useState<Particle[]>([]);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (levelUpEvent) {
      if (!reducedMotion) setParticles(generateParticles());
      const timer = setTimeout(() => clearLevelUpEvent(), 4000);
      return () => clearTimeout(timer);
    }
  }, [levelUpEvent, clearLevelUpEvent, reducedMotion]);

  return (
    <AnimatePresence>
      {levelUpEvent && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={clearLevelUpEvent}
          data-ocid="levelup.dialog"
        >
          {/* Backdrop */}
          <div className="absolute inset-0 bg-background/90 backdrop-blur-sm" />

          {/* Particles — skipped when prefers-reduced-motion */}
          {!reducedMotion &&
            particles.map((p) => (
              <motion.div
                key={p.id}
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: p.size,
                  height: p.size,
                  left: `${p.x}%`,
                  top: `${p.y}%`,
                  background: p.color,
                }}
                initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                animate={{
                  opacity: 0,
                  x: p.vx * 5,
                  y: p.vy * 5,
                  scale: 0,
                }}
                transition={{ duration: 2, ease: "easeOut" }}
              />
            ))}

          {/* Modal card */}
          <motion.div
            className="relative z-10 flex flex-col items-center gap-6 rounded-2xl border border-primary/40 bg-card p-10 shadow-2xl text-center max-w-xs mx-4"
            initial={
              reducedMotion ? { opacity: 0 } : { scale: 0.5, opacity: 0, y: 40 }
            }
            animate={
              reducedMotion ? { opacity: 1 } : { scale: 1, opacity: 1, y: 0 }
            }
            exit={reducedMotion ? { opacity: 0 } : { scale: 0.8, opacity: 0 }}
            transition={
              reducedMotion
                ? { duration: 0.2 }
                : { type: "spring", stiffness: 300, damping: 20 }
            }
          >
            {/* Glow ring — reduced when prefers-reduced-motion */}
            <motion.div
              className="absolute inset-0 rounded-2xl"
              style={{ boxShadow: "0 0 60px oklch(0.65 0.25 300 / 0.4)" }}
              animate={
                reducedMotion
                  ? {}
                  : {
                      boxShadow: [
                        "0 0 40px oklch(0.65 0.25 300 / 0.3)",
                        "0 0 80px oklch(0.65 0.25 300 / 0.6)",
                        "0 0 40px oklch(0.65 0.25 300 / 0.3)",
                      ],
                    }
              }
              transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
            />

            <motion.div
              className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/20 border-2 border-primary"
              animate={reducedMotion ? {} : { rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <Trophy className="h-10 w-10 text-primary" />
            </motion.div>

            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm font-body uppercase tracking-widest">
                <Star className="h-4 w-4 text-accent" />
                Level Up!
                <Star className="h-4 w-4 text-accent" />
              </div>
              <motion.p
                className="font-display text-5xl font-black text-primary"
                initial={reducedMotion ? {} : { scale: 0 }}
                animate={{ scale: 1 }}
                transition={
                  reducedMotion
                    ? {}
                    : { type: "spring", stiffness: 400, delay: 0.2 }
                }
              >
                {levelUpEvent.newLevel}
              </motion.p>
              <p className="font-display text-xl font-bold text-foreground">
                {levelUpEvent.newTitle}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full bg-primary/10 border border-primary/20 px-4 py-2 text-sm text-primary">
              <Zap className="h-4 w-4" />
              New power unlocked!
            </div>

            <p className="text-xs text-muted-foreground font-body">
              Tap anywhere to continue
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
