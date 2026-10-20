"use client";

import React, { useRef, useState } from "react";
import {
  Upload,
  Camera,
  FileText,
  Sparkles,
  Sliders,
  CheckCircle,
  FileCheck,
  RefreshCw,
  FolderOpen,
} from "lucide-react";
import { motion } from "motion/react";
import { SAMPLE_PRESCRIPTIONS } from "@/data/mock-prescriptions";
import { PrescriptionData } from "@/types";

interface PrescriptionUploaderProps {
  onPrescriptionLoaded: (data: PrescriptionData) => void;
  onRunProcessing: () => void;
  isProcessing: boolean;
  activePrescription: PrescriptionData;
}

export function PrescriptionUploader({
  onPrescriptionLoaded,
  onRunProcessing,
  isProcessing,
  activePrescription,
}: PrescriptionUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [sensitivity, setSensitivity] = useState<"standard" | "high" | "strict">("standard");

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const customRx: PrescriptionData = {
        id: `user-rx-${Date.now()}`,
        title: file.name.replace(/\.[^/.]+$/, ""),
        patientReference: "Uploaded Handwritten Document",
        imageUrl: dataUrl,
        date: new Date().toISOString().split("T")[0],
        items: [
          {
            id: `item-${Date.now()}-1`,
            rawText: "Tab. Paracetamol 500mg 1-0-1",
            medicineName: "Paracetamol",
            genericName: "Acetaminophen",
            strength: "500mg",
            dosageForm: "Tablet",
            frequency: "1-0-1 (Twice daily after food)",
            duration: "3 days",
            instructions: "Take when fever exceeds 100°F",
            confidenceScore: 0.91,
            reviewStatus: "unreviewed",
            boundingBox: {
              id: "bb-custom-1",
              x: 15,
              y: 35,
              width: 70,
              height: 12,
              label: "Paracetamol 500mg",
            },
          },
          {
            id: `item-${Date.now()}-2`,
            rawText: "Tab. Pantoprazole 40mg 1-0-0 (a/c)",
            medicineName: "Pantocid",
            genericName: "Pantoprazole Sodium",
            strength: "40mg",
            dosageForm: "Tablet",
            frequency: "1-0-0 (Morning empty stomach)",
            duration: "5 days",
            instructions: "30 min before breakfast",
            confidenceScore: 0.88,
            reviewStatus: "unreviewed",
            boundingBox: {
              id: "bb-custom-2",
              x: 15,
              y: 52,
              width: 65,
              height: 10,
              label: "Pantocid 40mg",
            },
          },
        ],
      };
      onPrescriptionLoaded(customRx);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      {/* Upload Zone Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
              1
            </span>
            <h3 className="text-sm font-semibold text-slate-900">
              Prescription or Medicine Box Intake
            </h3>
          </div>
          <span className="text-[11px] text-slate-500">JPG, PNG, HEIC, WebP</span>
        </div>

        {/* Drag & Drop Surface */}
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`relative mt-4 flex min-h-[170px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all ${
            dragActive
              ? "border-blue-600 bg-blue-50/50 scale-[1.01]"
              : "border-slate-300 bg-slate-50/50 hover:border-slate-400 hover:bg-slate-50"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileInputChange}
          />

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-xs border border-slate-200 text-slate-700 mb-3 group-hover:scale-105 transition-transform">
            <Upload className="h-5 w-5 text-slate-700" />
          </div>

          <p className="text-sm font-semibold text-slate-800">
            Click to browse or drag & drop prescription image
          </p>
          <p className="mt-1 text-xs text-slate-500 max-w-xs">
            Supports doctor handwritten prescriptions, hospital OPD slips, and home medicine box labels.
          </p>

          <div className="mt-3.5 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-2xs">
              <Camera className="h-3 w-3 text-slate-500" /> Camera capture
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 shadow-2xs">
              <FolderOpen className="h-3 w-3 text-slate-500" /> Local device
            </span>
          </div>
        </div>

        {/* 1-Click Preset Samples */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <p className="text-[11px] font-medium text-slate-500 mb-2">
            Or test instantly with clinical samples:
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {SAMPLE_PRESCRIPTIONS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                onClick={() => onPrescriptionLoaded(sample)}
                className={`flex items-start gap-2 rounded-xl border p-2.5 text-left text-xs transition-all ${
                  activePrescription.id === sample.id
                    ? "border-blue-500 bg-blue-50/50 ring-1 ring-blue-500/20"
                    : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                <FileText
                  className={`h-4 w-4 shrink-0 mt-0.5 ${
                    activePrescription.id === sample.id ? "text-blue-600" : "text-slate-400"
                  }`}
                />
                <div className="flex-1 truncate">
                  <span className="font-semibold block truncate text-slate-800">
                    {sample.title}
                  </span>
                  <span className="text-[10px] text-slate-500 truncate block">
                    {sample.patientReference}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* OCR Parameters & Trigger */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sliders className="h-4 w-4 text-slate-700" />
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Recognition Sensitivity
            </h4>
          </div>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 capitalize">
            {sensitivity} mode
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          {(["standard", "high", "strict"] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setSensitivity(mode)}
              className={`rounded-xl border py-2 px-2 text-center font-medium capitalize transition-all ${
                sensitivity === mode
                  ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onRunProcessing}
          disabled={isProcessing}
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 py-3.5 px-4 text-sm font-semibold text-white shadow-md hover:from-slate-800 hover:to-slate-700 active:scale-[0.99] transition-all disabled:opacity-60"
        >
          {isProcessing ? (
            <>
              <RefreshCw className="h-4 w-4 animate-spin text-slate-300" />
              <span>Analyzing Handwriting & Cross-referencing...</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4 text-amber-300" />
              <span>Run AI Neural Extraction</span>
            </>
          )}
        </button>

        <p className="text-[11px] text-center text-slate-400">
          Runs dual-engine VLM OCR + Trigram catalogue matching client-side
        </p>
      </div>
    </div>
  );
}
