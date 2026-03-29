import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

export type CompressionLevel = "low" | "medium" | "high";
export type OutputFormat = "mp4" | "mov" | "webm";

export interface ProcessOptions {
  metadataOnly: boolean;
  compressVideo: boolean;
  compressionLevel: CompressionLevel;
  outputFormat: OutputFormat;
}

export interface ProcessResult {
  blob: Blob;
  filename: string;
}

const CRF_MAP: Record<CompressionLevel, number> = {
  low: 18,
  medium: 23,
  high: 28,
};

const MIME_MAP: Record<OutputFormat, string> = {
  mp4: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
};

let ffmpegInstance: FFmpeg | null = null;
let progressHandler: ((event: { progress: number }) => void) | null = null;

export function getFFmpeg(): FFmpeg {
  if (!ffmpegInstance) {
    ffmpegInstance = new FFmpeg();
  }
  return ffmpegInstance;
}

export async function loadFFmpeg(
  onProgress: (progress: number) => void,
): Promise<FFmpeg> {
  const ffmpeg = getFFmpeg();

  if (!ffmpeg.loaded) {
    onProgress(10);
    const baseURL = "https://unpkg.com/@ffmpeg/core-mt@0.12.10/dist/esm";
    onProgress(20);
    const [coreURL, wasmURL, workerURL] = await Promise.all([
      toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
      toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
      toBlobURL(`${baseURL}/ffmpeg-core.worker.js`, "text/javascript"),
    ]);
    onProgress(80);
    await ffmpeg.load({ coreURL, wasmURL, workerURL });
    onProgress(100);
  } else {
    onProgress(100);
  }

  return ffmpeg;
}

export async function processVideo(
  file: File,
  options: ProcessOptions,
  onLoadProgress: (progress: number) => void,
  onProcessProgress: (progress: number) => void,
): Promise<ProcessResult> {
  const ffmpeg = await loadFFmpeg(onLoadProgress);

  // Remove old progress listener and attach fresh one
  if (progressHandler) {
    ffmpeg.off("progress", progressHandler);
  }
  progressHandler = ({ progress }) => {
    const clamped = Math.max(0, Math.min(100, Math.round(progress * 100)));
    onProcessProgress(clamped);
  };
  ffmpeg.on("progress", progressHandler);

  const inputExt = file.name.split(".").pop()?.toLowerCase() || "mp4";
  const inputFilename = `input.${inputExt}`;
  const outputFilename = `output.${options.outputFormat}`;

  await ffmpeg.writeFile(inputFilename, await fetchFile(file));

  // Use all available CPU threads
  const threads = Math.min(navigator.hardwareConcurrency || 4, 16);

  const args: string[] = ["-i", inputFilename];

  // Strip all metadata
  args.push("-map_metadata", "-1", "-map_chapters", "-1");

  // Determine encoding strategy
  const shouldCompress = options.compressVideo && !options.metadataOnly;

  if (!shouldCompress) {
    // No re-encode — copy streams (metadata-only strip or compression disabled)
    args.push("-c", "copy");
  } else {
    const crf = CRF_MAP[options.compressionLevel];

    if (options.outputFormat === "webm") {
      // vp9 doesn't support ultrafast; use speed=8 (fastest) + deadline=realtime
      args.push("-c:v", "libvpx-vp9", "-crf", String(crf), "-b:v", "0");
      args.push("-deadline", "realtime", "-cpu-used", "8");
      args.push("-row-mt", "1", "-threads", String(threads));
      args.push("-c:a", "libopus");
    } else {
      args.push("-c:v", "libx264", "-crf", String(crf));
      args.push("-preset", "ultrafast", "-tune", "zerolatency");
      args.push("-threads", String(threads));
      args.push("-c:a", "aac");
    }

    if (options.compressionLevel === "high") {
      args.push("-vf", "scale=-2:720");
    }
  }

  args.push("-y", outputFilename);

  await ffmpeg.exec(args);

  const data = await ffmpeg.readFile(outputFilename);
  let blobPart: ArrayBuffer;
  if (data instanceof Uint8Array) {
    blobPart = data.buffer.slice(
      data.byteOffset,
      data.byteOffset + data.byteLength,
    ) as ArrayBuffer;
  } else {
    const encoded = new TextEncoder().encode(data as string);
    blobPart = encoded.buffer.slice(0) as ArrayBuffer;
  }
  const blob = new Blob([blobPart], { type: MIME_MAP[options.outputFormat] });

  // Clean up virtual FS
  try {
    await ffmpeg.deleteFile(inputFilename);
    await ffmpeg.deleteFile(outputFilename);
  } catch {
    // Ignore cleanup errors
  }

  const baseName = file.name.replace(/\.[^.]+$/, "");
  const filename = `${baseName}_optimized.${options.outputFormat}`;

  return { blob, filename };
}

export function terminateFFmpeg(): void {
  if (ffmpegInstance) {
    try {
      ffmpegInstance.terminate();
    } catch {
      // ignore
    }
    ffmpegInstance = null;
    progressHandler = null;
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  if (h > 0)
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}
