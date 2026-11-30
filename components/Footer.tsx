import React from "react";

export function Footer() {
  return (
    <footer className="w-full border-t border-zinc-800/80 bg-zinc-950 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-center sm:justify-between flex-wrap gap-3 text-xs text-zinc-400">
        <div className="flex items-center gap-2 font-medium text-zinc-500">
          <span>&copy; {new Date().getFullYear()} AuraMenu Maroc.</span>
          <span className="hidden sm:inline text-zinc-700">|</span>
          <span className="text-amber-400/80">Tangier, Morocco</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
          <span>Crafted in Morocco by</span>
          <span className="font-bold text-white tracking-wide">Ayoub &amp; Nawfal</span>
        </div>
      </div>
    </footer>
  );
}
