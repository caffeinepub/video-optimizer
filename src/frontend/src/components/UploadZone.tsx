import { Button } from "@/components/ui/button";
import { formatDuration, formatFileSize } from "@/lib/ffmpegProcessor";
import { AlertTriangle, CloudUpload, FileVideo, X } from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useRef, useState } from "react";

const ACCEPTED_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-matroska",
];
const ACCEPTED_EXTENSIONS = [".mp4", ".mov", ".avi", ".mkv"];
const MAX_SIZE_BYTES = 1024 * 1024 * 1024; // 1GB

interface FileInfo {
  file: File;
  duration: number | null;
}

interface UploadZoneProps {
  onFileSelect: (file: File) => void;
  fileInfo: FileInfo | null;
  onClear: () => void;
  uploadRef?: React.RefObject<HTMLDivElement>;
  error?: string | null;
}

export function UploadZone({
  onFileSelect,
  fileInfo,
  onClear,
  uploadRef,
  error,
}: UploadZoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [formatError, setFormatError] = useState<string | null>(null);

  const validateAndSelect = useCallback(
    (file: File) => {
      setFormatError(null);
      const ext = `.${file.name.split(".").pop()?.toLowerCase()}`;
      const isValid =
        ACCEPTED_TYPES.includes(file.type) || ACCEPTED_EXTENSIONS.includes(ext);
      if (!isValid) {
        setFormatError(
          `Unsupported format. Please use: ${ACCEPTED_EXTENSIONS.join(", ")}`,
        );
        return;
      }
      onFileSelect(file);
    },
    [onFileSelect],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) validateAndSelect(file);
    },
    [validateAndSelect],
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSelect(file);
    // Reset so same file can be re-selected
    e.target.value = "";
  };

  const isOversized = fileInfo && fileInfo.file.size > MAX_SIZE_BYTES;
  const displayError = formatError || error;

  return (
    <div ref={uploadRef} className="w-full">
      {fileInfo ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-card p-6 shadow-card"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl accent-gradient">
                <FileVideo className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="font-semibold text-foreground truncate max-w-xs">
                  {fileInfo.file.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                  <span>{formatFileSize(fileInfo.file.size)}</span>
                  {fileInfo.duration !== null && (
                    <span>⏱ {formatDuration(fileInfo.duration)}</span>
                  )}
                  <span className="text-xs uppercase text-muted-foreground/70">
                    {fileInfo.file.name.split(".").pop()?.toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
            <Button
              data-ocid="upload.close_button"
              variant="ghost"
              size="icon"
              onClick={onClear}
              className="h-8 w-8 shrink-0 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {isOversized && (
            <div
              data-ocid="upload.error_state"
              className="mt-4 flex items-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-400"
            >
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                File is over 1GB. Processing may be slow or fail depending on
                your device's memory.
              </span>
            </div>
          )}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => inputRef.current?.click()}
          data-ocid="upload.dropzone"
          className={`relative cursor-pointer rounded-2xl border-2 border-dashed p-12 text-center transition-all duration-300
            ${
              isDragging
                ? "border-violet-500 bg-violet-500/10 shadow-glow"
                : "border-border bg-card hover:border-violet-500/50 hover:bg-muted/50"
            }`}
        >
          <div className="flex flex-col items-center gap-4">
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-300 ${
                isDragging ? "accent-gradient" : "bg-muted"
              }`}
            >
              <CloudUpload
                className={`h-8 w-8 transition-colors duration-300 ${
                  isDragging ? "text-white" : "text-muted-foreground"
                }`}
              />
            </div>
            <div>
              <p className="text-base font-semibold text-foreground">
                {isDragging ? "Drop your video here" : "Drag & drop your video"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                or click to browse files
              </p>
            </div>
            <Button
              data-ocid="upload.upload_button"
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
              className="accent-gradient rounded-full border-0 px-6 text-white shadow-glow hover:scale-105 hover:shadow-glow transition-all duration-300"
            >
              Choose Video File
            </Button>
            <p className="text-xs text-muted-foreground">
              Supports: MP4, MOV, AVI, MKV
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED_EXTENSIONS.join(",")}
            onChange={handleInputChange}
            className="hidden"
          />
        </motion.div>
      )}

      {displayError && (
        <motion.div
          data-ocid="upload.error_state"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{displayError}</span>
        </motion.div>
      )}
    </div>
  );
}
