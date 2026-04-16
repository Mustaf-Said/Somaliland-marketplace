"use client";

import { Trophy } from "lucide-react";
import LiveScoreBoard from "@/components/live-football/live-score-board";

export default function LiveScores() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Trophy className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[var(--text-primary)]">Live Scores</h1>
            <p className="text-sm text-[var(--text-secondary)]">Real-time football match results</p>
          </div>
        </div>
      </div>

      <LiveScoreBoard />
    </div>
  );
}
