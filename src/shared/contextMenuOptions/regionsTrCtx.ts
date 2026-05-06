import type { GlobalContextMerged } from "contexts/_index";
import type { Region } from "models/region/type";
import type { Track } from "models/track/type";

import {
    placeLoopToSelection,
    toLabel,
    trMouseXToMs,
    insertInStateArray,
    truncateLabel,
} from "utils";
import { openEditor } from "features/BottomPanel/Piano-roll/components/utils";
import {
    ContextMenuOption,
    ctxOption,
    ctxOptionsParent,
    ctxSimpleOption,
} from "shared/ui/Containers/ContextMenu/utils/ContextMenuOption";
import { exportRegions } from "models/region/utils/export";
import { addTrack } from "models/track/factory";
import { QuantizeRegionMidiEvents } from "models/MidiEvent/utils/quantize";
import {
    deleteSelectedRegions,
    getQuantizableMidiEvents,
    getSelectedRegions,
    splitSelectedRegionsAtPosition,
} from "models/region/utils";

import { addMidiRegion, addAudioRegion, createAudioRegion } from "models/region/factory";
import { copyPasteRegionsCtxOption } from "./copyPasteCtx";
import { setSelectedRegionsProperty } from "models/region/utils/set";

function buildFileTree(files: string[]) {
    const root: any = {};
    for (const file of files) {
        const parts = file.split("/");
        let node = root;
        for (let i = 0; i < parts.length; i++) {
            const part = parts[i];
            if (!node[part]) node[part] = i === parts.length - 1 ? null : {};
            node = node[part];
        }
    }
    return root;
}

function buildOptionsFromTree(
    node: any,
    path: string,
    audioBuffers: Record<string, any>,
    isOnNewTrack: boolean,
    hover: number,
    startMs: number,
    setRegions: any,
    ctx: GlobalContextMerged,
): ContextMenuOption[] {
    return Object.entries(node)
        .map(([key, value]) => {
            const fullPath = path ? `${path}/${key}` : key;
            const buffer = audioBuffers[fullPath];
            if (value === null && buffer !== null) {
                const buffer = audioBuffers[fullPath];
                return ctxSimpleOption(key, () => {
                    if (isOnNewTrack) {
                        const newTrackInfo = addTrack(ctx, "audio");
                        insertInStateArray(
                            setRegions,
                            createAudioRegion(newTrackInfo.idx, startMs, fullPath, buffer),
                        );
                    } else addAudioRegion(hover, startMs, fullPath, buffer, ctx);
                });
            } else {
                const children = buildOptionsFromTree(
                    value,
                    fullPath,
                    audioBuffers,
                    isOnNewTrack,
                    hover,
                    startMs,
                    setRegions,
                    ctx,
                );
                return ctxOptionsParent(key, children.filter(Boolean));
            }
        })
        .filter(Boolean);
}

export function regionsCreateCtxOption(
    e: MouseEvent,
    track: Track | null | undefined,
    ctx: GlobalContextMerged,
): ContextMenuOption {
    const { setRegions, files, tracks, audioBuffers } = ctx;

    const trackType = track?.type || "";
    const startMs = trMouseXToMs(e, ctx);

    const options: ContextMenuOption[] = [];

    const hover = track ? tracks.indexOf(track) : -1;
    const isOnNewTrack = !track || hover === -1;

    if (trackType === "midi")
        return ctxOption(
            `Add Midi Region`,
            () => addMidiRegion(hover, startMs, ctx),
            false,
            "bottom",
        );

    const fileTree = buildFileTree(files);
    if (audioBuffers) {
        const parentCategories = buildOptionsFromTree(
            fileTree,
            "",
            audioBuffers,
            isOnNewTrack,
            hover,
            startMs,
            setRegions,
            ctx,
        );
        options.push(...parentCategories);
    }
    return ctxOptionsParent("Add Audio Region", options, undefined, !options.length);
}

export function regionSoloEditCtxOption(
    region: Region,
    ctx: GlobalContextMerged,
): ContextMenuOption[] {
    var opts = [ctxOption(`Rename`, () => {})];
    if (region.type === "midi") {
        var events = getQuantizableMidiEvents(region, ctx);
        if (events.length)
            opts.push(
                ctxOption(`Quantize Midi ${events.length}`, () =>
                    QuantizeRegionMidiEvents(region, ctx),
                ),
            );
    }
    opts.push(ctxOption(`Focus in Editor`, () => openEditor(region, ctx), false, "bottom"));
    return opts;
}

export function regionsSelectedEditCtxOption(
    e: MouseEvent,
    region: Region | null,
    ctx: GlobalContextMerged,
): ContextMenuOption[] {
    const count = ctx.selectedRegionIds.length;
    const selectedRegions = getSelectedRegions(ctx.regions, ctx);
    const audioRegions = selectedRegions.filter((r) => r.type === "audio");
    const exportableRegions = audioRegions.filter((r) => r.audioBuffer !== null);
    const countLabel = toLabel(count);
    var opts = [ctxSimpleOption(`Bounce in place`, () => {}, count)];
    if (exportableRegions.length)
        opts.push(
            ctxSimpleOption(
                `Export Audio`,
                () => exportRegions(selectedRegions, ctx),
                exportableRegions.length,
            ),
        );
    if (region) {
        opts.push(ctxOption("Rename", () => {}));
        if (region.type === "midi") {
            var events = getQuantizableMidiEvents(region, ctx);
            if (events.length)
                opts.push(
                    ctxOption(`Quantize Midi ${events.length}`, () =>
                        QuantizeRegionMidiEvents(region, ctx),
                    ),
                );
        }
        opts.push(
            ctxSimpleOption(
                `Split At Locator`,
                () => splitSelectedRegionsAtPosition(trMouseXToMs(e, ctx), ctx),
                undefined,
                "splitRegions_Key",
            ),
        );

        opts.push(ctxSimpleOption(`Focus in Editor`, () => openEditor(region, ctx), undefined));
    }
    if (audioRegions.length) {
        opts.push(
            ctxSimpleOption(
                "Follow Project BPM",
                () => setSelectedRegionsProperty("deformWithBpm", true, ctx),
                audioRegions.length,
            ),
            ctxSimpleOption(
                "Keep Original BPM",
                () => setSelectedRegionsProperty("deformWithBpm", false, ctx),
                audioRegions.length,
            ),
        );
    }

    opts.push(ctxSimpleOption(`Delete`, () => deleteSelectedRegions(ctx), count));
    if (count === 1) return opts;
    return [ctxOptionsParent("Edit Selected", opts, countLabel)];
}

export function getTrRegionsCtxOption(
    e: MouseEvent,
    region: Region | null = null,
    track: Track | null = null,
    ctx: GlobalContextMerged,
): ContextMenuOption {
    const { regions, selectedRegionIds, showRegionHeader, setShowRegionHeader } = ctx;

    if (selectedRegionIds.length === 1 && !region) {
        region = regions.find((r) => r.id === selectedRegionIds[0]);
    }
    const opts = [];

    if (regions.length) {
        opts.push(...regionsSelectedEditCtxOption(e, region, ctx));
    }

    opts.push(...copyPasteRegionsCtxOption(e, ctx));

    if (selectedRegionIds.length) {
        opts.push(
            ctxSimpleOption(
                `${showRegionHeader ? "Hide" : "Show"} All Regions header`,
                () => setShowRegionHeader(!showRegionHeader),
                selectedRegionIds.length,
            ),
        );
        opts.push(
            ctxSimpleOption(
                `Place loop arround selection`,
                () => placeLoopToSelection(ctx),
                selectedRegionIds.length,
                "placeLoopToSelection_Key",
            ),
        );
    }

    var label =
        region && selectedRegionIds.length === 1
            ? `${truncateLabel(region.label, true)} [${region.type}]`
            : "Selected regions";
    return ctxOptionsParent(label, opts, toLabel(selectedRegionIds.length));
}
