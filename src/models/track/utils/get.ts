import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { Region } from "models/region/type";

import { filterBy, findIndexesBy } from "utils";

export function getTrackIndex(
    tracks: Track[],
    predicate: (track: Track) => boolean,
): number | undefined {
    return tracks.findIndex((t) => predicate(t));
}
export function getTrack(tracks: Track[], predicate: (track: Track) => boolean): Track | undefined {
    return tracks.find((t) => predicate(t));
}
export function getTracks(tracks: Track[], predicate: (track: Track) => boolean): Track[] {
    return tracks.reduce((acc: Track[], t, i) => {
        if (predicate(t)) acc.push(t);
        return acc;
    }, []);
}

export function getTrackIds(
    tracks: Track[],
    predicate: ((track: Track) => boolean) | null = null,
): number[] {
    if (predicate) {
        return tracks.reduce((acc: number[], t) => {
            if (predicate(t)) acc.push(t.id);
            return acc;
        }, []);
    }
    return tracks.map((t) => t.id);
}

export function getTrackIndexes(
    tracks: Track[],
    predicate: ((track: Track) => boolean) | null = null,
): number[] {
    if (predicate) {
        return tracks.reduce((acc: number[], t, i) => {
            if (predicate(t)) acc.push(i);
            return acc;
        }, []);
    }
    return tracks.map((_, i) => i);
}

export function isTrackVisible(t: Track, ctx: GlobalContextMerged, inMixer?: boolean): boolean {
    if (inMixer) return t.type === "aux" || !t.isHidden || ctx.showHiddenTracks;
    return !t.isHidden || ctx.showHiddenTracks;
}
export function getVisibleTracks(ctx: GlobalContextMerged, inMixer?: boolean): Track[] {
    return filterBy(ctx.tracks, (t) => isTrackVisible(t, ctx, inMixer));
}
export function getVisibleTrackIndexes(ctx: GlobalContextMerged, inMixer: boolean): number[] {
    return findIndexesBy(ctx.tracks, (t) => isTrackVisible(t, ctx, inMixer));
}

export function getHiddenTrackIndexes(ctx: GlobalContextMerged): number[] {
    return findIndexesBy(ctx.tracks, (t) => t.isHidden && !ctx.showHiddenTracks);
}

export function getMixerTracks(ctx: GlobalContextMerged): Track[] {
    return filterBy(ctx.tracks, (t) => t.type === "aux" || !t.isHidden || ctx.showHiddenTracks);
}

export function getMixerTrackIndexes(ctx: GlobalContextMerged): number[] {
    return findIndexesBy(
        ctx.tracks,
        (t) => t.type === "aux" || !t.isHidden || ctx.showHiddenTracks,
    );
}

export function getSelectedTracks(
    ctx: GlobalContextMerged,
    predicate: ((item: Track) => boolean) | null = null,
): Track[] {
    return ctx.tracks.filter(
        (t, _) => ctx.selectedTracksIndexes.includes(_) && (!predicate || predicate(t)),
    );
}

export function getTrackRegions(
    t: Track,
    ctx: GlobalContextMerged,
    predicate: ((item: Region) => boolean) | null = null,
): Region[] {
    const trackIndex = ctx.tracks.findIndex((tr) => tr.id === t.id);
    if (trackIndex === -1) return [];
    return ctx.regions.filter((r) => r.trackIndex === trackIndex && (!predicate || predicate(r)));
}

export function getTrackRegionIndexes(
    t: Track,
    ctx: GlobalContextMerged,
    predicate: ((item: Region) => boolean) | null = null,
): number[] {
    const trackIndex = ctx.tracks.findIndex((tr) => tr.id === t.id);
    if (trackIndex === -1) return [];
    return ctx.regions.reduce((acc: number[], region, index) => {
        if (region.trackIndex === trackIndex && (!predicate || predicate(region))) acc.push(index);
        return acc;
    }, []);
}

export function getTrackRegionsCount(
    t: Track,
    ctx: GlobalContextMerged,
    predicate: ((r: Region) => boolean) | null = null,
): number {
    return getTrackRegions(t, ctx, predicate).length;
}

export function selectTrackRegions(
    t: Track,
    ctx: GlobalContextMerged,
    preserveOther: boolean = false,
) {
    const { setSelectedRegionIds, selectedRegionIds } = ctx;
    const trackRegions = getTrackRegions(t, ctx);

    if (preserveOther) {
        const otherIds = selectedRegionIds.filter((id) => !trackRegions.some((r) => r.id === id));
        const trackIds = trackRegions.map((r) => r.id);
        setSelectedRegionIds([...otherIds, ...trackIds]);
    } else {
        setSelectedRegionIds(trackRegions.map((r) => r.id));
    }
}

export function getTrackIndexesFromIds(ids: number[], ctx: GlobalContextMerged) {
    return ctx.tracks
        .filter((at) => ids.includes(at.id))
        .map((ft) => ctx.tracks.findIndex((tt) => tt.id === ft.id));
}
