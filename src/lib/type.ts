export type Role = "customer" | "owner" | "admin";
export const CATEGORIES = [
  "Construction Equipment",
  "Photography Equipment",
  "Vehicles & Transportation",
  "Agriculture Equipment",
  "Electronics",
  "Event Equipment",
] as const;
export const RENTAL_TYPES = ["Daily", "Weekly", "Monthly"] as const;

export interface Equipment {
  _id: string;
  name: string;
  description?: string;
  category: string;
  location?: string;
  rentalPrice: number;
  rentalType: string;
  availableQuantity: number;
  condition?: string;
  brand?: string;
  model?: string;
  image?: string;
  terms?: string;
  ownerId?: string;
  ownerEmail?: string;
  ownerName?: string;
  approvalStatus?: "pending" | "approved" | "rejected";
  createdAt?: string;
  updatedAt?: string;
  owner?: { name?: string; email?: string; image?: string };
}

export interface Booking {
  _id: string;
  equipmentId: string;
  equipmentName?: string;
  customerName?: string;
  customerEmail?: string;
  ownerEmail?: string;
  startDate: string;
  endDate: string;
  quantity: number;
  rentalDays?: number;
  rentalUnits?: number;
  rentalPrice?: number;
  rentalType?: string;
  totalAmount: number;
  paymentStatus: string;
  status: string;
  contactNumber?: string;
  deliveryAddress?: string;
  notes?: string;
  paidAt?: string;
  createdAt?: string;
}

export interface Payment {
  _id: string;
  bookingId?: string;
  customerEmail?: string;
  equipmentName?: string;
  checkoutSessionId?: string;
  paymentIntentId?: string;
  amount: number;
  currency?: string;
  status: string;
  refundId?: string;
  refundStatus?: string;
  refundedAt?: string;
  refundReason?: string;
  createdAt?: string;
}

export interface PaymentReceipt {
  receiptId: string;
  bookingId: string;
  paymentId: string;
  equipmentName: string;
  equipmentImage: string;
  customerName: string;
  customerEmail: string;
  contactNumber: string;
  deliveryAddress: string;
  startDate: string;
  endDate: string;
  rentalDays: number | null;
  rentalType: string;
  quantity: number;
  paymentDate: string;
  paymentMethod: string;
  transactionId: string;
  paymentIntentId: string;
  totalAmount: number;
  currency: string;
  paymentStatus: string;
  bookingStatus: string;
}

/** Legacy event type kept for backward compatibility with preserved code. */
export type Event = {
  _id: string; title: string; category: string; description?: string; date: string;
  time?: string; startTime?: string; endTime?: string; location: string;
  attendees: number; image: string; status: "upcoming" | "open" | string;
  createdBy?: string; createdAt?: string;
};
export const isOpenStatus = (status?: string) => status?.toLowerCase() === "open";

/** Mirror of the backend pricing rule (display only — backend recomputes). */
export function rentalUnits(days: number, type: string) {
  if (type === "Weekly") return Math.ceil(days / 7);
  if (type === "Monthly") return Math.ceil(days / 30);
  return days;
}
