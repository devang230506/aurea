"use client";

import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from "react";
import { resolveViewerFeatureFlag } from "./feature-flag-resolver";

export interface ViewerFeatureFlagOverrides {
  viewerV2?: boolean;
  tryOn?: boolean;
}

const ViewerFeatureFlagContext = createContext<ViewerFeatureFlagOverrides>({});

export function ViewerFeatureFlagProvider({ value, children }: { value: ViewerFeatureFlagOverrides; children: ReactNode }) {
  return createElement(ViewerFeatureFlagContext.Provider, { value }, children);
}

function isEnabled(name: "viewer" | "tryon", envEnabled: boolean): boolean {
  if (typeof window === "undefined") return envEnabled;
  return resolveViewerFeatureFlag(name, window.location.search, envEnabled);
}

export function useViewerFeatureFlags() {
  const overrides = useContext(ViewerFeatureFlagContext);
  const viewerEnv = process.env.NEXT_PUBLIC_RING_VIEWER_V2 === "true";
  const tryOnEnv = process.env.NEXT_PUBLIC_RING_TRYON === "true";
  const [mounted, setMounted] = useState(false);
  const [flags, setFlags] = useState(() => ({
    viewerV2: resolveViewerFeatureFlag("viewer", typeof window === "undefined" ? "" : window.location.search, viewerEnv),
    tryOn: resolveViewerFeatureFlag("tryon", typeof window === "undefined" ? "" : window.location.search, tryOnEnv),
  }));

  useEffect(() => {
    setMounted(true);
    const update = () => setFlags({ viewerV2: isEnabled("viewer", viewerEnv), tryOn: isEnabled("tryon", tryOnEnv) });
    window.addEventListener("popstate", update);
    return () => window.removeEventListener("popstate", update);
  }, [viewerEnv, tryOnEnv]);

  // Keep server/client markup identical, but retain the query state captured before route URL sync effects run.
  const active = mounted ? flags : { viewerV2: viewerEnv, tryOn: tryOnEnv };
  return {
    viewerV2: overrides.viewerV2 ?? active.viewerV2,
    tryOn: overrides.tryOn ?? active.tryOn,
  };
}
