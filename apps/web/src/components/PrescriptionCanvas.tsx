"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ZoomIn, ZoomOut, RotateCcw, Maximize2, Sparkles, Layers } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PrescriptionItem } from "@/types";

interface PrescriptionCanvasProps {
  imageUrl: string;
  items: PrescriptionItem[];
  selectedItemId: string | null;
  onSelectItem: (id: string | null) => void;
  title: string;
}

export function PrescriptionCanvas({
  imageUrl,
  items,
  selectedItemId,
  onSelectItem,
  title,
}: PrescriptionCanvasProps) {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showOverlays, setShowOverlays] = useState<boolean>(true);

  const handleZoomIn = () => setZoomLevel((z) => Math.min(z + 0.25, 2.5));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 0.25, 0.75));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <div className="relative flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
      {/* Canvas Top Bar */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-100 bg-slate-50/50 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-200/80 text-slate-700">
            <Layers className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-700">
              Prescription Neural Preview
            </h4>
            <p className="text-[11px] text-slate-500">Interactive bounding box extraction</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowOverlays(!showOverlays)}
            className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
              showOverlays
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{showOverlays ? "Overlays On" : "Overlays Off"}</span>
          </button>

          <div className="h-4 w-px bg-slate-200 mx-1" />

          <button
            type="button"
            onClick={handleZoomOut}
            disabled={zoomLevel <= 0.75}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            title="Zoom Out"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>

          <span className="w-12 text-center text-xs font-medium text-slate-600">
            {Math.round(zoomLevel * 100)}%
          </span>

          <button
            type="button"
            onClick={handleZoomIn}
            disabled={zoomLevel >= 2.5}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            title="Zoom In"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={handleResetZoom}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            title="Reset Zoom"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="relative min-h-[340px] max-h-[520px] w-full overflow-auto bg-slate-900/5 p-4 flex items-center justify-center">
        <motion.div
          animate={{ scale: zoomLevel }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="relative inline-block overflow-hidden rounded-xl bg-white shadow-md transition-shadow origin-center"
        >
          {/* Main Prescription Image */}
          <div className="relative max-h-[480px] w-auto">
            <Image
              src={imageUrl}
              alt={title}
              width={800}
              height={500}
              className="max-h-[440px] w-auto object-contain select-none"
              priority
            />

            {/* Bounding Box Overlays */}
            {showOverlays && (
              <div className="absolute inset-0 pointer-events-auto">
                {items.map((item) => {
                  if (!item.boundingBox) return null;
                  const isSelected = selectedItemId === item.id;
                  const isHigh = item.confidenceScore >= 0.85;
                  const isMid = item.confidenceScore >= 0.6 && item.confidenceScore < 0.85;

                  const borderColor = isSelected
                    ? "border-blue-600 ring-4 ring-blue-500/20"
                    : isHigh
                    ? "border-emerald-500/80 bg-emerald-500/10 hover:bg-emerald-500/20"
                    : isMid
                    ? "border-amber-500/80 bg-amber-500/10 hover:bg-amber-500/20"
                    : "border-rose-500/80 bg-rose-500/10 hover:bg-rose-500/20";

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => onSelectItem(isSelected ? null : item.id)}
                      style={{
                        left: `${item.boundingBox.x}%`,
                        top: `${item.boundingBox.y}%`,
                        width: `${item.boundingBox.width}%`,
                        height: `${item.boundingBox.height}%`,
                      }}
                      className={`absolute cursor-pointer rounded-md border-2 transition-all ${borderColor}`}
                      title={`${item.medicineName} (${Math.round(item.confidenceScore * 100)}%)`}
                    >
                      <span
                        className={`absolute -top-3 left-1 rounded px-1.5 py-0.5 text-[9px] font-bold text-white shadow-xs ${
                          isSelected
                            ? "bg-blue-600"
                            : isHigh
                            ? "bg-emerald-600"
                            : isMid
                            ? "bg-amber-600"
                            : "bg-rose-600"
                        }`}
                      >
                        {item.medicineName} {Math.round(item.confidenceScore * 100)}%
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Canvas Footnote */}
      <div className="flex items-center justify-between border-t border-slate-100 bg-white px-4 py-2 text-[11px] text-slate-500">
        <span>Click on any bounding box above to focus and review that item</span>
        <span className="font-medium text-slate-700">
          {items.length} detected items ({items.filter((i) => i.reviewStatus === "confirmed").length} confirmed)
        </span>
      </div>
    </div>
  );
}
