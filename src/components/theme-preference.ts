"use client";

import { useSyncExternalStore } from "react";
import { isThemePreference, THEME_STORAGE_KEY, type ThemePreference } from "@/lib/theme";

function subscribeToThemeChanges(onThemeChange: () => void) {
  window.addEventListener("storage", onThemeChange);
  return () => window.removeEventListener("storage", onThemeChange);
}

function readThemePreference(): ThemePreference {
  try {
    const savedPreference = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemePreference(savedPreference) ? savedPreference : "system";
  } catch (error) {
    console.error("Could not read the saved theme", error);
    return "system";
  }
}

export function useThemePreference() {
  return useSyncExternalStore<ThemePreference>(subscribeToThemeChanges, readThemePreference, () => "system");
}

export function saveThemePreference(preference: ThemePreference) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch (error) {
    console.error("Could not save the theme", error);
  }
  // Browsers only fire "storage" in the other tabs, so this tab announces the change to the theme script itself.
  window.dispatchEvent(new StorageEvent("storage", { key: THEME_STORAGE_KEY }));
}
