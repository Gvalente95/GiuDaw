import type { GlobalContextMerged } from "contexts/_index";
import type { Region } from "models/region/type";

import { getSelectedRegions } from "models/region/utils/get";

export function setRegionOrSelectionProperty<T extends keyof Region>(region: Region, key: T, value: Region[T], ctx: GlobalContextMerged) {
  const { setRegions, selectedRegionIds } = ctx;
  if (selectedRegionIds.includes(region.id)) setSelectedRegionsProperty(key, value, ctx);
  else setRegions((prev) => prev.map((r) => (r.id === region.id ? { ...r, [key]: value } : r)));
}

export function setRegionProperty<T extends keyof Region>(region: Region, key: T, value: Region[T], ctx: GlobalContextMerged) {
  ctx.setRegions((prev) => prev.map((r) => (r.id === region.id ? { ...r, [key]: value } : r)));
}

export function setSelectedRegionsProperty<T extends keyof Region>(key: T, value: Region[T], ctx: GlobalContextMerged) {
  const { setRegions, regions } = ctx;
  const selectedRegions = getSelectedRegions(regions, ctx);
  setRegions((prev) =>
    prev.map((r) => {
      const selected = selectedRegions.find((sr) => sr.id === r.id);
      if (!selected) return r;
      let newValue = value;
      return { ...r, [key]: newValue };
    }),
  );
}
