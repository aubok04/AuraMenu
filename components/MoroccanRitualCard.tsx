"use client";

import React from "react";
import { Sparkles, Plus, Coffee } from "lucide-react";
import { Button } from "./ui/button";

export interface MoroccanPairing {
  id: string;
  name: string;
  tag: string;
  note: string;
  priceMad: number;
}

export const MOROCCAN_PAIRINGS: MoroccanPairing[] = [
  {
    id: "moroccan-mint-tea",
    name: "Fresh Moroccan Mint Tea Pot",
    tag: "Signature Pairing",
    note: "Traditional green tea infused with fresh Tangier spearmint, served tableside.",
    priceMad: 20,
  },
  {
    id: "crispy-briouates",
    name: "Crispy Moroccan Briouates (3 pcs)",
    tag: "Chef Starter",
    note: "Golden pastry triangles filled with spiced minced beef, toasted almonds, and herbs.",
    priceMad: 35,
  },
  {
    id: "smoked-zaalouk",
    name: "Roasted Zaalouk & Warm Bread",
    tag: "Traditional Side",
    note: "Fire-roasted eggplant and tomato salad with cumin, olive oil, and oven-baked bread.",
    priceMad: 25,
  },
];

interface MoroccanRitualCardProps {
  dishTags: string[];
  selectedPairing: MoroccanPairing | null;
  onSelectPairing: (pairing: MoroccanPairing | null) => void;
  onOrderWithPairing: (pairing: MoroccanPairing) => void;
}

export function MoroccanRitualCard({
  dishTags,
  selectedPairing,
  onSelectPairing,
  onOrderWithPairing,
}: MoroccanRitualCardProps) {
  const isMoroccan = dishTags.some((t) => t.toLowerCase() === "moroccan");
  const recommended = isMoroccan ? MOROCCAN_PAIRINGS[0] : MOROCCAN_PAIRINGS[1];

  return (
    <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/[0.07] via-zinc-950 to-zinc-950 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <Coffee className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <span>Moroccan Hospitality Pairing</span>
              <Sparkles className="h-3 w-3 text-amber-400" />
            </h3>
            <p className="text-[11px] text-zinc-400">
              Complete your table experience with an authentic Moroccan accompaniment
            </p>
          </div>
        </div>
        <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
          {recommended.tag}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {MOROCCAN_PAIRINGS.map((item) => {
          const active = selectedPairing?.id === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectPairing(active ? null : item)}
              className={`text-left rounded-xl border p-3 transition-all ${
                active
                  ? "border-amber-400 bg-amber-500/15 shadow-md"
                  : "border-zinc-800/90 bg-zinc-900/60 hover:border-zinc-700"
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1">
                <span className="text-[11px] font-bold text-white line-clamp-1">
                  {item.name}
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 line-clamp-2 mb-2">
                {item.note}
              </p>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono font-bold text-amber-300">
                  +{item.priceMad} MAD
                </span>
                <span className="text-[10px] font-semibold text-zinc-300">
                  {active ? "Selected" : "+ Add"}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
        <p className="text-[11px] text-zinc-400">
          {selectedPairing
            ? `Selected pairing: ${selectedPairing.name} (+${selectedPairing.priceMad} MAD)`
            : `Recommended: ${recommended.name} (+${recommended.priceMad} MAD)`}
        </p>
        <Button
          type="button"
          size="sm"
          onClick={() => onOrderWithPairing(selectedPairing || recommended)}
          className="gap-1.5 bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>
            Order Dish + {(selectedPairing || recommended).name} (+
            {(selectedPairing || recommended).priceMad} MAD)
          </span>
        </Button>
      </div>
    </div>
  );
}
