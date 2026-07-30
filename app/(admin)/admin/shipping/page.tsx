"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState } from "react";

const GOVERNORATES = [
  "Cairo", "Giza", "Alexandria", "Qalyubia", "Sharqia", "Dakahlia", "Beheira",
  "Kafr El Sheikh", "Gharbia", "Monufia", "Damietta", "Port Said", "Ismailia",
  "Suez", "North Sinai", "South Sinai", "Faiyum", "Beni Suef", "Minya",
  "Asyut", "Sohag", "Qena", "Luxor", "Aswan", "Red Sea", "New Valley", "Matrouh",
];

export default function AdminShippingPage() {
  const rates = useQuery(api.shipping.getShippingRates);
  const setRate = useMutation(api.shipping.setShippingRate);

  const [values, setValues] = useState<Record<string, string>>({});
  const [prevRates, setPrevRates] = useState(rates);
  const [savingGov, setSavingGov] = useState<string | null>(null);
  const [savedGov, setSavedGov] = useState<string | null>(null);

  // Sync state during render when `rates` arrives from Convex for the first time
  if (rates !== prevRates) {
    setPrevRates(rates);
    if (rates && Object.keys(values).length === 0) {
      const initial: Record<string, string> = {};
      for (const gov of GOVERNORATES) {
        const existing = rates.find((r) => r.governorate === gov);
        initial[gov] = existing ? String(existing.fee) : "0";
      }
      setValues(initial);
    }
  }

  const loaded = rates !== undefined;

  function handleChange(governorate: string, value: string) {
    setValues((prev) => ({ ...prev, [governorate]: value }));
    setSavedGov(null);
  }

  async function handleSave(governorate: string) {
    const fee = Number(values[governorate]);
    if (isNaN(fee) || fee < 0) return;

    setSavingGov(governorate);
    try {
      await setRate({ governorate, fee });
      setSavedGov(governorate);
      setTimeout(() => setSavedGov(null), 1500);
    } finally {
      setSavingGov(null);
    }
  }

  async function handleSaveAll() {
    for (const gov of GOVERNORATES) {
      const fee = Number(values[gov]);
      if (!isNaN(fee) && fee >= 0) {
        await setRate({ governorate: gov, fee });
      }
    }
    setSavedGov("__all__");
    setTimeout(() => setSavedGov(null), 1500);
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-serif text-foreground mb-1">
            Shipping Rates
          </h1>
          <p className="text-sm text-muted-foreground">
            Set the delivery fee for each governorate. Enter 0 for
            complimentary shipping.
          </p>
        </div>
        <button
          onClick={handleSaveAll}
          className="w-full sm:w-auto px-6 py-2.5 bg-foreground text-surface text-xs tracking-widest uppercase hover:opacity-90 transition-opacity"
        >
          Save All
        </button>
      </div>

      {savedGov === "__all__" && (
        <p className="text-sm text-accent mb-4">All rates saved.</p>
      )}

      <div className="border border-border bg-surface max-w-2xl">
        <div className="grid grid-cols-[1fr_100px_70px] sm:grid-cols-[1fr_140px_100px] gap-2 sm:gap-4 px-4 sm:px-6 py-3 border-b border-border bg-background text-[11px] tracking-widest uppercase text-muted-foreground">
          <span>Governorate</span>
          <span>Fee ($)</span>
          <span></span>
        </div>

        {!loaded && (
          <p className="px-4 sm:px-6 py-8 text-sm text-muted-foreground">
            Loading rates...
          </p>
        )}

        {loaded &&
          GOVERNORATES.map((gov) => (
            <div
              key={gov}
              className="grid grid-cols-[1fr_100px_70px] sm:grid-cols-[1fr_140px_100px] gap-2 sm:gap-4 px-4 sm:px-6 py-3 border-b border-border last:border-b-0 items-center"
            >
              <span className="text-sm text-foreground truncate">{gov}</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={values[gov] ?? "0"}
                onChange={(e) => handleChange(gov, e.target.value)}
                className="w-full border-b border-border py-1.5 text-sm bg-transparent text-foreground focus:outline-none focus:border-foreground transition-colors"
              />
              <button
                onClick={() => handleSave(gov)}
                disabled={savingGov === gov}
                className="text-xs text-accent hover:underline disabled:opacity-50 text-left"
              >
                {savingGov === gov
                  ? "Saving..."
                  : savedGov === gov
                  ? "Saved ✓"
                  : "Save"}
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}