import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  HardDriveDownload,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";

const FEATURES = [
  { icon: ShieldCheck, text: "100% Private – Runs in Your Browser" },
  { icon: HardDriveDownload, text: "No Upload Required" },
  { icon: Zap, text: "Fast Compression with Minimal Quality Loss" },
  { icon: CheckCircle2, text: "One-Click Metadata Removal" },
];

interface HeroSectionProps {
  onUploadClick: () => void;
}

export function HeroSection({ onUploadClick }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden hero-gradient py-24 md:py-32">
      {/* Decorative orbs */}
      <div
        className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full opacity-30"
        style={{
          background:
            "radial-gradient(circle, oklch(0.62 0.19 295 / 0.6), transparent 70%)",
        }}
      />
      <div
        className="pointer-events-none absolute -right-16 bottom-0 h-64 w-64 rounded-full opacity-20"
        style={{
          background:
            "radial-gradient(circle, oklch(0.82 0.15 200 / 0.5), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        >
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/70 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-green-400" />
            100% Browser-Based Processing
          </div>

          {/* Main heading */}
          <h1 className="mb-3 text-5xl font-extrabold leading-tight tracking-tight text-white md:text-6xl">
            Video Optimizer
          </h1>
          <p className="mb-8 text-lg font-medium text-white/70 md:text-xl">
            Privacy Cleaner for Videos – Remove Metadata &amp; Compress Files
            Instantly
          </p>

          {/* CTA */}
          <Button
            data-ocid="hero.primary_button"
            onClick={onUploadClick}
            size="lg"
            className="accent-gradient mb-12 rounded-full border-0 px-8 py-6 text-base font-semibold text-white shadow-glow transition-all duration-300 hover:scale-105 hover:shadow-glow"
          >
            Upload Video
          </Button>
        </motion.div>

        {/* Feature bullets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
          className="mx-auto grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {FEATURES.map(({ icon: Icon, text }) => (
            <div
              key={text}
              className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-left backdrop-blur-sm"
            >
              <Icon className="h-4 w-4 shrink-0 text-violet-300" />
              <span className="text-sm text-white/80">{text}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
