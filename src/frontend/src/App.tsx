import { HeroSection } from "@/components/HeroSection";
import { OptionsPanel } from "@/components/OptionsPanel";
import { ProcessingPanel } from "@/components/ProcessingPanel";
import { ResultsPanel } from "@/components/ResultsPanel";
import { UploadZone } from "@/components/UploadZone";
import { Button } from "@/components/ui/button";
import {
  type CompressionLevel,
  type OutputFormat,
  processVideo,
  terminateFFmpeg,
} from "@/lib/ffmpegProcessor";
import { AlertTriangle, Moon, Play, Sun } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

type AppState = "idle" | "fileSelected" | "processing" | "complete" | "error";
type ProcessStep = "loading" | "processing" | "finalizing";

interface FileInfo {
  file: File;
  duration: number | null;
}

interface ProcessResult {
  blob: Blob;
  filename: string;
  outputSize: number;
}

function useDarkMode() {
  const [dark, setDark] = useState<boolean>(() => {
    const stored = localStorage.getItem("theme");
    if (stored) return stored === "dark";
    return true; // default dark
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) {
      root.classList.add("dark");
      root.classList.remove("light");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
    }
    localStorage.setItem("theme", dark ? "dark" : "light");
  }, [dark]);

  return [dark, setDark] as const;
}

export default function App() {
  const [dark, setDark] = useDarkMode();
  const [appState, setAppState] = useState<AppState>("idle");
  const [fileInfo, setFileInfo] = useState<FileInfo | null>(null);
  const [processStep, setProcessStep] = useState<ProcessStep>("loading");
  const [loadProgress, setLoadProgress] = useState(0);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ProcessResult | null>(null);
  const [processError, setProcessError] = useState<string | null>(null);

  // Options
  const [metadataOnly, setMetadataOnly] = useState(false);
  const [compressVideo, setCompressVideo] = useState(true);
  const [compressionLevel, setCompressionLevel] =
    useState<CompressionLevel>("medium");
  const [outputFormat, setOutputFormat] = useState<OutputFormat>("mp4");

  const uploadRef = useRef<HTMLDivElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.onloadedmetadata = () => {
      setFileInfo({ file, duration: video.duration || null });
      URL.revokeObjectURL(url);
    };
    video.onerror = () => {
      setFileInfo({ file, duration: null });
      URL.revokeObjectURL(url);
    };
    video.src = url;
    setAppState("fileSelected");
    setProcessError(null);
    setResult(null);
  }, []);

  const handleClear = useCallback(() => {
    setFileInfo(null);
    setAppState("idle");
    setProcessError(null);
    setResult(null);
    setProgress(0);
    setLoadProgress(0);
  }, []);

  const handleProcess = useCallback(async () => {
    if (!fileInfo) return;
    setAppState("processing");
    setProcessStep("loading");
    setLoadProgress(0);
    setProgress(0);
    setProcessError(null);

    try {
      const onLoadProgress = (p: number) => {
        setLoadProgress(p);
        if (p >= 100) setProcessStep("processing");
      };

      const onProcessProgress = (p: number) => {
        setProgress(p);
        if (p >= 95) setProcessStep("finalizing");
      };

      const res = await processVideo(
        fileInfo.file,
        { metadataOnly, compressVideo, compressionLevel, outputFormat },
        onLoadProgress,
        onProcessProgress,
      );

      setProcessStep("finalizing");
      setResult({
        blob: res.blob,
        filename: res.filename,
        outputSize: res.blob.size,
      });
      setAppState("complete");
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "An unexpected error occurred";
      setProcessError(
        msg.includes("SharedArrayBuffer")
          ? "SharedArrayBuffer is not available. Please ensure the app is served with COOP/COEP headers."
          : `Processing failed: ${msg}`,
      );
      setAppState("error");
    }
  }, [fileInfo, metadataOnly, compressVideo, compressionLevel, outputFormat]);

  const handleCancel = useCallback(() => {
    terminateFFmpeg();
    setAppState("fileSelected");
    setProgress(0);
    setLoadProgress(0);
    setProcessStep("loading");
  }, []);

  const handleReset = useCallback(() => {
    setFileInfo(null);
    setAppState("idle");
    setResult(null);
    setProgress(0);
    setLoadProgress(0);
    setProcessError(null);
  }, []);

  const scrollToUpload = useCallback(() => {
    uploadRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const isProcessing = appState === "processing";
  const showOptions =
    (appState === "fileSelected" || appState === "error") && fileInfo;
  const showResults = appState === "complete" && result && fileInfo;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg accent-gradient">
              <Play className="h-3.5 w-3.5 text-white" fill="white" />
            </div>
            <span className="font-bold text-foreground">Video Optimizer</span>
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Privacy Cleaner
            </span>
          </div>
          <Button
            data-ocid="header.toggle"
            variant="ghost"
            size="icon"
            onClick={() => setDark((d) => !d)}
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
            aria-label="Toggle dark mode"
          >
            {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </div>
      </header>

      {/* Hero */}
      <HeroSection onUploadClick={scrollToUpload} />

      {/* Main content */}
      <main ref={mainRef} className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
          {/* Left column: Upload + Options */}
          <div className="space-y-6">
            <UploadZone
              uploadRef={uploadRef as React.RefObject<HTMLDivElement>}
              onFileSelect={handleFileSelect}
              fileInfo={fileInfo}
              onClear={handleClear}
              error={appState === "error" && processError ? processError : null}
            />

            <AnimatePresence>
              {showOptions && (
                <OptionsPanel
                  metadataOnly={metadataOnly}
                  onMetadataOnlyChange={setMetadataOnly}
                  compressVideo={compressVideo}
                  onCompressVideoChange={setCompressVideo}
                  compressionLevel={compressionLevel}
                  onCompressionLevelChange={setCompressionLevel}
                  outputFormat={outputFormat}
                  onOutputFormatChange={setOutputFormat}
                />
              )}
            </AnimatePresence>

            {/* Error banner */}
            <AnimatePresence>
              {appState === "error" && processError && (
                <motion.div
                  data-ocid="app.error_state"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <p className="font-semibold">Processing Error</p>
                    <p className="mt-0.5 text-destructive/80">{processError}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Process Button */}
            <AnimatePresence>
              {showOptions && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  <Button
                    data-ocid="app.primary_button"
                    onClick={handleProcess}
                    disabled={isProcessing}
                    className="w-full accent-gradient border-0 py-6 text-base font-semibold text-white shadow-glow hover:scale-[1.02] hover:shadow-glow transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                  >
                    <Play className="mr-2 h-4 w-4" fill="white" />
                    Process Video
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right column: Processing / Results */}
          <div>
            <AnimatePresence mode="wait">
              {isProcessing && (
                <ProcessingPanel
                  key="processing"
                  step={processStep}
                  progress={progress}
                  loadProgress={loadProgress}
                  onCancel={handleCancel}
                />
              )}

              {showResults && (
                <ResultsPanel
                  key="results"
                  originalSize={fileInfo.file.size}
                  outputSize={result.outputSize}
                  outputBlob={result.blob}
                  filename={result.filename}
                  onReset={handleReset}
                />
              )}

              {!isProcessing && !showResults && (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 p-12 text-center"
                >
                  <div className="mb-4 h-12 w-12 rounded-2xl bg-muted/50 flex items-center justify-center">
                    <Play className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Results will appear here
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground/60">
                    Upload a video and click Process
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-border/50 bg-background/50 py-8">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6">
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()}. Built with love using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-violet-400 hover:text-violet-300 transition-colors"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
