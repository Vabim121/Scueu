"use client";

import { useEffect } from "react";
import { useStudio } from "@/store/useStudio";

export function StudioHydration() {
  useEffect(() => {
    void useStudio.persist.rehydrate().finally(() => useStudio.getState().setHydrated(true));
  }, []);
  return null;
}
