"use client";

import React, { useState } from "react";
import {
  Package,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Search,
  Calendar,
  X,
  Sparkles,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { InventoryItem } from "@/types";
import { AnimatedBadge } from "@/components/motion/animated-badge";

interface HomeInventoryDrawerProps {
  inventory: InventoryItem[];
  onAddInventoryItem: (item: Omit<InventoryItem, "id">) => void;
  onRemoveInventoryItem: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function HomeInventoryDrawer({
  inventory,
  onAddInventoryItem,
  onRemoveInventoryItem,
  isOpen,
  onClose,
}: HomeInventoryDrawerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    genericName: "",
    strength: "",
    dosageForm: "Tablet",
    quantityRemaining: 10,
    expiryDate: "2027-01-01",
    notes: "",
  });

  const filtered = inventory.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.genericName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name || !newItem.strength) return;
    onAddInventoryItem(newItem);
    setNewItem({
      name: "",
      genericName: "",
      strength: "",
      dosageForm: "Tablet",
      quantityRemaining: 10,
      expiryDate: "2027-01-01",
      notes: "",
    });
    setIsAdding(false);
  };

  const isExpired = (dateStr: string) => {
    return new Date(dateStr) < new Date();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-3xl bg-white shadow-2xl border border-slate-200/90 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 ring-4 ring-indigo-50/50">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Home Medicine Cabinet
              </h3>
              <p className="text-xs text-slate-500">
                Medicines at home checked against your prescriptions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Search & Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search home medicines (e.g. Paracetamol, Cetriz)..."
              className="w-full rounded-xl border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:outline-hidden"
            />
          </div>

          <button
            type="button"
            onClick={() => setIsAdding(!isAdding)}
            className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>{isAdding ? "Close Form" : "Add Medicine"}</span>
          </button>
        </div>

        {/* Add Item Form */}
        <AnimatePresence>
          {isAdding && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onSubmit={handleSubmit}
              className="border-b border-indigo-100 bg-indigo-50/40 p-4 space-y-3 overflow-hidden text-xs"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700">Brand Name</label>
                  <input
                    required
                    type="text"
                    value={newItem.name}
                    onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                    placeholder="e.g. Paracetamol"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700">Generic Name</label>
                  <input
                    type="text"
                    value={newItem.genericName}
                    onChange={(e) => setNewItem({ ...newItem, genericName: e.target.value })}
                    placeholder="e.g. Acetaminophen"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700">Strength</label>
                  <input
                    required
                    type="text"
                    value={newItem.strength}
                    onChange={(e) => setNewItem({ ...newItem, strength: e.target.value })}
                    placeholder="e.g. 500mg"
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-slate-700">Dosage Form</label>
                  <select
                    value={newItem.dosageForm}
                    onChange={(e) => setNewItem({ ...newItem, dosageForm: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                  >
                    <option value="Tablet">Tablet</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Ointment">Ointment</option>
                    <option value="Drops">Drops</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700">Qty Remaining</label>
                  <input
                    type="number"
                    min="1"
                    value={newItem.quantityRemaining}
                    onChange={(e) =>
                      setNewItem({ ...newItem, quantityRemaining: parseInt(e.target.value) || 0 })
                    }
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-700">Expiry Date</label>
                  <input
                    type="date"
                    value={newItem.expiryDate}
                    onChange={(e) => setNewItem({ ...newItem, expiryDate: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                >
                  Save to Cabinet
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 max-h-[460px]">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No medicines found in home cabinet matching your search.
            </div>
          ) : (
            filtered.map((item) => {
              const expired = isExpired(item.expiryDate);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-3 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900 text-sm">{item.name}</span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {item.strength}
                      </span>
                      <span className="text-xs text-slate-500">({item.dosageForm})</span>
                    </div>

                    <p className="text-xs text-slate-500">
                      Generic: <strong className="text-slate-700">{item.genericName || "—"}</strong>
                    </p>

                    <div className="flex items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                      <span>Stock: <strong>{item.quantityRemaining} units</strong></span>
                      <span>•</span>
                      <span className={expired ? "text-rose-600 font-semibold" : ""}>
                        Exp: {item.expiryDate} {expired && "(EXPIRED)"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {expired ? (
                      <AnimatedBadge status="danger" size="sm">
                        Expired
                      </AnimatedBadge>
                    ) : (
                      <AnimatedBadge status="success" size="sm">
                        Active Stock
                      </AnimatedBadge>
                    )}

                    <button
                      type="button"
                      onClick={() => onRemoveInventoryItem(item.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors"
                      title="Remove from inventory"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-6 py-3 text-xs text-slate-500">
          <span>{inventory.length} total medicines tracked locally</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-1.5 font-medium text-white hover:bg-slate-800"
          >
            Done
          </button>
        </div>
      </motion.div>
    </div>
  );
}
