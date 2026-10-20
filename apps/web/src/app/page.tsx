"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Activity,
  Package,
  Shield,
  FileText,
  Printer,
  Sparkles,
  Download,
  AlertCircle,
  CheckCircle2,
  Lock,
  ChevronRight,
  Info,
} from "lucide-react";
import { motion } from "motion/react";
import { SAMPLE_PRESCRIPTIONS, INITIAL_HOME_INVENTORY, computeMedicineMatches } from "@/data/mock-prescriptions";
import { PrescriptionData, PrescriptionItem, InventoryItem } from "@/types";
import { PrescriptionCanvas } from "@/components/PrescriptionCanvas";
import { ExtractedMedicinesList } from "@/components/ExtractedMedicinesList";
import { PrescriptionUploader } from "@/components/PrescriptionUploader";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { HomeInventoryDrawer } from "@/components/HomeInventoryDrawer";
import { AnimatedBadge } from "@/components/motion/animated-badge";

export default function SanchaiStudioPage() {
  const [prescription, setPrescription] = useState<PrescriptionData>(SAMPLE_PRESCRIPTIONS[0]);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_HOME_INVENTORY);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isInventoryOpen, setIsInventoryOpen] = useState<boolean>(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Compute live matches between prescription items and home inventory
  const matches = computeMedicineMatches(prescription.items, inventory);

  const handleUpdateItem = (updated: PrescriptionItem) => {
    setPrescription((prev) => ({
      ...prev,
      items: prev.items.map((i) => (i.id === updated.id ? updated : i)),
    }));
    showToast(`Updated "${updated.medicineName}"`);
  };

  const handleConfirmItem = (id: string) => {
    setPrescription((prev) => ({
      ...prev,
      items: prev.items.map((i) =>
        i.id === id
          ? {
              ...i,
              reviewStatus: i.reviewStatus === "confirmed" ? "unreviewed" : "confirmed",
            }
          : i
      ),
    }));
  };

  const handleAddInventoryItem = (item: Omit<InventoryItem, "id">) => {
    const newItem: InventoryItem = {
      ...item,
      id: `inv-${Date.now()}`,
    };
    setInventory((prev) => [newItem, ...prev]);
    showToast(`Added "${item.name}" to home cabinet`);
  };

  const handleRemoveInventoryItem = (id: string) => {
    setInventory((prev) => prev.filter((i) => i.id !== id));
    showToast("Item removed from home cabinet");
  };

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleRunProcessing = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      showToast("Handwriting neural analysis complete");
    }, 1200);
  };

  const confirmedCount = prescription.items.filter(
    (i) => i.reviewStatus === "confirmed" || i.reviewStatus === "edited"
  ).length;

  const exactMatchCount = matches.filter((m) => m.matchStatus === "exact_match").length;

  return (
    <div className="min-h-screen flex flex-col bg-[#fafbfc]">
      {/* Top Notification Toast */}
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 right-4 z-50 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl flex items-center gap-2 border border-slate-800"
        >
          <Sparkles className="h-4 w-4 text-emerald-400" />
          <span>{notification}</span>
        </motion.div>
      )}

      {/* Main Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo & Platform Info */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-xs">
                <Activity className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-slate-900">
                  SANCHAI
                </span>
                <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
                  Rx Reader & Medicine Matcher
                </span>
              </div>
            </Link>

            <span className="hidden md:inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-700 ml-2">
              Nepal DDA Formulary v2.4
            </span>
          </div>

          {/* Center search / quick stats */}
          <div className="hidden lg:flex items-center gap-4 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 rounded-full bg-slate-100/80 px-3 py-1.5 border border-slate-200/60">
              <Lock className="h-3 w-3 text-emerald-600" />
              <span>Anonymous Local Workspace</span>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setIsInventoryOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:border-slate-300 transition-all"
            >
              <Package className="h-4 w-4 text-indigo-600" />
              <span>Home Cabinet</span>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700">
                {inventory.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              title="Print verified transcription"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Body */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Breadcrumb & Title Bar */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1">
              <span>Home</span>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <span>Clinical Tools</span>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <span className="font-semibold text-slate-800">Prescription Studio</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Prescription Scanner & Home Matcher
            </h1>
            <p className="mt-1 text-xs text-slate-600 max-w-2xl">
              Photographed handwritten prescription intake with bounding box verification and automatic home medicine inventory matching.
            </p>
          </div>

          {/* Quick Metrics Badge Group */}
          <div className="flex flex-wrap items-center gap-2 pt-2 sm:pt-0">
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs shadow-2xs">
              <span className="text-slate-500">Verified:</span>
              <strong className="text-slate-900">
                {confirmedCount} / {prescription.items.length}
              </strong>
            </div>

            <div className="flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50/60 px-3 py-1.5 text-xs text-emerald-900 shadow-2xs">
              <span className="text-emerald-700">At Home:</span>
              <strong className="text-emerald-900">
                {exactMatchCount} exact match{exactMatchCount === 1 ? "" : "es"}
              </strong>
            </div>
          </div>
        </div>

        {/* Studio Grid: Left Intake & Right Visualizer */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left Column: Intake & Parameters (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <PrescriptionUploader
              onPrescriptionLoaded={(rx) => {
                setPrescription(rx);
                setSelectedItemId(null);
                showToast(`Loaded "${rx.title}"`);
              }}
              onRunProcessing={handleRunProcessing}
              isProcessing={isProcessing}
              activePrescription={prescription}
            />

            {/* Quick Tips / Workflow Checklist */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs text-xs space-y-3">
              <div className="flex items-center gap-2">
                <Info className="h-4 w-4 text-slate-700" />
                <h4 className="font-semibold text-slate-900 uppercase tracking-wider text-[11px]">
                  How Sanchai Protects Your Medication Safety
                </h4>
              </div>

              <ul className="space-y-2 text-slate-600 text-[11px] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 mt-1 shrink-0" />
                  <span>
                    <strong>Uncertainty Highlighting:</strong> Items with low confidence are highlighted in amber and red so they cannot be missed.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-1 shrink-0" />
                  <span>
                    <strong>Strength Safeguard:</strong> If you have 250mg at home but the prescription specifies 500mg, Sanchai alerts you to prevent accidental under/over-dosing.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-500 mt-1 shrink-0" />
                  <span>
                    <strong>Zero Account Obligation:</strong> Your medical records remain private on your device without creating accounts or logins.
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Right Column: Visualizer, Extracted Results, and Mandatory Disclaimer (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            {/* Visualizer Canvas */}
            <PrescriptionCanvas
              imageUrl={prescription.imageUrl}
              items={prescription.items}
              selectedItemId={selectedItemId}
              onSelectItem={setSelectedItemId}
              title={prescription.title}
            />

            {/* Extracted Medicines Report Header */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                    2
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      Extracted Medications & Home Match Status
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Verify transcription before saving or consulting pharmacist
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">
                    {confirmedCount} of {prescription.items.length} confirmed
                  </span>
                </div>
              </div>

              {/* Items List */}
              <div className="mt-4">
                <ExtractedMedicinesList
                  items={prescription.items}
                  matches={matches}
                  selectedItemId={selectedItemId}
                  onSelectItem={setSelectedItemId}
                  onUpdateItem={handleUpdateItem}
                  onConfirmItem={handleConfirmItem}
                />
              </div>

              {/* Action Footer for Report */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                <span className="text-slate-500">
                  Patient Reference: <strong>{prescription.patientReference || "Anonymous"}</strong>
                </span>

                <button
                  type="button"
                  onClick={() => {
                    const dataStr =
                      "data:text/json;charset=utf-8," +
                      encodeURIComponent(JSON.stringify(prescription, null, 2));
                    const downloadAnchor = document.createElement("a");
                    downloadAnchor.setAttribute("href", dataStr);
                    downloadAnchor.setAttribute("download", `sanchai-rx-${prescription.id}.json`);
                    document.body.appendChild(downloadAnchor);
                    downloadAnchor.click();
                    downloadAnchor.remove();
                    showToast("Downloaded verified prescription transcript");
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 shadow-2xs"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export JSON</span>
                </button>
              </div>
            </div>

            {/* MANDATORY MEDICAL DISCLAIMER: Positioned prominently below the report/results */}
            <DisclaimerBanner />
          </div>
        </div>
      </main>

      {/* Home Medicine Cabinet Drawer */}
      <HomeInventoryDrawer
        inventory={inventory}
        onAddInventoryItem={handleAddInventoryItem}
        onRemoveInventoryItem={handleRemoveInventoryItem}
        isOpen={isInventoryOpen}
        onClose={() => setIsInventoryOpen(false)}
      />

      {/* Clean Modern Footer */}
      <footer className="mt-16 border-t border-slate-200 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center md:text-left">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Activity className="h-4 w-4 text-emerald-600" />
                <span className="font-bold text-slate-900 text-sm">SANCHAI</span>
                <span className="text-xs text-slate-400">|</span>
                <span className="text-xs text-slate-500">Rx Reader & Home Medicine Matcher</span>
              </div>
              <p className="text-xs text-slate-500 max-w-md">
                Assisting patients, caregivers, and community healthcare workers across Nepal in deciphering handwritten prescriptions and cataloging household medicine drawers safely.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
              <span className="hover:text-slate-900 cursor-pointer">Privacy Guarantee</span>
              <span className="hover:text-slate-900 cursor-pointer">Safety Guidelines</span>
              <span className="hover:text-slate-900 cursor-pointer">DDA Nepal Catalogue</span>
              <span className="hover:text-slate-900 cursor-pointer">Pharmacist Verification Protocol</span>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-2">
            <div>
              &copy; 2026 Sanchai Medical Technologies. Built in Nepal for healthcare accessibility.
            </div>
            <div>
              Software transcription only. Not medical advice. Always confirm with a certified practitioner.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
