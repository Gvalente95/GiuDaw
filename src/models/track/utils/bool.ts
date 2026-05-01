import { GlobalContextMerged } from "contexts/Global_Context";
import { Track } from "../type";

export function isTrackSelected(track: Track, ctx: GlobalContextMerged) {
  return ctx.selectedTracksIndexes.includes(ctx.tracks.indexOf(track));
}

export function isTrackIdSelected(trackId: number, ctx: GlobalContextMerged) {
  const track = ctx.tracks.find((t) => t.id === trackId);
  return track && ctx.selectedTracksIndexes.includes(ctx.tracks.indexOf(track));
}
