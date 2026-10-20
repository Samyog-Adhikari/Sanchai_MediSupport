"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Edit3,
  AlertCircle,
  HelpCircle,
  Pill,
  Clock,
  Calendar,
  Home,
  Check,
  X,
  ExternalLink,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { PrescriptionItem, MedicineMatch } from "@/types";
import { AnimatedBadge } from "@/components/motion/animated-badge";
import { formatConfidence } from "@/lib/utils";

interface ExtractedMedicinesListProps {
  items: PrescriptionItem[];
  matches: MedicineMatch[];
  selectedItemId: string | null;
  onSelectItem: (id: string | null) => void;
  onUpdateItem: (updated: PrescriptionItem) => void;
  onConfirmItem: (id: string) => void;
}

export function ExtractedMedicinesList({
  items,
  matches,
  selectedItemId,
  onSelectItem,
  onUpdateItem,
  onConfirmItem,
}: ExtractedMedicinesListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<PrescriptionItem>>({});

  const startEdit = (item: PrescriptionItem) => {
    setEditingId(item.id);
    setEditForm({ ...item });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = (id: string) => {
    const original = items.find((i) => i.id === id);
    if (!original) return;
    onUpdateItem({
      ...original,
      ...editForm,
      reviewStatus: "edited",
    });
    setEditingId(null);
    setEditForm({});
  };

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const isSelected = selectedItemId === item.id;
        const isEditing = editingId === item.id;
        const match = matches.find((m) => m.prescriptionItemId === item.id);
        const conf = formatConfidence(item.confidenceScore);

        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.25 }}
            onClick={() => onSelectItem(isSelected ? null : item.id)}
            className={`group relative rounded-2xl border bg-white p-4 transition-all duration-200 cursor-pointer ${
              isSelected
                ? "border-blue-500 shadow-md ring-2 ring-blue-500/10"
                : "border-slate-200/80 hover:border-slate-300 hover:shadow-xs"
            }`}
          >
            {/* Header: Medicine Name & Confidence */}
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                  {index + 1}
                </span>

                <div>
                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editForm.medicineName || ""}
                        onChange={(e) =>
                          setEditForm({ ...editForm, medicineName: e.target.value })
                        }
                        placeholder="Brand Name"
                        className="rounded-lg border border-slate-300 px-2 py-1 text-sm font-semibold text-slate-900 focus:border-blue-500 focus:outline-hidden"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <input
                        type="text"
                        value={editForm.strength || ""}
                        onChange={(e) =>
                          setEditForm({ ...editForm, strength: e.target.value })
                        }
                        placeholder="Strength (e.g. 500mg)"
                        className="w-28 rounded-lg border border-slate-300 px-2 py-1 text-sm text-slate-900 focus:border-blue-500 focus:outline-hidden"
                        onClick={(e) => e.stopPropagation()}
                      />
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-2">
                      <h4 className="text-base font-semibold text-slate-900">
                        {item.medicineName}
                      </h4>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {item.strength}
                      </span>
                    </div>
                  )}

                  <p className="text-xs text-slate-500">
                    Generic: <span className="font-medium text-slate-700">{item.genericName}</span> ({item.dosageForm})
                  </p>
                </div>
              </div>

              {/* Status and Actions */}
              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <AnimatedBadge
                  status={
                    conf.label === "High"
                      ? "success"
                      : conf.label === "Review needed"
                      ? "warning"
                      : "danger"
                  }
                  size="sm"
                >
                  {conf.label} ({Math.round(item.confidenceScore * 100)}%)
                </AnimatedBadge>

                {isEditing ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => saveEdit(item.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs"
                      title="Save edits"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                      title="Cancel"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 opacity-80 group-hover:opacity-100 transition-opacity"
                      title="Edit transcription"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onConfirmItem(item.id)}
                      className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                        item.reviewStatus === "confirmed" || item.reviewStatus === "edited"
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-900 text-white hover:bg-slate-800"
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>
                        {item.reviewStatus === "confirmed"
                          ? "Verified"
                          : item.reviewStatus === "edited"
                          ? "Edited & Verified"
                          : "Verify Item"}
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Dosage & Schedule Row */}
            <div className="mt-3 flex flex-wrap items-center gap-y-1.5 gap-x-4 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  Frequency: <strong>{item.frequency}</strong>
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                <span>
                  Duration: <strong>{item.duration}</strong>
                </span>
              </div>

              {item.instructions && (
                <div className="text-[11px] text-slate-500 italic">
                  Note: &quot;{item.instructions}&quot;
                </div>
              )}
            </div>

            {/* Home Medicine Matching Card */}
            {match && (
              <div
                className={`mt-2.5 rounded-xl border p-2.5 text-xs ${
                  match.matchStatus === "exact_match"
                    ? "border-emerald-200 bg-emerald-50/60 text-emerald-900"
                    : match.matchStatus === "strength_mismatch"
                    ? "border-amber-200 bg-amber-50/60 text-amber-900"
                    : "border-slate-200/80 bg-slate-50/60 text-slate-600"
                }`}
              >
                <div className="flex items-start gap-2">
                  <Home
                    className={`h-4 w-4 shrink-0 mt-0.5 ${
                      match.matchStatus === "exact_match"
                        ? "text-emerald-600"
                        : match.matchStatus === "strength_mismatch"
                        ? "text-amber-600"
                        : "text-slate-400"
                    }`}
                  />
                  <div className="flex-1">
                    <span className="font-semibold block">
                      {match.matchStatus === "exact_match"
                        ? "Exact Match in Home Medicine Cabinet"
                        : match.matchStatus === "strength_mismatch"
                        ? "Strength Mismatch Alert"
                        : "Not Found in Home Cabinet"}
                    </span>
                    <p className="mt-0.5 text-[11px] leading-relaxed">
                      {match.explanation}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}
