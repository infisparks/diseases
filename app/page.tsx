"use client";

import dynamic from "next/dynamic";
import { HeartPulse, Loader2 } from "lucide-react";

// Safe dynamic import with SSR disabled for MapLibre WebGL canvas
const MumbraSnapMap = dynamic(() => import("@/components/MumbraSnapMap"), {
  ssr: false,
  loading: () => (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-[#F7F5EE] text-gray-900 select-none">
      <div className="relative flex items-center justify-center">
        {/* Outer glowing pulsing ring */}
        <div className="w-20 h-20 rounded-full bg-purple-200/60 animate-ping absolute" />
        
        {/* Center circular badge */}
        <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-500 text-white flex items-center justify-center shadow-2xl shadow-purple-500/40">
          <HeartPulse className="w-8 h-8 animate-pulse text-white" />
        </div>
      </div>

      <div className="mt-6 text-center">
        <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">
          Mumbra Pneumonia Live Map
        </h2>
        <p className="text-xs text-gray-500 mt-1 font-medium">
          Loading 3D vector tiles & hospital surveillance telemetry...
        </p>

        <div className="mt-4 flex items-center justify-center gap-2 text-xs font-semibold text-purple-700 bg-purple-50 border border-purple-200/60 px-3.5 py-1.5 rounded-full shadow-sm">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Calibrating OpenFreeMap 3D Extrusions</span>
        </div>
      </div>
    </div>
  ),
});

export default function HomePage() {
  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#F7F5EE]">
      <MumbraSnapMap />
    </main>
  );
}
