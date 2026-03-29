import { Button } from "@/components/ui/button";
import { formatFileSize } from "@/lib/ffmpegProcessor";
import { CheckCircle2, Download, RotateCcw, TrendingDown } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";

interface ResultsPanelProps {
  originalSize: number;
  outputSize: number;
  outputBlob: Blob;
  filename: string;
  onReset: () => void;
}

export function ResultsPanel({
  originalSize,
  outputSize,
  outputBlob,
  filename,
  onReset,
}: ResultsPanelProps) {
  const blobUrlRef = useRef<string | null>(null);

  // Auto-trigger download on mount
  useEffect(() => {
    const url = URL.createObjectURL(outputBlob);
    blobUrlRef.current = url;

    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    return () => {
      URL.revokeObjectURL(url);
      blobUrlRef.current = null;
    };
  }, [outputBlob, filename]);

  const handleManualDownload = () => {
    const url = URL.createObjectURL(outputBlob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const reduction =
    originalSize > 0
      ? Math.round(((originalSize - outputSize) / originalSize) * 100)
      : 0;
  const isSmaller = outputSize < originalSize;

  return (
    <motion.div
      data-ocid="results.panel"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-border bg-card p-8 shadow-card"
    >
      {/* Success header */}
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/20">
          <CheckCircle2 className="h-8 w-8 text-success" />
        </div>
        <h3 className="text-xl font-bold text-foreground">
          Processing Complete!
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Your video has been optimized and is ready to download
        </p>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-border bg-muted/30 p-4 text-center">
          <p className="mb-1 text-xs text-muted-foreground">Original Size</p>
          <p className="text-base font-bold text-foreground">
            {formatFileSize(originalSize)}
          </p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-border bg-muted/30 p-4">
          {isSmaller ? (
            <>
              <TrendingDown className="mb-1 h-4 w-4 text-success" />
              <span
                data-ocid="results.success_state"
                className="rounded-full border border-success/30 bg-success/10 px-2 py-0.5 text-xs font-semibold text-success"
              >
                -{reduction}%
              </span>
            </>
          ) : (
            <span className="text-xs text-muted-foreground">No change</span>
          )}
        </div>

        <div className="rounded-xl border border-border bg-muted/30 p-4 text-center">
          <p className="mb-1 text-xs text-muted-foreground">Output Size</p>
          <p className="text-base font-bold text-foreground">
            {formatFileSize(outputSize)}
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          data-ocid="results.primary_button"
          onClick={handleManualDownload}
          className="flex-1 accent-gradient border-0 text-white shadow-glow hover:scale-105 hover:shadow-glow transition-all duration-300"
        >
          <Download className="mr-2 h-4 w-4" />
          Download Video
        </Button>
        <Button
          data-ocid="results.secondary_button"
          variant="outline"
          onClick={onReset}
          className="flex-1 border-border hover:bg-muted/50"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Process Another Video
        </Button>
      </div>

      <p className="mt-3 text-center text-xs text-muted-foreground">
        Download started automatically. Click above if it didn&apos;t start.
      </p>
    </motion.div>
  );
}
