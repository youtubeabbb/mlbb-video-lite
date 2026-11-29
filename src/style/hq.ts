/** Image helper (lite edition: uses the original file as-is). */
export function hqSrc(src: string, _boxW?: number, _boxH?: number, _fit?: "cover" | "contain"): string {
  return src;
}
export const assetSize = (_src: string): { w: number; h: number } | undefined => undefined;
