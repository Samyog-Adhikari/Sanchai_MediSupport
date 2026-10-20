export type ReviewStatus = "unreviewed" | "confirmed" | "edited" | "rejected";
export type MatchStatus = "exact_match" | "strength_mismatch" | "form_mismatch" | "not_found";

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PrescriptionItem {
  id: string;
  prescriptionId: string;
  rawText: string;
  medicineName: string;
  genericName?: string;
  strength?: string;
  dosageForm?: string;
  frequency?: string;
  duration?: string;
  instructions?: string;
  confidenceScore: number;
  reviewStatus: ReviewStatus;
  boundingBox?: BoundingBox;
  cropUrl?: string;
}

export interface InventoryItem {
  id: string;
  workspaceId: string;
  name: string;
  genericName?: string;
  strength?: string;
  dosageForm?: string;
  quantityRemaining: number;
  expiryDate?: string;
  notes?: string;
}

export interface MedicineMatch {
  prescriptionItemId: string;
  inventoryItemId?: string;
  matchStatus: MatchStatus;
  explanation: string;
  inventoryItem?: InventoryItem;
}

export interface Prescription {
  id: string;
  workspaceId: string;
  createdAt: string;
  imageUrl: string;
  status: "pending" | "processing" | "completed" | "failed";
  items: PrescriptionItem[];
  matches?: MedicineMatch[];
}
