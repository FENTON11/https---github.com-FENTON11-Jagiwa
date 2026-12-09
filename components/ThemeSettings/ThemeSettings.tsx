// components/ThemeSettings.tsx
"use client";

import React, { useEffect } from "react";
import { MdOutlineCancel } from "react-icons/md";
import { BsCheck } from "react-icons/bs";
import { useTheme } from "next-themes";

import { themeColors } from "@/data/dummy";
import { useStateContext } from "@/context/ContextProvider";

interface ThemeColor {
  name: string;
  color: string;
}

const ThemeSettings: React.FC = () => {
  const {
    setColor,
    setMode,
    setCurrentMode,
    currentMode,
    currentColor,
    setThemeSettings,
  } = useStateContext();
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    if (resolvedTheme) {
      setCurrentMode(resolvedTheme === "dark" ? "Dark" : "Light");
    }
  }, [resolvedTheme, setCurrentMode]);

  return (
    <div className="bg-half-transparent w-screen fixed nav-item top-0 right-0 z-50">
      <div className="float-right h-screen dark:text-gray-200 bg-white dark:bg-[#484B52] w-400">
        {/* Header */}
        <div className="flex justify-between items-center p-4 ml-4">
          <p className="font-semibold text-lg">Settings</p>
          <button
            type="button"
            onClick={() => setThemeSettings(false)}
            className="text-2xl p-3 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:bg-[#3a3d44] transition"
            aria-label="Close settings"
          >
            <MdOutlineCancel />
          </button>
        </div>

        {/* Theme mode */}
        <div className="flex-col border-t border-gray-200 dark:border-gray-600 p-4 ml-4">
          <p className="font-semibold text-xl">Theme Option</p>

          <div className="mt-4 flex items-center">
            <input
              type="radio"
              id="light"
              name="theme"
              value="Light"
              className="cursor-pointer"
              onChange={() => {
                setMode("Light");
                setTheme("light");
              }}
              checked={currentMode === "Light"}
            />
            <label htmlFor="light" className="ml-2 text-md cursor-pointer">
              Light
            </label>
          </div>
          <div className="mt-2 flex items-center">
            <input
              type="radio"
              id="dark"
              name="theme"
              value="Dark"
              className="cursor-pointer"
              onChange={() => {
                setMode("Dark");
                setTheme("dark");
              }}
              checked={currentMode === "Dark"}
            />
            <label htmlFor="dark" className="ml-2 text-md cursor-pointer">
              Dark
            </label>
          </div>
        </div>

        {/* Theme colors */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-600 ml-4">
          <p className="font-semibold text-xl">Theme Colors</p>
          <div className="flex gap-3 mt-2">
            {themeColors.map((item: ThemeColor) => (
              <div key={item.name} className="relative group">
                <button
                  type="button"
                  className="h-10 w-10 rounded-full cursor-pointer flex items-center justify-center transition-transform hover:scale-110"
                  style={{ backgroundColor: item.color }}
                  onClick={() => setColor(item.color)}
                  aria-label={`Set theme color to ${item.name}`}
                >
                  {item.color === currentColor && (
                    <BsCheck className="text-2xl text-white" />
                  )}
                </button>

                {/* Native tooltip — replaces Syncfusion TooltipComponent */}
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 rounded-md bg-gray-900 text-white text-xs whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 pointer-events-none">
                  {item.name}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSettings;
