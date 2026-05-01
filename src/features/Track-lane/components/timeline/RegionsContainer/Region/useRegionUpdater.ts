import { useEffect, useState } from "react";
import { useGlobalContextMerged } from "contexts/_index";
import { AudioRegion, MidiRegion, Region } from "models/region/type";
import { updateRegionDisplay } from "models/region/utils/display";
import { useKeys } from "hooks/useKeys";

export function useRegionHooks(region: Region) {
  const allContextMerged = useGlobalContextMerged();
  const { pixelsPerMs, bpm, midiEvents, signature, setRegions } = allContextMerged;
  const [left, updateLeft] = useState((region.startMs + region.truncStart) * pixelsPerMs);
  const keys = useKeys();
  const isAltPressed = keys.alt;

  useEffect(() => {
    if (region.type === "midi") updateRegionDisplay(region as MidiRegion | AudioRegion, allContextMerged);
    // eslint-disable-next-line
  }, [region.startMs, region.endMs, JSON.stringify(midiEvents.filter((ev) => ev.RegionDataId === region.id))]);

  useEffect(() => {
    updateLeft((region.startMs + region.truncStart) * pixelsPerMs);
  }, [region.startMs, region.truncStart, pixelsPerMs, bpm, signature]);

  useEffect(() => {
    if (region.copyId !== undefined || region.originalId !== undefined) {
      var labWithoutCopy = region.label.replace("_copy", "");
      var newLabel = isAltPressed && region.copyId ? labWithoutCopy + "_copy" : labWithoutCopy;
      if (newLabel !== region.label) {
        setRegions((prev) =>
          prev.map((r) => {
            if (r.id === region.id) r.label = newLabel;
            return r;
          }),
        );
      }
    }
  }, [isAltPressed]);

  return { isAltPressed, left };
}
