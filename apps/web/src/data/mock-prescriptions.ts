import { PrescriptionData, InventoryItem, MedicineMatch } from "@/types";

export const INITIAL_HOME_INVENTORY: InventoryItem[] = [
  {
    id: "inv-1",
    name: "Cetriz",
    genericName: "Cetirizine Hydrochloride",
    strength: "10mg",
    dosageForm: "Tablet",
    quantityRemaining: 18,
    expiryDate: "2027-08-30",
    notes: "Home first-aid drawer",
  },
  {
    id: "inv-2",
    name: "Pantocid",
    genericName: "Pantoprazole Sodium",
    strength: "40mg",
    dosageForm: "Tablet",
    quantityRemaining: 10,
    expiryDate: "2026-12-15",
    notes: "Take before breakfast",
  },
  {
    id: "inv-3",
    name: "Calpol",
    genericName: "Paracetamol",
    strength: "250mg/5ml",
    dosageForm: "Syrup",
    quantityRemaining: 1,
    expiryDate: "2026-05-10",
    notes: "Pediatric suspension - low strength",
  },
  {
    id: "inv-4",
    name: "Flexon",
    genericName: "Ibuprofen + Paracetamol",
    strength: "400mg + 325mg",
    dosageForm: "Tablet",
    quantityRemaining: 6,
    expiryDate: "2027-02-28",
    notes: "Pain relief",
  },
  {
    id: "inv-5",
    name: "Azithral",
    genericName: "Azithromycin",
    strength: "500mg",
    dosageForm: "Tablet",
    quantityRemaining: 3,
    expiryDate: "2025-11-20", // Expired
    notes: "Old leftover antibiotic course",
  },
];

export const SAMPLE_PRESCRIPTIONS: PrescriptionData[] = [
  {
    id: "sample-rx-1",
    title: "OPD Prescription - Acute Upper Respiratory Infection",
    patientReference: "Male, 34 yrs (Kathmandu OPD)",
    doctorSpecialty: "General Medicine / Pulmonology",
    date: "2026-10-14",
    imageUrl: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&q=80&w=1200",
    items: [
      {
        id: "item-1",
        rawText: "Tab. Amoxyclav 625mg  1-0-1  x 5d  (p/c)",
        medicineName: "Amoxyclav",
        genericName: "Amoxicillin + Clavulanic Acid",
        strength: "625mg",
        dosageForm: "Tablet",
        frequency: "1-0-1 (Twice daily after meals)",
        duration: "5 days",
        instructions: "Take with full glass of water after food",
        confidenceScore: 0.94,
        reviewStatus: "unreviewed",
        boundingBox: {
          id: "bb-1",
          x: 12,
          y: 28,
          width: 76,
          height: 10,
          label: "Amoxyclav 625mg",
        },
      },
      {
        id: "item-2",
        rawText: "Tab. Pantop 40mg  1-0-0  x 5d  (a/c)",
        medicineName: "Pantop",
        genericName: "Pantoprazole Sodium",
        strength: "40mg",
        dosageForm: "Tablet",
        frequency: "1-0-0 (Once daily morning before food)",
        duration: "5 days",
        instructions: "Empty stomach 30 mins before breakfast",
        confidenceScore: 0.89,
        reviewStatus: "confirmed",
        boundingBox: {
          id: "bb-2",
          x: 12,
          y: 40,
          width: 68,
          height: 9,
          label: "Pantop 40mg",
        },
      },
      {
        id: "item-3",
        rawText: "Tab. Cetriz 10mg  0-0-1  x 5d  (h/s)",
        medicineName: "Cetriz",
        genericName: "Cetirizine Hydrochloride",
        strength: "10mg",
        dosageForm: "Tablet",
        frequency: "0-0-1 (Once daily at bedtime)",
        duration: "5 days",
        instructions: "May cause drowsiness",
        confidenceScore: 0.72,
        reviewStatus: "unreviewed",
        boundingBox: {
          id: "bb-3",
          x: 12,
          y: 51,
          width: 64,
          height: 9,
          label: "Cetriz 10mg",
        },
      },
      {
        id: "item-4",
        rawText: "Syp. Ascoril-D  2 tsp  TDS  x 4d",
        medicineName: "Ascoril-D",
        genericName: "Dextromethorphan + Phenylephrine + Chlorpheniramine",
        strength: "100ml Syrup",
        dosageForm: "Syrup",
        frequency: "2 tsp Three times daily",
        duration: "4 days",
        instructions: "Shake well before use",
        confidenceScore: 0.48, // Unclear / needs review
        reviewStatus: "unreviewed",
        boundingBox: {
          id: "bb-4",
          x: 12,
          y: 63,
          width: 72,
          height: 11,
          label: "Ascoril-D (Needs Review)",
        },
      },
    ],
  },
  {
    id: "sample-rx-2",
    title: "Cardiometabolic Prescription - Follow Up",
    patientReference: "Female, 58 yrs (Patan Hospital)",
    doctorSpecialty: "Endocrinology & Cardiology",
    date: "2026-10-18",
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=1200",
    items: [
      {
        id: "item-201",
        rawText: "Tab. Metformin 500mg  1-0-1  (p/c)",
        medicineName: "Metformin",
        genericName: "Metformin Hydrochloride",
        strength: "500mg",
        dosageForm: "Tablet",
        frequency: "1-0-1 (Twice daily with meals)",
        duration: "30 days",
        instructions: "Swallow whole during or after meals",
        confidenceScore: 0.97,
        reviewStatus: "confirmed",
        boundingBox: {
          id: "bb-201",
          x: 10,
          y: 32,
          width: 74,
          height: 10,
          label: "Metformin 500mg",
        },
      },
      {
        id: "item-202",
        rawText: "Tab. Telma 40mg  1-0-0  x 30d",
        medicineName: "Telma",
        genericName: "Telmisartan",
        strength: "40mg",
        dosageForm: "Tablet",
        frequency: "1-0-0 (Once daily morning)",
        duration: "30 days",
        instructions: "Regular BP monitoring advised",
        confidenceScore: 0.81,
        reviewStatus: "unreviewed",
        boundingBox: {
          id: "bb-202",
          x: 10,
          y: 44,
          width: 65,
          height: 9,
          label: "Telma 40mg",
        },
      },
      {
        id: "item-203",
        rawText: "Tab. Rosuvast 10mg  0-0-1  x 30d",
        medicineName: "Rosuvast",
        genericName: "Rosuvastatin",
        strength: "10mg",
        dosageForm: "Tablet",
        frequency: "0-0-1 (Once daily evening)",
        duration: "30 days",
        instructions: "Take at night",
        confidenceScore: 0.65,
        reviewStatus: "unreviewed",
        boundingBox: {
          id: "bb-203",
          x: 10,
          y: 56,
          width: 70,
          height: 10,
          label: "Rosuvast 10mg (Review Needed)",
        },
      },
    ],
  },
];

export function computeMedicineMatches(
  prescriptionItems: PrescriptionData["items"],
  inventory: InventoryItem[]
): MedicineMatch[] {
  return prescriptionItems.map((item) => {
    // 1. Check exact match by generic or brand
    const exactMatch = inventory.find(
      (inv) =>
        (inv.name.toLowerCase() === item.medicineName.toLowerCase() ||
          inv.genericName.toLowerCase() === item.genericName.toLowerCase()) &&
        inv.strength.toLowerCase() === item.strength.toLowerCase()
    );

    if (exactMatch) {
      return {
        prescriptionItemId: item.id,
        matchStatus: "exact_match",
        explanation: `Exact match found: ${exactMatch.name} (${exactMatch.strength}) in home inventory. Remaining: ${exactMatch.quantityRemaining} units. Expiry: ${exactMatch.expiryDate}.`,
        inventoryItem: exactMatch,
      };
    }

    // 2. Check strength mismatch (same medicine, different strength)
    const strengthMismatch = inventory.find(
      (inv) =>
        inv.name.toLowerCase() === item.medicineName.toLowerCase() ||
        inv.genericName.toLowerCase() === item.genericName.toLowerCase()
    );

    if (strengthMismatch) {
      return {
        prescriptionItemId: item.id,
        matchStatus: "strength_mismatch",
        explanation: `Medicine available at home with DIFFERENT strength: You have ${strengthMismatch.name} ${strengthMismatch.strength}, but prescription calls for ${item.strength}. DO NOT interchange without pharmacist confirmation.`,
        inventoryItem: strengthMismatch,
      };
    }

    // 3. Not found
    return {
      prescriptionItemId: item.id,
      matchStatus: "not_found",
      explanation: "Not currently present in your registered home medicine inventory. You will need to obtain this from the dispensary.",
    };
  });
}
