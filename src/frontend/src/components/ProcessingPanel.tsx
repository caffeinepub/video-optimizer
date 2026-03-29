import { Button } from "@/components/ui/button";
import { Loader2, X } from "lucide-react";
import { motion } from "motion/react";

interface ProcessingPanelProps {
  step: "loading" | "processing" | "finalizing";
  progress: number;
  loadProgress: number;
  onCancel: () => void;
}

const STEP_LABELS: Record<string, string> = {
  loading: "Loading ffmpeg...",
  processing: "Processing video...",
  finalizing: "Finalizing...",
};

export function ProcessingPanel({
  step,
  progress,
  loadProgress,
  onCancel,
}: ProcessingPanelProps) {
  const displayProgress =
    step === "loading" ? loadProgress : step === "finalizing" ? 100 : progress;

  return (
    <motion.div
      data-ocid="processing.panel"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="rounded-2xl border border-border bg-card p-8 shadow-card"
    >
      <div className="flex flex-col items-center text-center">
        {/* Spinner */}
        <div className="mb-6 relative">
          <div className="h-16 w-16 rounded-full accent-gradient flex items-center justify-center shadow-glow">
            <Loader2 className="h-8 w-8 animate-spin text-white" />
          </div>
          <div
            className="pointer-events-none absolute -inset-2 rounded-full opacity-30 animate-pulse-glow"
            style={{
              background:
                "radial-gradient(circle, oklch(0.62 0.19 295 / 0.5), transparent 70%)",
            }}
          />
        </div>

        {/* Step label */}
        <h3 className="mb-1 text-lg font-semibold text-foreground">
          {STEP_LABELS[step]}
        </h3>
        <p className="mb-6 text-sm text-muted-foreground">
          Please keep this tab open during processing
        </p>

        {/* Progress bar */}
        <div className="w-full max-w-md">
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span
              data-ocid="processing.loading_state"
              className="font-semibold accent-gradient-text"
            >
              {displayProgress}%
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full rounded-full accent-gradient"
              initial={{ width: "0%" }}
              animate={{ width: `${displayProgress}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>

          {/* Step indicators */}
          <div className="mt-4 flex items-center justify-between">
            {(["loading", "processing", "finalizing"] as const).map((s, i) => (
              <div key={s} className="flex items-center gap-1">
                {i > 0 && (
                  <div
                    className={`mx-2 h-px flex-1 transition-colors duration-500 ${
                      step === "processing" && s === "finalizing"
                        ? "bg-muted"
                        : step !== "loading" && i === 1
                          ? "bg-violet-500"
                          : step === "finalizing"
                            ? "bg-violet-500"
                            : "bg-muted"
                    }`}
                  />
                )}
                <div className="flex flex-col items-center gap-1">
                  <div
                    className={`h-2 w-2 rounded-full transition-all duration-500 ${
                      step === s
                        ? "accent-gradient scale-125"
                        : (step === "processing" && s === "loading") ||
                            step === "finalizing"
                          ? "bg-violet-500"
                          : "bg-muted"
                    }`}
                  />
                  <span
                    className={`text-xs transition-colors duration-300 ${
                      step === s
                        ? "text-violet-300 font-medium"
                        : "text-muted-foreground"
                    }`}
                  >
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cancel button */}
        <Button
          data-ocid="processing.cancel_button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="mt-6 text-muted-foreground hover:text-destructive"
        >
          <X className="mr-1.5 h-3.5 w-3.5" />
          Cancel Processing
        </Button>
      </div>
    </motion.div>
  );
}
