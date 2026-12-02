"use client";

/**
 * Non-blocking splash export preserved for backwards compatibility.
 * Deliberately renders null so first paint & JS-disabled sessions never hide real page content.
 */
export function BrandedLoader() {
  return null;
}
