import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import type { CompressionLevel, OutputFormat } from "@/lib/ffmpegProcessor";
import { Settings2 } from "lucide-react";
import { motion } from "motion/react";

interface OptionsPanelProps {
  metadataOnly: boolean;
  onMetadataOnlyChange: (value: boolean) => void;
  compressVideo: boolean;
  onCompressVideoChange: (value: boolean) => void;
  compressionLevel: CompressionLevel;
  onCompressionLevelChange: (value: CompressionLevel) => void;
  outputFormat: OutputFormat;
  onOutputFormatChange: (value: OutputFormat) => void;
}

const COMPRESSION_LEVELS: {
  value: CompressionLevel;
  label: string;
  desc: string;
}[] = [
  { value: "low", label: "Low", desc: "High quality, larger file" },
  { value: "medium", label: "Medium", desc: "Balanced quality & size" },
  { value: "high", label: "High", desc: "Smallest size, 720p" },
];

export function OptionsPanel({
  metadataOnly,
  onMetadataOnlyChange,
  compressVideo,
  onCompressVideoChange,
  compressionLevel,
  onCompressionLevelChange,
  outputFormat,
  onOutputFormatChange,
}: OptionsPanelProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="rounded-2xl border border-border bg-card p-6 shadow-card"
    >
      <div className="mb-5 flex items-center gap-2">
        <Settings2 className="h-4 w-4 text-violet-400" />
        <h3 className="font-semibold text-foreground">Processing Options</h3>
      </div>

      <div className="space-y-5">
        {/* Metadata Only Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <Label
              htmlFor="metadata-only"
              className="text-sm font-medium text-foreground"
            >
              Remove Metadata Only
            </Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Strip GPS, author, dates — no re-encoding
            </p>
          </div>
          <Switch
            data-ocid="options.switch"
            id="metadata-only"
            checked={metadataOnly}
            onCheckedChange={(checked) => {
              onMetadataOnlyChange(checked);
              if (checked) onCompressVideoChange(false);
              else onCompressVideoChange(true);
            }}
          />
        </div>

        {/* Compress Toggle */}
        <div className="flex items-center justify-between">
          <div>
            <Label
              htmlFor="compress-video"
              className="text-sm font-medium text-foreground"
            >
              Optimize &amp; Compress Video
            </Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Re-encode with H.264 for smaller file size
            </p>
          </div>
          <Switch
            data-ocid="options.switch"
            id="compress-video"
            checked={compressVideo && !metadataOnly}
            disabled={metadataOnly}
            onCheckedChange={(checked) => {
              onCompressVideoChange(checked);
              if (checked) onMetadataOnlyChange(false);
            }}
          />
        </div>

        {/* Compression Level — only when compressing */}
        {compressVideo && !metadataOnly && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Compression Level
              </p>
              <div className="grid grid-cols-3 gap-2">
                {COMPRESSION_LEVELS.map(({ value, label, desc }) => (
                  <button
                    key={value}
                    data-ocid="options.toggle"
                    type="button"
                    onClick={() => onCompressionLevelChange(value)}
                    className={`rounded-lg border p-3 text-left transition-all duration-200 ${
                      compressionLevel === value
                        ? "border-violet-500/60 bg-violet-500/10 shadow-glow"
                        : "border-border hover:border-border/80 hover:bg-muted/50"
                    }`}
                  >
                    <span
                      className={`block text-sm font-semibold ${
                        compressionLevel === value
                          ? "text-violet-300"
                          : "text-foreground"
                      }`}
                    >
                      {label}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Output Format */}
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label className="text-sm font-medium text-foreground">
              Output Format
            </Label>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Container format for the output file
            </p>
          </div>
          <Select
            value={outputFormat}
            onValueChange={(v) => onOutputFormatChange(v as OutputFormat)}
          >
            <SelectTrigger
              data-ocid="options.select"
              className="w-28 border-border bg-muted/50"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mp4">MP4</SelectItem>
              <SelectItem value="mov">MOV</SelectItem>
              <SelectItem value="webm">WebM</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </motion.div>
  );
}
