/** Something to open once a section is showing (e.g. the Add product drawer from the Dashboard). */
export type Intent =
  | { type: "newProduct" }
  | { type: "editProduct"; id: number }
  | { type: "newBike" }
  | { type: "editBike"; id: number }
  | { type: "newPurchase"; productId?: number }
  | { type: "newSupplier" }
  | { type: "findOrder"; term: string }
  | { type: "openCustomer"; phone: string };

/** What every section receives: the intent meant for it (if any) and a way to say it was handled. */
export interface IntentProps {
  intent?: Intent | null;
  onIntentDone?: () => void;
}
