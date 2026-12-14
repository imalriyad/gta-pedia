"use client";

import { useEffect } from "react";

const SOCIAL_BAR_SRC = "https://bauval.org/14/ca448ee62e724c55c6e87b3ec16ddefd";
const POPUNDER_SRC = "https://abscloud.org/1/5c13f72ff762b8f3f0c739a7bcdf5f9d";

function loadScript(id: string, src: string) {
  if (document.getElementById(id)) return;
  const script = document.createElement("script");
  script.id = id;
  script.src = src;
  script.async = true;
  script.dataset.cfasync = "false";
  document.body.appendChild(script);
}

/** Delays the overlay tags until after the page has rendered and caps popunder loading per tab session. */
export function AdNetworkScripts() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadScript("gta6pedia-socialbar-ad", SOCIAL_BAR_SRC);

      try {
        if (window.sessionStorage.getItem("gta6pedia-popunder-loaded")) return;
        window.sessionStorage.setItem("gta6pedia-popunder-loaded", "1");
        loadScript("gta6pedia-popunder-ad", POPUNDER_SRC);
      } catch {
        // If storage is unavailable, still load once for this page visit.
        loadScript("gta6pedia-popunder-ad", POPUNDER_SRC);
      }
    }, 2500);

    return () => window.clearTimeout(timer);
  }, []);

  return null;
}
