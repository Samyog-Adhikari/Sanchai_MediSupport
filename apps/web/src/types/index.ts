export type ReviewStatus = "unreviewed" | "confirmed" | "edited" | "rejected";
export type MatchStatus = "exact_match" | "strength_mismatch" | "form_mismatch" | "not_found";

export interface BoundingBox {
  id: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  width: number; // percentage 0-100
  height: number; // percentage 0-100
  label: string;
}

export interface PrescriptionItem {
  id: string;
  rawText: string;
  medicineName: string;
  genericName: string;
  strength: string;
  dosageForm: string; // "Tablet", "Capsule", "Syrup", "Ointment", "Drops"
  frequency: string; // e.g. "1-0-1 (Twice daily after meals)"
  duration: string; // e.g. "5 days"
  instructions?: string;
  confidenceScore: number; // 0.0 to 1.0
  reviewStatus: ReviewStatus;
  boundingBox?: BoundingBox;
}

export interface InventoryItem {
  id: string;
  name: string;
  genericName: string;
  strength: string;
  dosageForm: string;
  quantityRemaining: number;
  expiryDate: string; // YYYY-MM-DD
  notes?: string;
}

export interface MedicineMatch {
  prescriptionItemId: string;
  matchStatus: MatchStatus;
  explanation: string;
  inventoryItem?: InventoryItem;
}

export interface PrescriptionData {
  id: string;
  title: string;
  patientReference?: string;
  imageUrl: string;
  doctorSpecialty?: string;
  date: string;
  items: PrescriptionItem[];
}
