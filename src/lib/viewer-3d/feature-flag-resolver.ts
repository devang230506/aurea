export function resolveViewerFeatureFlag(name: "viewer" | "tryon", search: string, envEnabled: boolean): boolean {
  if (envEnabled) return true;
  return new URLSearchParams(search).get(name) === (name === "viewer" ? "v2" : "1");
}
