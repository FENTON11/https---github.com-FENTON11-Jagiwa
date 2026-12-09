// app/color-picker/page.tsx
"use client";

import Header from "@/components/Header/Header";
import React, { useState, useRef, useEffect, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────
interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSV {
  h: number;
  s: number;
  v: number;
}

// ─── Color helpers ────────────────────────────────────────────────────
const hexToRgb = (hex: string): RGB => {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const num = parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
};

const rgbToHex = ({ r, g, b }: RGB): string => {
  const toHex = (n: number) =>
    Math.round(Math.max(0, Math.min(255, n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

const rgbToHsv = ({ r, g, b }: RGB): HSV => {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s: s * 100, v: v * 100 };
};

const hsvToRgb = ({ h, s, v }: HSV): RGB => {
  const sn = s / 100;
  const vn = v / 100;
  const c = vn * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = vn - c;
  let rn = 0;
  let gn = 0;
  let bn = 0;
  if (h < 60) {
    rn = c;
    gn = x;
  } else if (h < 120) {
    rn = x;
    gn = c;
  } else if (h < 180) {
    gn = c;
    bn = x;
  } else if (h < 240) {
    gn = x;
    bn = c;
  } else if (h < 300) {
    rn = x;
    bn = c;
  } else {
    rn = c;
    bn = x;
  }
  return {
    r: Math.round((rn + m) * 255),
    g: Math.round((gn + m) * 255),
    b: Math.round((bn + m) * 255),
  };
};

const hsvToHex = (hsv: HSV): string => rgbToHex(hsvToRgb(hsv));
const hexToHsv = (hex: string): HSV => rgbToHsv(hexToRgb(hex));

// ─── Preset palette ───────────────────────────────────────────────────
const paletteColors: string[] = [
  "#000000",
  "#1f2937",
  "#374151",
  "#6b7280",
  "#9ca3af",
  "#d1d5db",
  "#f3f4f6",
  "#ffffff",
  "#7f1d1d",
  "#b91c1c",
  "#dc2626",
  "#ef4444",
  "#f87171",
  "#fca5a5",
  "#fecaca",
  "#fee2e2",
  "#78350f",
  "#b45309",
  "#d97706",
  "#f59e0b",
  "#fbbf24",
  "#fcd34d",
  "#fde68a",
  "#fef3c7",
  "#14532d",
  "#15803d",
  "#16a34a",
  "#22c55e",
  "#4ade80",
  "#86efac",
  "#bbf7d0",
  "#dcfce7",
  "#164e63",
  "#0e7490",
  "#0891b2",
  "#06b6d4",
  "#22d3ee",
  "#67e8f9",
  "#a5f3fc",
  "#cffafe",
  "#1e3a8a",
  "#1d4ed8",
  "#2563eb",
  "#3b82f6",
  "#60a5fa",
  "#93c5fd",
  "#bfdbfe",
  "#dbeafe",
  "#4c1d95",
  "#6d28d9",
  "#7c3aed",
  "#8b5cf6",
  "#a78bfa",
  "#c4b5fd",
  "#ddd6fe",
  "#ede9fe",
  "#581c87",
  "#7e22ce",
  "#9333ea",
  "#a855f7",
  "#c084fc",
  "#d8b4fe",
  "#e9d5ff",
  "#f3e8ff",
  "#831843",
  "#be185d",
  "#db2777",
  "#ec4899",
  "#f472b6",
  "#f9a8d4",
  "#fbcfe8",
  "#fce7f3",
];

// ─── Inline Palette ───────────────────────────────────────────────────
interface PaletteProps {
  value: string;
  onChange: (hex: string) => void;
}

const InlinePalette: React.FC<PaletteProps> = ({ value, onChange }) => (
  <div className="grid grid-cols-8 gap-1.5 p-3 bg-white rounded-xl border border-gray-200">
    {paletteColors.map((hex) => {
      const isSelected = value.toLowerCase() === hex.toLowerCase();
      return (
        <button
          key={hex}
          type="button"
          onClick={() => onChange(hex)}
          className={
            "w-7 h-7 rounded-md border transition-all hover:scale-110 " +
            (isSelected
              ? "ring-2 ring-offset-2 ring-blue-500 border-transparent"
              : "border-gray-200")
          }
          style={{ backgroundColor: hex }}
          title={hex}
          aria-label={`Select color ${hex}`}
        />
      );
    })}
  </div>
);

// ─── Inline HSV Picker ────────────────────────────────────────────────
interface PickerProps {
  value: string;
  onChange: (hex: string) => void;
}

const InlinePicker: React.FC<PickerProps> = ({ value, onChange }) => {
  const [hsv, setHsv] = useState<HSV>(() => hexToHsv(value));
  const squareRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<"sv" | "hue" | null>(null);

  // Keep HSV in sync when external value changes
  useEffect(() => {
    const incoming = hexToHsv(value);
    setHsv((prev) => {
      // Avoid jitter when hex matches the HSV-derived hex
      if (hsvToHex(prev) === value.toLowerCase()) return prev;
      return incoming;
    });
  }, [value]);

  const emit = (next: HSV) => {
    setHsv(next);
    onChange(hsvToHex(next));
  };

  const handleSV = useCallback(
    (clientX: number, clientY: number) => {
      if (!squareRef.current) return;
      const rect = squareRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      emit({ ...hsv, s: x * 100, v: (1 - y) * 100 });
    },
    [hsv],
  );

  const handleHue = useCallback(
    (clientX: number) => {
      if (!hueRef.current) return;
      const rect = hueRef.current.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      emit({ ...hsv, h: x * 360 });
    },
    [hsv],
  );

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      if (dragging === "sv") handleSV(e.clientX, e.clientY);
      else handleHue(e.clientX);
    };
    const onUp = () => setDragging(null);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [dragging, handleSV, handleHue]);

  const pureHue = hsvToHex({ h: hsv.h, s: 100, v: 100 });

  return (
    <div className="w-64 p-3 bg-white rounded-xl border border-gray-200 space-y-3">
      {/* Saturation / Value square */}
      <div
        ref={squareRef}
        onMouseDown={(e) => {
          e.preventDefault();
          setDragging("sv");
          handleSV(e.clientX, e.clientY);
        }}
        className="relative w-full h-40 rounded-lg cursor-crosshair select-none"
        style={{
          backgroundColor: pureHue,
          backgroundImage:
            "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent)",
        }}
      >
        <div
          className="absolute w-4 h-4 rounded-full border-2 border-white shadow -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            left: `${hsv.s}%`,
            top: `${100 - hsv.v}%`,
            backgroundColor: value,
          }}
        />
      </div>

      {/* Hue slider */}
      <div
        ref={hueRef}
        onMouseDown={(e) => {
          e.preventDefault();
          setDragging("hue");
          handleHue(e.clientX);
        }}
        className="relative w-full h-3 rounded-full cursor-pointer select-none"
        style={{
          background:
            "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)",
        }}
      >
        <div
          className="absolute top-1/2 w-4 h-4 rounded-full border-2 border-white shadow -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: pureHue }}
        />
      </div>

      {/* Hex input */}
      <div className="flex items-center gap-2">
        <div
          className="w-8 h-8 rounded-md border border-gray-200 shrink-0"
          style={{ backgroundColor: value }}
        />
        <input
          type="text"
          value={value.toUpperCase()}
          onChange={(e) => {
            const v = e.target.value;
            if (/^#?[0-9a-fA-F]{0,6}$/.test(v)) {
              onChange(v.startsWith("#") ? v : `#${v}`);
            }
          }}
          className="flex-1 px-2 py-1.5 text-xs font-mono border border-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          maxLength={7}
        />
      </div>
    </div>
  );
};

// ─── Main component ───────────────────────────────────────────────────
const ColorPicker = () => {
  const [color, setColor] = useState<string>("#3b82f6");

  return (
    <div className="m-2 md:m-10 mt-24 p-2 md:p-10 bg-white rounded-3xl">
      <Header category="App" title="Color Picker" />

      {/* Live preview */}
      <div className="mt-6 max-w-3xl mx-auto">
        <div
          id="preview"
          className="w-full h-32 rounded-2xl border border-gray-200 shadow-sm flex items-center justify-center transition-colors"
          style={{ backgroundColor: color }}
        >
          <span
            className="text-lg font-semibold px-4 py-2 rounded-lg bg-white/80 backdrop-blur"
            style={{ color: "#111827" }}
          >
            {color.toUpperCase()}
          </span>
        </div>

        {/* Pickers */}
        <div className="flex justify-center items-start gap-10 flex-wrap mt-10">
          <div className="flex flex-col items-center">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Inline Palette
            </p>
            <InlinePalette value={color} onChange={setColor} />
          </div>

          <div className="flex flex-col items-center">
            <p className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Inline Picker
            </p>
            <InlinePicker value={color} onChange={setColor} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;
