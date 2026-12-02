"use client";

import React, { useEffect, useRef, useState, useMemo } from "react";
import { Map, Marker, setWorkerUrl, config, type GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import {
  MUMBRA_LOCALITIES,
  MUMBRA_DEFAULT_CENTER,
  MUMBRA_DEFAULT_ZOOM,
  MUMBRA_DEFAULT_PITCH,
  MUMBRA_DEFAULT_BEARING,
  MUMBRA_BOUNDS,
  MUMBRA_BOUNDARY_POLYGON,
  MUMBRA_OUTER_MASK,
  Locality,
  getTotalStats,
} from "@/data/mumbraPneumoniaData";
import {
  Activity,
  AlertCircle,
  Calendar,
  Check,
  Compass,
  HeartPulse,
  Hospital,
  Info,
  MapPin,
  Paintbrush,
  RotateCcw,
  Route,
  Search,
  Shield,
  Sparkles,
  X,
} from "lucide-react";

// Configure MapLibre Web Worker for Next.js / Turbopack
if (typeof window !== "undefined") {
  try {
    const workerPath = "/maplibre-gl-worker.mjs";
    setWorkerUrl(workerPath);
    config.WORKER_URL = workerPath;
  } catch (e) {
    console.warn("Could not set local worker URL", e);
  }
}

// Available Themes
export type MapTheme = "snap-vibrant" | "apple-clean" | "cyber-neon" | "sunset-pastel";

interface ThemeOption {
  id: MapTheme;
  name: string;
  emoji: string;
  tagline: string;
  background: string;
  water: string;
  greenery: string;
  residential: string;
  roadsPrimary: string;
  roadsSecondary: string;
  highlineGlow: string;
  boundaryStroke: string;
  boundaryGlow: string;
  outerMaskColor: string;
  building3d: string;
  buildingOpacity: number;
}

const MAP_THEMES: Record<MapTheme, ThemeOption> = {
  "snap-vibrant": {
    id: "snap-vibrant",
    name: "Snap Vibrant",
    emoji: "✨",
    tagline: "Warm cream, mint hills, sky blue creeks & golden highways",
    background: "#F7F5EE",
    water: "#66C7F4",
    greenery: "#A8E6A3",
    residential: "#F2EFE8",
    roadsPrimary: "#FFE082",
    roadsSecondary: "#FFFFFF",
    highlineGlow: "#F59E0B",
    boundaryStroke: "#6366F1",
    boundaryGlow: "#A5B4FC",
    outerMaskColor: "rgba(240, 238, 230, 0.4)",
    building3d: "#EAE6F3",
    buildingOpacity: 0.94,
  },
  "apple-clean": {
    id: "apple-clean",
    name: "Apple Porcelain",
    emoji: "☁️",
    tagline: "Minimalist executive porcelain white with sage green accents",
    background: "#F8FAFC",
    water: "#93C5FD",
    greenery: "#BBF7D0",
    residential: "#F1F5F9",
    roadsPrimary: "#CBD5E1",
    roadsSecondary: "#FFFFFF",
    highlineGlow: "#6366F1",
    boundaryStroke: "#4F46E5",
    boundaryGlow: "#C7D2FE",
    outerMaskColor: "rgba(241, 245, 249, 0.45)",
    building3d: "#E2E8F0",
    buildingOpacity: 0.92,
  },
  "cyber-neon": {
    id: "cyber-neon",
    name: "Cyber Neon",
    emoji: "🌙",
    tagline: "Dark surveillance command deck with illuminated cyan veins",
    background: "#0B1120",
    water: "#06B6D4",
    greenery: "#064E3B",
    residential: "#1E293B",
    roadsPrimary: "#818CF8",
    roadsSecondary: "#334155",
    highlineGlow: "#06B6D4",
    boundaryStroke: "#8B5CF6",
    boundaryGlow: "#3B82F6",
    outerMaskColor: "rgba(7, 11, 22, 0.65)",
    building3d: "#312E81",
    buildingOpacity: 0.96,
  },
  "sunset-pastel": {
    id: "sunset-pastel",
    name: "Sunset Pastel",
    emoji: "🌅",
    tagline: "Peach dusk palette with glowing coral arterial roads",
    background: "#FFF8F3",
    water: "#67E8F9",
    greenery: "#BDECCB",
    residential: "#FDF2F8",
    roadsPrimary: "#FDBA74",
    roadsSecondary: "#FFFFFF",
    highlineGlow: "#FB7185",
    boundaryStroke: "#DB2777",
    boundaryGlow: "#F472B6",
    outerMaskColor: "rgba(255, 247, 237, 0.45)",
    building3d: "#F5D0FE",
    buildingOpacity: 0.94,
  },
};

// Key Mumbra Lifeline Transit Corridors
const MUMBRA_CORRIDORS = [
  {
    id: "nh48",
    name: "Old Mumbai–Pune Highway (NH48)",
    description: "Main arterial spine connecting Kausa, Tanwar Nagar, and Shilphata.",
    center: [73.0270, 19.1625] as [number, number],
    zoom: 14.8,
    pitch: 55,
    bearing: -15,
  },
  {
    id: "station-road",
    name: "Mumbra Station Corridor",
    description: "North access artery connecting Railway Station to Central Mumbra.",
    center: [73.0235, 19.1900] as [number, number],
    zoom: 15.2,
    pitch: 58,
    bearing: -10,
  },
  {
    id: "shilphata-junction",
    name: "Shilphata Major Junction",
    description: "High-capacity multi-directional bypass to Navi Mumbai & Kalyan.",
    center: [73.0465, 19.1435] as [number, number],
    zoom: 14.9,
    pitch: 60,
    bearing: -35,
  },
];

export default function MumbraSnapMap() {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const markersRef = useRef<{ [id: string]: Marker }>({});

  // UI state
  const [selectedLocality, setSelectedLocality] = useState<Locality | null>(null);
  const [activeSeverityFilter, setActiveSeverityFilter] = useState<string>("All");
  const [drawerSeverityFilter, setDrawerSeverityFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [is3DMode, setIs3DMode] = useState<boolean>(true);
  const [showLegend, setShowLegend] = useState<boolean>(false);
  const [showThemeModal, setShowThemeModal] = useState<boolean>(false);
  const [showCorridorBar, setShowCorridorBar] = useState<boolean>(true);
  const [showMumbraBoundary, setShowMumbraBoundary] = useState<boolean>(true);
  const [activeTheme, setActiveTheme] = useState<MapTheme>("snap-vibrant");
  const [highlightRoads, setHighlightRoads] = useState<boolean>(true);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);

  // Overall stats
  const stats = useMemo(() => getTotalStats(activeSeverityFilter), [activeSeverityFilter]);

  // Heatmap GeoJSON generator
  const getHeatmapData = (filter: string) => {
    return {
      type: "FeatureCollection" as const,
      features: MUMBRA_LOCALITIES.map((loc) => {
        const filteredPatients =
          filter === "All"
            ? loc.patients
            : loc.patients.filter((p) => p.severity === filter);
        const count = filteredPatients.length;
        const criticalCount = filteredPatients.filter(
          (p) => p.severity === "Critical"
        ).length;

        const weight = count > 0 ? count * 1.5 + criticalCount * 2.5 : 0;

        return {
          type: "Feature" as const,
          geometry: {
            type: "Point" as const,
            coordinates: loc.coordinates,
          },
          properties: {
            id: loc.id,
            name: loc.name,
            count,
            criticalCount,
            weight,
          },
        };
      }),
    };
  };

  // Safe Paint Property setter to apply visual theme, refined thin boundary, and clean styling
  const applyThemeStyling = (map: Map, themeId: MapTheme) => {
    try {
      const theme = MAP_THEMES[themeId];
      const layers = map.getStyle().layers || [];

      // 1. Hide messy default POIs and road shields (causes congestion)
      const clutterLayers = [
        "poi_r20",
        "poi_r7",
        "poi_r1",
        "poi_transit",
        "highway-shield-non-us",
        "highway-shield-us-interstate",
        "road_shield_us",
        "road_one_way_arrow",
        "road_one_way_arrow_opposite",
      ];
      clutterLayers.forEach((id) => {
        if (map.getLayer(id)) {
          try {
            map.setLayoutProperty(id, "visibility", "none");
          } catch {}
        }
      });

      // 2. Apply theme colors dynamically across layers
      layers.forEach((layer) => {
        const id = layer.id;
        const type = layer.type;

        try {
          // Background
          if (type === "background") {
            map.setPaintProperty(id, "background-color", theme.background);
          }

          // Parks & Greenery
          if (
            id.includes("park") ||
            id.includes("wood") ||
            id.includes("grass") ||
            id.includes("green") ||
            id.includes("wetland") ||
            id.includes("pitch") ||
            id.includes("track")
          ) {
            if (type === "fill") {
              map.setPaintProperty(id, "fill-color", theme.greenery);
              map.setPaintProperty(id, "fill-opacity", 0.85);
            } else if (type === "line") {
              map.setPaintProperty(id, "line-color", theme.greenery);
            }
          }

          // Residential landuse
          if (id.includes("residential")) {
            if (type === "fill") {
              map.setPaintProperty(id, "fill-color", theme.residential);
              map.setPaintProperty(id, "fill-opacity", 0.65);
            }
          }

          // Water / Creeks
          if (id.includes("water")) {
            if (type === "fill") {
              map.setPaintProperty(id, "fill-color", theme.water);
            } else if (type === "line") {
              map.setPaintProperty(id, "line-color", theme.water);
            }
          }

          // Highways & Major Roads
          if (
            id.includes("motorway") ||
            id.includes("trunk") ||
            id.includes("primary")
          ) {
            if (type === "line") {
              map.setPaintProperty(
                id,
                "line-color",
                id.includes("casing")
                  ? themeId === "cyber-neon"
                    ? "#3730A3"
                    : "#D97706"
                  : theme.roadsPrimary
              );
            }
          } else if (
            id.includes("road") ||
            id.includes("street") ||
            id.includes("minor") ||
            id.includes("secondary") ||
            id.includes("service") ||
            id.includes("link")
          ) {
            if (type === "line") {
              map.setPaintProperty(id, "line-color", theme.roadsSecondary);
            }
          }

          // 3D Building Extrusions
          if (id === "building-3d" && type === "fill-extrusion") {
            map.setPaintProperty(id, "fill-extrusion-color", theme.building3d);
            map.setPaintProperty(id, "fill-extrusion-opacity", theme.buildingOpacity);
            map.setPaintProperty(id, "fill-extrusion-height", [
              "interpolate",
              ["linear"],
              ["zoom"],
              13,
              0,
              14.5,
              ["coalesce", ["get", "render_height"], 14],
            ]);
          }
        } catch {}
      });

      // 3. REFINED, PROFESSIONAL THIN BOUNDARY LINE & SUBTLE FOCUS MASK
      // Outer Mask: Gentle, elegant dimming outside Mumbra
      if (!map.getSource("mumbra-outer-mask-src")) {
        map.addSource("mumbra-outer-mask-src", {
          type: "geojson",
          data: MUMBRA_OUTER_MASK,
        });

        map.addLayer({
          id: "mumbra-outer-mask-layer",
          type: "fill",
          source: "mumbra-outer-mask-src",
          paint: {
            "fill-color": theme.outerMaskColor,
            "fill-opacity": 0.6,
          },
        });
      } else {
        try {
          map.setPaintProperty("mumbra-outer-mask-layer", "fill-color", theme.outerMaskColor);
        } catch {}
      }

      // Professional Thin Boundary (No thick bulky wall!)
      if (!map.getSource("mumbra-boundary-src")) {
        map.addSource("mumbra-boundary-src", {
          type: "geojson",
          data: MUMBRA_BOUNDARY_POLYGON,
        });

        // Soft, very subtle 3% tint fill inside Mumbra
        map.addLayer({
          id: "mumbra-boundary-tint",
          type: "fill",
          source: "mumbra-boundary-src",
          paint: {
            "fill-color": theme.boundaryStroke,
            "fill-opacity": 0.035,
          },
        });

        // Delicate ambient glow
        map.addLayer({
          id: "mumbra-boundary-glow",
          type: "line",
          source: "mumbra-boundary-src",
          paint: {
            "line-color": theme.boundaryGlow,
            "line-width": 3.5,
            "line-blur": 2,
            "line-opacity": 0.4,
          },
        });

        // Crisp, refined thin hairline boundary (1.5px width)
        map.addLayer({
          id: "mumbra-boundary-stroke",
          type: "line",
          source: "mumbra-boundary-src",
          paint: {
            "line-color": theme.boundaryStroke,
            "line-width": 1.6,
            "line-dasharray": [4, 2],
            "line-opacity": 0.95,
          },
        });
      } else {
        try {
          map.setPaintProperty("mumbra-boundary-glow", "line-color", theme.boundaryGlow);
          map.setPaintProperty("mumbra-boundary-stroke", "line-color", theme.boundaryStroke);
          map.setPaintProperty("mumbra-boundary-tint", "fill-color", theme.boundaryStroke);
        } catch {}
      }

      // 4. HIGHLINE ARTERIAL ROAD LAYERS (Refined, crisp lines)
      if (!map.getLayer("mumbra-highline-glow") && map.getSource("openmaptiles")) {
        try {
          map.addLayer(
            {
              id: "mumbra-highline-glow",
              source: "openmaptiles",
              "source-layer": "transportation",
              type: "line",
              filter: [
                "match",
                ["get", "class"],
                ["motorway", "trunk", "primary"],
                true,
                false,
              ],
              layout: {
                "line-cap": "round",
                "line-join": "round",
                visibility: highlightRoads ? "visible" : "none",
              },
              paint: {
                "line-color": theme.highlineGlow,
                "line-width": [
                  "interpolate",
                  ["linear"],
                  ["zoom"],
                  11, 3,
                  14, 6,
                  16, 10,
                  18, 16,
                ],
                "line-blur": 3,
                "line-opacity": 0.55,
              },
            },
            "road_motorway"
          );
        } catch {}
      } else if (map.getLayer("mumbra-highline-glow")) {
        try {
          map.setPaintProperty("mumbra-highline-glow", "line-color", theme.highlineGlow);
          map.setLayoutProperty(
            "mumbra-highline-glow",
            "visibility",
            highlightRoads ? "visible" : "none"
          );
        } catch {}
      }

      if (!map.getLayer("mumbra-highline-core") && map.getSource("openmaptiles")) {
        try {
          map.addLayer({
            id: "mumbra-highline-core",
            source: "openmaptiles",
            "source-layer": "transportation",
            type: "line",
            filter: [
              "match",
              ["get", "class"],
              ["motorway", "trunk", "primary"],
              true,
              false,
            ],
            layout: {
              "line-cap": "round",
              "line-join": "round",
              visibility: highlightRoads ? "visible" : "none",
            },
            paint: {
              "line-color": theme.roadsPrimary,
              "line-width": [
                "interpolate",
                ["linear"],
                ["zoom"],
                11, 1.5,
                14, 3.5,
                16, 6,
                18, 10,
              ],
              "line-opacity": 0.95,
            },
          });
        } catch {}
      } else if (map.getLayer("mumbra-highline-core")) {
        try {
          map.setPaintProperty("mumbra-highline-core", "line-color", theme.roadsPrimary);
          map.setLayoutProperty(
            "mumbra-highline-core",
            "visibility",
            highlightRoads ? "visible" : "none"
          );
        } catch {}
      }

      // 5. Add / Update Glowing Heatmap Layer
      if (!map.getSource("pneumonia-heatmap-source")) {
        map.addSource("pneumonia-heatmap-source", {
          type: "geojson",
          data: getHeatmapData(activeSeverityFilter),
        });

        map.addLayer({
          id: "pneumonia-heatmap-layer",
          type: "heatmap",
          source: "pneumonia-heatmap-source",
          maxzoom: 18,
          paint: {
            "heatmap-weight": [
              "interpolate",
              ["linear"],
              ["get", "weight"],
              0,
              0,
              2,
              0.25,
              6,
              0.65,
              12,
              1.0,
            ],
            "heatmap-intensity": [
              "interpolate",
              ["linear"],
              ["zoom"],
              11,
              0.8,
              14,
              1.4,
              16,
              2.2,
            ],
            "heatmap-color": [
              "interpolate",
              ["linear"],
              ["heatmap-density"],
              0,
              "rgba(0, 220, 255, 0)",
              0.15,
              "rgba(0, 235, 255, 0.45)",
              0.35,
              "rgba(90, 245, 140, 0.68)",
              0.55,
              "rgba(255, 225, 30, 0.85)",
              0.75,
              "rgba(255, 115, 20, 0.92)",
              1.0,
              "rgba(255, 25, 75, 0.98)",
            ],
            "heatmap-radius": [
              "interpolate",
              ["linear"],
              ["zoom"],
              11,
              22,
              14,
              45,
              16,
              75,
            ],
            "heatmap-opacity": 0.78,
          },
        });
      }

      setMapLoaded(true);
    } catch (e) {
      console.error("Error styling map layers", e);
    }
  };

  // Initialize Map strictly constrained to Mumbra
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new Map({
      container: mapContainerRef.current,
      style: "https://tiles.openfreemap.org/styles/liberty",
      center: MUMBRA_DEFAULT_CENTER,
      zoom: MUMBRA_DEFAULT_ZOOM,
      pitch: MUMBRA_DEFAULT_PITCH,
      bearing: MUMBRA_DEFAULT_BEARING,
      maxBounds: MUMBRA_BOUNDS,
      maxPitch: 75,
    });

    mapRef.current = map;

    map.on("style.load", () => {
      applyThemeStyling(map, activeTheme);
    });

    map.on("load", () => {
      applyThemeStyling(map, activeTheme);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update theme dynamically
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;
    applyThemeStyling(map, activeTheme);
  }, [activeTheme, mapLoaded, highlightRoads]);

  // Update boundary visibility
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    const visibility = showMumbraBoundary ? "visible" : "none";
    try {
      if (map.getLayer("mumbra-boundary-tint")) {
        map.setLayoutProperty("mumbra-boundary-tint", "visibility", visibility);
      }
      if (map.getLayer("mumbra-boundary-glow")) {
        map.setLayoutProperty("mumbra-boundary-glow", "visibility", visibility);
      }
      if (map.getLayer("mumbra-boundary-stroke")) {
        map.setLayoutProperty("mumbra-boundary-stroke", "visibility", visibility);
      }
      if (map.getLayer("mumbra-outer-mask-layer")) {
        map.setLayoutProperty("mumbra-outer-mask-layer", "visibility", visibility);
      }
    } catch {}
  }, [showMumbraBoundary, mapLoaded]);

  // Update Heatmap data whenever activeSeverityFilter changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    try {
      const source = map.getSource("pneumonia-heatmap-source") as GeoJSONSource | undefined;
      if (source) {
        source.setData(getHeatmapData(activeSeverityFilter));
      }
    } catch {}
  }, [activeSeverityFilter, mapLoaded]);

  // Render SMART CAPSULE MARKERS at calibrated, cleanly spaced coordinates
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapLoaded) return;

    Object.values(markersRef.current).forEach((marker) => marker.remove());
    markersRef.current = {};

    MUMBRA_LOCALITIES.forEach((locality) => {
      const filteredPatients =
        activeSeverityFilter === "All"
          ? locality.patients
          : locality.patients.filter((p) => p.severity === activeSeverityFilter);

      const caseCount = filteredPatients.length;
      const isSelected = selectedLocality?.id === locality.id;
      const isHotspot = locality.patients.length >= 5;
      const criticalCount = locality.patients.filter((p) => p.severity === "Critical").length;

      const el = document.createElement("div");
      el.className = "smart-capsule-marker cursor-pointer select-none group relative";
      el.style.transform = isSelected ? "scale(1.15)" : "scale(1)";
      el.style.transition = "transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)";
      el.style.zIndex = isSelected ? "60" : isHotspot ? "40" : "20";

      let bubbleBg = "bg-emerald-600 text-white";
      let borderColor = "border-gray-200";

      if (locality.patients.length >= 5) {
        bubbleBg = "bg-rose-600 text-white";
        borderColor = "border-rose-300";
      } else if (locality.patients.length >= 3) {
        bubbleBg = "bg-amber-600 text-white";
        borderColor = "border-amber-300";
      }

      el.innerHTML = `
        <div class="relative flex items-center">
          ${
            isHotspot
              ? `<div class="absolute -inset-1 rounded-full bg-rose-400/20 animate-snap-pulse pointer-events-none"></div>`
              : ""
          }

          <div class="h-7 pl-1 pr-2.5 py-0.5 rounded-full bg-white shadow-sm hover:shadow-md border ${borderColor} flex items-center gap-1.5 transition-all duration-200 group-hover:scale-105 ${
        isSelected ? "ring-2 ring-purple-600 shadow-purple-500/20 bg-purple-50/50" : ""
      }">
            <span class="w-5 h-5 rounded-full ${bubbleBg} flex items-center justify-center font-bold text-[10px] shadow-xs">
              ${caseCount}
            </span>

            <span class="font-bold text-[11px] text-gray-900 tracking-tight whitespace-nowrap group-hover:text-purple-700 transition-colors">
              ${locality.name}
            </span>

            ${
              criticalCount > 0
                ? `<span class="flex h-1.5 w-1.5 relative">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-1.5 w-1.5 bg-rose-500"></span>
                  </span>`
                : `<span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>`
            }
          </div>

          <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-white rotate-45 border-r border-b border-gray-200"></div>

          <div class="absolute bottom-9 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
            <div class="bg-gray-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-xl shadow-xl whitespace-nowrap flex items-center gap-1.5">
              <span class="text-gray-300">${locality.hospitalNearby.split("&")[0]}</span>
              <span class="text-rose-400 font-bold">• ${criticalCount} ICU</span>
            </div>
          </div>
        </div>
      `;

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        handleFlyToLocality(locality);
      });

      const marker = new Marker({
        element: el,
        anchor: "bottom",
      })
        .setLngLat(locality.coordinates)
        .addTo(map);

      markersRef.current[locality.id] = marker;
    });
  }, [mapLoaded, activeSeverityFilter, selectedLocality]);

  const handleFlyToLocality = (locality: Locality) => {
    setSelectedLocality(locality);
    setDrawerSeverityFilter("All");
    setSearchQuery("");

    const map = mapRef.current;
    if (!map) return;

    map.flyTo({
      center: locality.coordinates,
      zoom: 15.6,
      pitch: is3DMode ? 62 : 0,
      bearing: is3DMode ? -20 : 0,
      speed: 1.1,
      curve: 1.3,
      essential: true,
    });
  };

  const handleFlyToCorridor = (corridor: typeof MUMBRA_CORRIDORS[0]) => {
    const map = mapRef.current;
    if (!map) return;

    map.flyTo({
      center: corridor.center,
      zoom: corridor.zoom,
      pitch: is3DMode ? corridor.pitch : 0,
      bearing: is3DMode ? corridor.bearing : 0,
      speed: 1.1,
      curve: 1.3,
      essential: true,
    });
  };

  const handleResetView = () => {
    const map = mapRef.current;
    if (!map) return;

    map.flyTo({
      center: MUMBRA_DEFAULT_CENTER,
      zoom: MUMBRA_DEFAULT_ZOOM,
      pitch: is3DMode ? MUMBRA_DEFAULT_PITCH : 0,
      bearing: is3DMode ? MUMBRA_DEFAULT_BEARING : 0,
      speed: 1.2,
      curve: 1.4,
      essential: true,
    });
  };

  const toggle3DTilt = () => {
    const map = mapRef.current;
    if (!map) return;

    const next3D = !is3DMode;
    setIs3DMode(next3D);

    map.easeTo({
      pitch: next3D ? 52 : 0,
      bearing: next3D ? -14 : 0,
      duration: 1000,
    });
  };

  const drawerPatients = useMemo(() => {
    if (!selectedLocality) return [];
    return selectedLocality.patients.filter((p) => {
      const matchSeverity =
        drawerSeverityFilter === "All" || p.severity === drawerSeverityFilter;
      const matchSearch =
        searchQuery.trim() === "" ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.hospital.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSeverity && matchSearch;
    });
  }, [selectedLocality, drawerSeverityFilter, searchQuery]);

  return (
    <div className="relative h-full w-full select-none overflow-hidden font-sans bg-[#F5F6F8]">
      <div ref={mapContainerRef} className="h-full w-full" />

      {/* TOP PROFESSIONAL COMMAND HUD BAR */}
      <header className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        {/* Brand & Mumbra Boundary Badge */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl px-4 py-2.5 flex items-center gap-3.5 border border-[#E5E7EB] shadow-xs pointer-events-auto">
          <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs">
            <HeartPulse className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-sm md:text-base text-[#111827] tracking-tight">
                Mumbra Disease Surveillance Map
              </h1>
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[11px] font-semibold border border-purple-200">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-600"></span>
                TMC Mumbra Sector
              </span>
            </div>
            <p className="text-[11px] text-[#6B7280] hidden sm:block">
              Precise Territory Vector Map of Mumbra (Thane, Maharashtra)
            </p>
          </div>
        </div>

        {/* Global Severity Filter Chips */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl p-1 flex items-center gap-1 border border-[#E5E7EB] shadow-xs pointer-events-auto">
          <button
            onClick={() => setActiveSeverityFilter("All")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeSeverityFilter === "All"
                ? "bg-purple-600 text-white shadow-xs"
                : "text-[#6B7280] hover:text-[#111827] hover:bg-gray-100"
            }`}
          >
            All Cases ({stats.total})
          </button>
          <button
            onClick={() => setActiveSeverityFilter("Critical")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeSeverityFilter === "Critical"
                ? "bg-rose-600 text-white shadow-xs"
                : "text-rose-700 hover:bg-rose-50"
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
            Critical ({stats.critical})
          </button>
          <button
            onClick={() => setActiveSeverityFilter("Moderate")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeSeverityFilter === "Moderate"
                ? "bg-amber-600 text-white shadow-xs"
                : "text-amber-700 hover:bg-amber-50"
            }`}
          >
            Moderate ({stats.moderate})
          </button>
          <button
            onClick={() => setActiveSeverityFilter("Mild")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              activeSeverityFilter === "Mild"
                ? "bg-emerald-600 text-white shadow-xs"
                : "text-emerald-700 hover:bg-emerald-50"
            }`}
          >
            Mild ({stats.mild})
          </button>
        </div>

        {/* Action Controls: Boundary Toggle, Highline Roads, Theme, 3D, Reset */}
        <div className="flex items-center gap-2 pointer-events-auto">
          {/* REFINED THIN BORDER TOGGLE */}
          <button
            onClick={() => setShowMumbraBoundary((prev) => !prev)}
            className={`rounded-2xl px-3 py-2 flex items-center gap-1.5 text-xs font-semibold border transition-all active:scale-95 shadow-xs ${
              showMumbraBoundary
                ? "bg-purple-50 text-purple-900 border-purple-300 ring-2 ring-purple-400/20"
                : "bg-white text-gray-700 border-[#E5E7EB] hover:bg-gray-50"
            }`}
            title="Toggle Clean Thin Mumbra Border"
          >
            <Shield className={`w-3.5 h-3.5 ${showMumbraBoundary ? "text-purple-600" : "text-gray-500"}`} />
            <span>{showMumbraBoundary ? "Border: ON" : "Border: OFF"}</span>
          </button>

          {/* HIGHLINE ROADS TOGGLE BUTTON */}
          <button
            onClick={() => setHighlightRoads((prev) => !prev)}
            className={`rounded-2xl px-3 py-2 flex items-center gap-1.5 text-xs font-semibold border transition-all active:scale-95 shadow-xs ${
              highlightRoads
                ? "bg-amber-50 text-amber-900 border-amber-300 ring-2 ring-amber-400/20"
                : "bg-white text-gray-700 border-[#E5E7EB] hover:bg-gray-50"
            }`}
            title="Toggle Arterial Road Highlighting"
          >
            <Route className={`w-3.5 h-3.5 ${highlightRoads ? "text-amber-600" : "text-gray-500"}`} />
            <span>{highlightRoads ? "Roads: ON" : "Roads: Off"}</span>
          </button>

          {/* Theme Selector Button */}
          <button
            onClick={() => setShowThemeModal((prev) => !prev)}
            className="bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2 flex items-center gap-1.5 text-xs font-semibold text-[#111827] hover:text-purple-700 border border-[#E5E7EB] shadow-xs hover:shadow-sm transition-all active:scale-95"
            title="Switch Map Visual Theme"
          >
            <Paintbrush className="w-3.5 h-3.5 text-purple-600" />
            <span>{MAP_THEMES[activeTheme].emoji} {MAP_THEMES[activeTheme].name}</span>
          </button>

          {/* Reset View */}
          <button
            onClick={handleResetView}
            className="bg-white/95 backdrop-blur-md rounded-2xl px-3 py-2 flex items-center gap-1.5 text-xs font-semibold text-[#111827] hover:text-purple-700 border border-[#E5E7EB] shadow-xs hover:shadow-sm transition-all active:scale-95"
            title="Reset Map to Mumbra Center"
          >
            <RotateCcw className="w-3.5 h-3.5 text-purple-600" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          {/* 3D Tilt Toggle */}
          <button
            onClick={toggle3DTilt}
            className={`rounded-2xl px-3 py-2 flex items-center gap-1.5 text-xs font-semibold border transition-all active:scale-95 shadow-xs ${
              is3DMode
                ? "text-purple-700 bg-purple-50 border-purple-200"
                : "bg-white text-gray-700 border-[#E5E7EB] hover:bg-gray-50"
            }`}
            title="Toggle 3D Perspective"
          >
            <Compass className={`w-3.5 h-3.5 ${is3DMode ? "text-purple-600" : "text-gray-500"}`} />
            <span>{is3DMode ? "3D" : "2D"}</span>
          </button>

          {/* Legend Button */}
          <button
            onClick={() => setShowLegend((prev) => !prev)}
            className="bg-white/95 backdrop-blur-md rounded-2xl p-2 text-[#6B7280] hover:text-[#111827] border border-[#E5E7EB] shadow-xs transition-all"
            title="Map Guide & Heatmap Legend"
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* HIGHLINE CORRIDORS QUICK-TRANSIT STRIP */}
      {showCorridorBar && (
        <div className="absolute top-20 left-4 z-20 hidden md:flex items-center gap-2 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-2xl border border-[#E5E7EB] shadow-xs">
          <span className="text-[11px] font-bold text-gray-500 flex items-center gap-1 uppercase tracking-wider">
            <Route className="w-3.5 h-3.5 text-amber-500" />
            Transit Arterials:
          </span>
          {MUMBRA_CORRIDORS.map((corridor) => (
            <button
              key={corridor.id}
              onClick={() => handleFlyToCorridor(corridor)}
              className="text-[11px] font-semibold text-gray-700 hover:text-purple-700 bg-gray-50 hover:bg-purple-50 px-2.5 py-1 rounded-xl border border-gray-200 hover:border-purple-300 transition-colors"
            >
              {corridor.name.split("(")[0]}
            </button>
          ))}
          <button
            onClick={() => setShowCorridorBar(false)}
            className="text-gray-400 hover:text-gray-600 pl-1"
            title="Dismiss corridor strip"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* MAP THEME SWITCHER MODAL */}
      {showThemeModal && (
        <div className="absolute top-20 right-4 z-40 w-80 bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-xl animate-in fade-in zoom-in-95 duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2 font-bold text-sm text-[#111827]">
              <Paintbrush className="w-4 h-4 text-purple-600" />
              <span>Map Theme Styles</span>
            </div>
            <button
              onClick={() => setShowThemeModal(false)}
              className="text-[#6B7280] hover:text-[#111827] p-1 rounded-lg hover:bg-gray-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-3 space-y-2">
            {(Object.keys(MAP_THEMES) as MapTheme[]).map((key) => {
              const th = MAP_THEMES[key];
              const isCurrent = activeTheme === key;

              return (
                <button
                  key={key}
                  onClick={() => {
                    setActiveTheme(key);
                    setShowThemeModal(false);
                  }}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-3 ${
                    isCurrent
                      ? "border-purple-600 bg-purple-50/60 ring-2 ring-purple-600/20"
                      : "border-[#E5E7EB] hover:border-purple-200 hover:bg-gray-50"
                  }`}
                >
                  <span className="text-xl p-1.5 rounded-lg bg-white border border-[#E5E7EB] shadow-xs">
                    {th.emoji}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-[#111827]">
                        {th.name}
                      </span>
                      {isCurrent && (
                        <Check className="w-4 h-4 text-purple-600" />
                      )}
                    </div>
                    <p className="text-[11px] text-[#6B7280] leading-snug mt-0.5">
                      {th.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* SURVEILLANCE MAP LEGEND POPUP */}
      {showLegend && (
        <div className="absolute top-20 right-4 z-30 w-72 bg-white rounded-2xl p-4 border border-[#E5E7EB] shadow-xl">
          <div className="flex items-center justify-between pb-2 border-b border-[#E5E7EB]">
            <div className="flex items-center gap-2 font-bold text-xs text-[#111827]">
              <Sparkles className="w-4 h-4 text-purple-600" />
              <span>Surveillance Map Legend</span>
            </div>
            <button
              onClick={() => setShowLegend(false)}
              className="text-[#6B7280] hover:text-[#111827] p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="mt-3">
            <p className="text-[11px] text-[#6B7280] mb-2 leading-relaxed">
              Thermal heatmap density indicates concentrated active pneumonia hospitalizations across Mumbra wards.
            </p>
            <div className="h-2 rounded-full bg-gradient-to-r from-[#00ebff] via-[#5af58c] via-[#ffe11e] via-[#ff7314] to-[#ff194b] shadow-inner" />
            <div className="flex justify-between text-[10px] text-[#6B7280] font-semibold mt-1">
              <span>Low (1-2)</span>
              <span>Moderate</span>
              <span>Hotspot (5-7)</span>
            </div>
          </div>
          <div className="mt-3 pt-2.5 border-t border-[#E5E7EB] space-y-2 text-[11px] text-[#111827] font-medium">
            <div className="flex items-center gap-2">
              <span className="w-4 h-0.5 border-t-2 border-dashed border-indigo-600"></span>
              <span>Refined Mumbra Sector Border (1.5px)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-4 h-1 bg-amber-400 rounded-sm"></span>
              <span>Highlighted Lifeline Highway (NH48)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-md bg-[#66C7F4]"></span>
              <span>Mumbra Creek & Creekside water</span>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM FLOATING AREA CAROUSEL */}
      <nav aria-label="Mumbra Neighborhoods" className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-[94%] max-w-4xl bg-white/95 backdrop-blur-md rounded-2xl p-2.5 border border-[#E5E7EB] shadow-lg">
        <div className="flex items-center justify-between px-2 mb-1.5">
          <span className="text-[12px] font-bold text-[#6B7280] flex items-center gap-1.5 uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-purple-600" />
            Mumbra Localities ({MUMBRA_LOCALITIES.length} Sectors North to South)
          </span>
          <span className="text-[12px] text-purple-600 font-semibold">
            Click sector to inspect
          </span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5 scrollbar-none">
          {MUMBRA_LOCALITIES.map((locality) => {
            const isSelected = selectedLocality?.id === locality.id;
            const criticalCount = locality.patients.filter(
              (p) => p.severity === "Critical"
            ).length;

            return (
              <button
                key={locality.id}
                onClick={() => handleFlyToLocality(locality)}
                className={`flex-shrink-0 px-3.5 py-1.5 rounded-xl flex items-center gap-2.5 transition-all duration-150 border ${
                  isSelected
                    ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                    : "bg-white hover:bg-gray-50 text-[#111827] border-[#E5E7EB] hover:border-purple-300"
                }`}
              >
                <div className="text-left">
                  <div className="font-bold text-xs whitespace-nowrap leading-tight">
                    {locality.name}
                  </div>
                  <div
                    className={`text-[11px] font-medium ${
                      isSelected ? "text-purple-200" : "text-[#6B7280]"
                    }`}
                  >
                    {locality.patients.length} cases
                    {criticalCount > 0 ? ` • ${criticalCount} ICU` : ""}
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    isSelected
                      ? "bg-white text-purple-700"
                      : locality.patients.length >= 5
                      ? "bg-rose-50 text-rose-700 border border-rose-200"
                      : "bg-purple-50 text-purple-700 border border-purple-200"
                  }`}
                >
                  {locality.patients.length}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* RIGHT SIDE FLOATING PATIENT LIST DRAWER */}
      {selectedLocality && (
        <aside aria-label="Locality Patient Surveillance Details" className="absolute top-20 right-4 bottom-24 z-30 w-full max-w-md bg-white rounded-2xl p-5 border border-[#E5E7EB] shadow-2xl flex flex-col animate-in fade-in slide-in-from-right duration-250">
          {/* Drawer Header */}
          <div className="flex items-start justify-between pb-3.5 border-b border-[#E5E7EB]">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-xl text-[#111827] tracking-tight">
                  {selectedLocality.name}
                </h2>
                <span className="px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 font-bold text-xs border border-purple-200">
                  {selectedLocality.patients.length} Active Patients
                </span>
              </div>
              <p className="text-xs text-[#6B7280] mt-1 flex items-center gap-1.5 font-medium">
                <Hospital className="w-3.5 h-3.5 text-purple-600" />
                {selectedLocality.hospitalNearby}
              </p>
            </div>
            <button
              onClick={() => setSelectedLocality(null)}
              className="p-1.5 rounded-lg bg-gray-50 text-[#6B7280] hover:bg-gray-100 hover:text-[#111827] transition-colors border border-[#E5E7EB]"
              title="Close Drawer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Area Description & KPI Metrics Cards */}
          <div className="py-3">
            <p className="text-xs text-[#6B7280] line-clamp-2 leading-relaxed">
              {selectedLocality.description}
            </p>
            <div className="grid grid-cols-3 gap-2.5 mt-3">
              <div className="bg-rose-50/70 border border-rose-100 rounded-xl p-2.5 text-center">
                <span className="block text-[11px] font-semibold text-rose-600 uppercase">
                  Critical ICU
                </span>
                <span className="font-bold text-lg text-rose-700">
                  {
                    selectedLocality.patients.filter(
                      (p) => p.severity === "Critical"
                    ).length
                  }
                </span>
              </div>
              <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 text-center">
                <span className="block text-[11px] font-semibold text-amber-600 uppercase">
                  Moderate
                </span>
                <span className="font-bold text-lg text-amber-700">
                  {
                    selectedLocality.patients.filter(
                      (p) => p.severity === "Moderate"
                    ).length
                  }
                </span>
              </div>
              <div className="bg-emerald-50/70 border border-emerald-100 rounded-xl p-2.5 text-center">
                <span className="block text-[11px] font-semibold text-emerald-600 uppercase">
                  Mild
                </span>
                <span className="font-bold text-lg text-emerald-700">
                  {
                    selectedLocality.patients.filter((p) => p.severity === "Mild")
                      .length
                  }
                </span>
              </div>
            </div>
          </div>

          {/* Search bar & Severity Tabs in Drawer */}
          <div className="space-y-2.5 pt-1 pb-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-[#6B7280]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient name, ID, or hospital..."
                className="w-full pl-9 pr-8 py-2 rounded-xl text-sm bg-gray-50 border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all placeholder:text-[#6B7280]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-2.5 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold">
              {["All", "Critical", "Moderate", "Mild"].map((filter) => (
                <button
                  key={filter}
                  onClick={() => setDrawerSeverityFilter(filter)}
                  className={`flex-1 py-1.5 rounded-lg text-center transition-all ${
                    drawerSeverityFilter === filter
                      ? "bg-purple-600 text-white shadow-xs"
                      : "bg-gray-100 text-[#6B7280] hover:bg-gray-200"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Patients Scrollable List */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1 mt-1">
            {drawerPatients.length === 0 ? (
              <div className="py-8 text-center text-[#6B7280]">
                <AlertCircle className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p className="text-xs font-medium">No patient records match your criteria</p>
              </div>
            ) : (
              drawerPatients.map((patient) => {
                const isCrit = patient.severity === "Critical";
                const isMod = patient.severity === "Moderate";

                let spo2Color = "text-emerald-700 bg-emerald-50 border-emerald-200";
                if (patient.oxygenLevel < 90) {
                  spo2Color = "text-rose-700 bg-rose-50 border-rose-200 font-bold";
                } else if (patient.oxygenLevel <= 94) {
                  spo2Color = "text-amber-700 bg-amber-50 border-amber-200";
                }

                return (
                  <div
                    key={patient.id}
                    className="p-3 rounded-xl bg-white border border-[#E5E7EB] shadow-xs hover:border-purple-300 hover:shadow-sm transition-all relative overflow-hidden"
                  >
                    <div
                      className={`absolute left-0 top-0 bottom-0 w-1 ${
                        isCrit
                          ? "bg-rose-500"
                          : isMod
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                    />

                    <div className="flex items-start justify-between gap-2 pl-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs text-white ${
                            patient.gender === "M"
                              ? "bg-indigo-600"
                              : "bg-purple-600"
                          }`}
                        >
                          {patient.name
                            .split(" ")
                            .map((n) => n[0])
                            .slice(0, 2)
                            .join("")}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-sm text-[#111827]">
                              {patient.name}
                            </span>
                            <span className="text-[11px] text-[#6B7280]">
                              ({patient.gender}, {patient.age}y)
                            </span>
                          </div>
                          <span className="text-[11px] font-mono text-purple-700 font-semibold">
                            {patient.id}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                          isCrit
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : isMod
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border-emerald-200"
                        }`}
                      >
                        {patient.severity}
                      </span>
                    </div>

                    <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-[11px] pl-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-medium flex items-center gap-1 ${spo2Color}`}
                        >
                          <Activity className="w-3 h-3" />
                          SpO2: {patient.oxygenLevel}%
                        </span>

                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            patient.status === "ICU"
                              ? "bg-purple-100 text-purple-800"
                              : patient.status === "Admitted"
                              ? "bg-blue-100 text-blue-800"
                              : patient.status === "Recovering"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {patient.status}
                        </span>
                      </div>

                      <div className="text-right text-[11px] text-[#6B7280]">
                        <div className="font-medium text-gray-700 truncate max-w-[120px]">
                          {patient.hospital.split(" ")[0]}
                        </div>
                        <div className="flex items-center justify-end gap-1 text-[10px] text-gray-400">
                          <Calendar className="w-2.5 h-2.5" />
                          {patient.admittedDate}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      )}
    </div>
  );
}
