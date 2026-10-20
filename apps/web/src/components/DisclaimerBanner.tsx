"use client";

import React from "react";
import { AlertTriangle, ShieldCheck, FileCheck, Stethoscope } from "lucide-react";
import { motion } from "motion/react";
import { AnimatedBadge } from "@/components/motion/animated-badge";

export function DisclaimerBanner() {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      className="mt-8 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/70 via-white to-amber-50/40 p-5 md:p-6 shadow-xs"
      aria-label="Medical Disclaimer & Safety Protocol"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-start">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 ring-4 ring-amber-50">
          <AlertTriangle className="h-5 w-5" />
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              Mandatory Medical & AI Transcription Disclaimer
            </h3>
            <AnimatedBadge status="warning" size="sm">
              Not 100% Recognized
            </AnimatedBadge>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            <strong>Sanchai (Rx Reader) is an AI-assisted organization tool</strong> designed to assist reading and cataloging handwriting.
            Neural transcription is <span className="font-semibold text-amber-900 underline decoration-amber-400 decoration-2 underline-offset-2">NOT 100% accurate or guaranteed</span>.
            Handwritten symbols, chemical suffixes, decimal dosage values (e.g., 0.5mg vs 5mg), and abbreviations can be ambiguous or misidentified.
          </p>

          <div className="grid grid-cols-1 gap-2.5 pt-2 sm:grid-cols-3">
            <div className="flex items-start gap-2 rounded-xl bg-white/80 p-2.5 border border-slate-200/60 shadow-2xs">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
              <div className="text-xs text-slate-600">
                <strong className="block text-slate-800">Always Verify Physical Rx</strong>
                Present the original paper prescription to a licensed pharmacist or doctor.
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-white/80 p-2.5 border border-slate-200/60 shadow-2xs">
              <FileCheck className="h-4 w-4 shrink-0 text-amber-600 mt-0.5" />
              <div className="text-xs text-slate-600">
                <strong className="block text-slate-800">Review Uncertainty Flags</strong>
                Items flagged with &quot;Review needed&quot; or &quot;Unclear&quot; must be manually validated.
              </div>
            </div>

            <div className="flex items-start gap-2 rounded-xl bg-white/80 p-2.5 border border-slate-200/60 shadow-2xs">
              <Stethoscope className="h-4 w-4 shrink-0 text-indigo-600 mt-0.5" />
              <div className="text-xs text-slate-600">
                <strong className="block text-slate-800">No Clinical Treatment Advice</strong>
                This system does not recommend substitutions, doses, or alterations of any course.
              </div>
            </div>
          </div>

          <div className="pt-2 text-xs text-slate-500">
            *In compliance with Nepal Health Care Information Guidelines and WHO digital health standards: software transcription assists transcription only; patient medication safety rests upon clinical evaluation by registered medical practitioners.
          </div>
        </div>
      </div>
    </motion.section>
  );
}
