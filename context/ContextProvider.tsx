"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type {
  ChangeEvent,
  Dispatch,
  ReactNode,
  SetStateAction,
} from "react";

type ClickState = {
  chat: boolean;
  cart: boolean;
  userProfile: boolean;
  notification: boolean;
};

type StateContextValue = {
  currentColor: string;
  currentMode: string;
  activeMenu: boolean;
  screenSize: number | undefined;
  setScreenSize: Dispatch<SetStateAction<number | undefined>>;
  handleClick: (clicked: keyof ClickState) => void;
  isClicked: ClickState;
  initialState: ClickState;
  setIsClicked: Dispatch<SetStateAction<ClickState>>;
  setActiveMenu: Dispatch<SetStateAction<boolean>>;
  setCurrentColor: Dispatch<SetStateAction<string>>;
  setCurrentMode: Dispatch<SetStateAction<string>>;
  setMode: (event: ChangeEvent<HTMLSelectElement>) => void;
  setColor: (color: string) => void;
  themeSettings: boolean;
  setThemeSettings: Dispatch<SetStateAction<boolean>>;
};

const initialState: ClickState = {
  chat: false,
  cart: false,
  userProfile: false,
  notification: false,
};

const StateContext = createContext<StateContextValue | undefined>(undefined);

export function ContextProvider({ children }: { children: ReactNode }) {
  const [screenSize, setScreenSize] = useState<number>();
  const [currentColor, setCurrentColor] = useState("#03C9D7");
  const [currentMode, setCurrentMode] = useState("Light");
  const [themeSettings, setThemeSettings] = useState(false);
  const [activeMenu, setActiveMenu] = useState(true);
  const [isClicked, setIsClicked] = useState(initialState);

  const setMode = useCallback((event: ChangeEvent<HTMLSelectElement>) => {
    const mode = event.target.value;
    setCurrentMode(mode);
    window.localStorage.setItem("themeMode", mode);
  }, []);

  const setColor = useCallback((color: string) => {
    setCurrentColor(color);
    window.localStorage.setItem("colorMode", color);
  }, []);

  const handleClick = useCallback((clicked: keyof ClickState) => {
    setIsClicked({ ...initialState, [clicked]: true });
  }, []);

  const value = useMemo(
    () => ({
      currentColor,
      currentMode,
      activeMenu,
      screenSize,
      setScreenSize,
      handleClick,
      isClicked,
      initialState,
      setIsClicked,
      setActiveMenu,
      setCurrentColor,
      setCurrentMode,
      setMode,
      setColor,
      themeSettings,
      setThemeSettings,
    }),
    [
      currentColor,
      currentMode,
      activeMenu,
      screenSize,
      handleClick,
      isClicked,
      setMode,
      setColor,
      themeSettings,
    ],
  );

  return (
    <StateContext.Provider value={value}>{children}</StateContext.Provider>
  );
}

export function useStateContext() {
  const context = useContext(StateContext);

  if (context === undefined) {
    throw new Error("useStateContext must be used within a ContextProvider");
  }

  return context;
}