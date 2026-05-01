import { GlobalContextMerged } from "contexts/Global_Context";

export function toggleTrackEqVisibility(trackId: number, ctx: GlobalContextMerged) {
  const { tracksOpenEqIds } = ctx;
  if (tracksOpenEqIds.includes(trackId)) ctx.setTracksOpenEqIds((prev) => prev.filter((id) => id !== trackId));
  else ctx.setTracksOpenEqIds((prev) => [...prev, trackId]);
}

export function closeTrackEqVisibility(trackId: number, ctx: GlobalContextMerged) {
  if (ctx.tracksOpenEqIds.includes(trackId)) ctx.setTracksOpenEqIds((prev) => prev.filter((id) => id !== trackId));
}

export function openTrackEqVisibility(trackId: number, ctx: GlobalContextMerged) {
  if (!ctx.tracksOpenEqIds.includes(trackId)) ctx.setTracksOpenEqIds((prev) => [...prev, trackId]);
}
