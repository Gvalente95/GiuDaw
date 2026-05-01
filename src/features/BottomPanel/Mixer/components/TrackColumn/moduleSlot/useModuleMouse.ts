import { useRef } from "react";
import type { GlobalContextMerged } from "contexts/_index";
import type { Track } from "models/track/type";
import type { TrackModule, TrackModuleCategories, TrackModuleSlot } from "models/track/module/type";

import { useMouseHandlers } from "hooks/useMouseHandler";

import { MxDraggedSlot } from "./type";
import { clearTrackModuleAtId, createModule, getTrackModuleAtSlot, writeModule } from "models/track/module/utils/_index";
import { setContextMenu } from "shared/ui";
import { getMixerSlot_Options } from "shared/contextMenuOptions/moduleCtx";
import { isEmptyModule } from "models/track/module/utils/bool";

export function useModuleMouseHandlers(module: TrackModule | null, track: Track, slot: TrackModuleSlot, isDraggedSlot: boolean, ctx: GlobalContextMerged) {
  const { setContextMenuData, setMasterTrack, setTracks, draggedSlot, draggedTarget, tracks, masterTrack, setDraggedTarget, setDraggedSlot } = ctx;

  const draggedSlotRef = useRef<MxDraggedSlot>(null);
  const slotRef = useRef(null);
  const slotHasModule = !isEmptyModule(module);
  const isDisabled = !isDraggedSlot && draggedSlotRef.current !== null && draggedSlotRef.current.ref === slotRef;

  const { handleMouseDown } = useMouseHandlers({
    onMouseDown: (e) => {
      if (e.button === 2) return;
      setContextMenuData(null);
      setDraggedTarget(null);
      if (slotHasModule) {
        if (e.shiftKey && module) clearTrackModuleAtId(track, module.id, ctx);
        else {
          var offset = [0, 0];
          if (slotRef.current) {
            const rect = (slotRef.current as HTMLElement).getBoundingClientRect();
            offset = [e.clientX - rect.left, e.clientY - rect.top];
          }
          const pos = [e.clientX - offset[0], e.clientY - offset[1]];
          draggedSlotRef.current = { shown: true, slot: slot, track: track, ref: slotRef, x: pos[0], y: pos[1], rx: offset[0], ry: offset[1] };
        }
      } else setContextMenu(e, getMixerSlot_Options(module, track, slot, ctx), setContextMenuData);
    },

    onDrag: (e) => {
      if (slotHasModule && draggedSlotRef.current) {
        const { rx, ry } = draggedSlotRef.current;
        const pos = [e.clientX - rx, e.clientY - ry];

        const hoveredElement = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
        const targetSlotElement = hoveredElement?.closest?.(`[data-mx-track-id][data-mx-slot-idx][data-mx-has-track="true"][data-mx-slot-type="${slot.type}"]`) as HTMLElement | null;

        const hasTarget = Boolean(targetSlotElement);
        draggedSlotRef.current = {
          ...draggedSlotRef.current,
          x: pos[0],
          y: pos[1],
          shown: !hasTarget,
        };
        setDraggedSlot(draggedSlotRef.current);

        if (!targetSlotElement) {
          setDraggedTarget((prev: any) => (prev ? null : prev));
          return;
        }

        const targetTrackId = Number(targetSlotElement.dataset.mxTrackId);
        const targetSlotIdx = Number(targetSlotElement.dataset.mxSlotIdx);
        const targetSlotType = targetSlotElement.dataset.mxSlotType as TrackModuleCategories | undefined;

        if (!Number.isInteger(targetTrackId) || targetTrackId < -1 || !Number.isInteger(targetSlotIdx) || targetSlotIdx < 0) {
          setDraggedTarget((prev: any) => (prev ? null : prev));
          return;
        }

        setDraggedTarget((prev: any) => {
          if (prev && prev.trackId === targetTrackId && prev.slotIdx === targetSlotIdx && prev.type === targetSlotType) return prev;
          return { trackId: targetTrackId, slotIdx: targetSlotIdx, type: targetSlotType };
        });
      }
    },

    onMouseUp: (e) => {
      if (e.button === 2) return;

      const hadActiveDrag = Boolean(draggedSlotRef.current);
      var shouldSetContext = !e.shiftKey && !e.metaKey && !e.altKey && !slotHasModule;

      if (shouldSetContext && slotRef.current) {
        const rect = (slotRef.current as HTMLElement).getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
          shouldSetContext = false;
          if (!e.altKey && !hadActiveDrag && module) clearTrackModuleAtId(track, module.id, ctx);
        }
      }

      let resolvedTarget = draggedTarget;
      if (draggedSlotRef.current) {
        const hoveredElement = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
        const targetSlotElement = hoveredElement?.closest?.(`[data-mx-track-id][data-mx-slot-idx][data-mx-has-track="true"][data-mx-slot-type="${slot.type}"]`) as HTMLElement | null;
        if (targetSlotElement) {
          const targetTrackId = Number(targetSlotElement.dataset.mxTrackId);
          const targetSlotIdx = Number(targetSlotElement.dataset.mxSlotIdx);
          const hasTrack = targetSlotElement.dataset.mxHasTrack === "true";
          if (hasTrack && Number.isInteger(targetTrackId) && Number.isInteger(targetSlotIdx) && targetSlotIdx >= 0) {
            resolvedTarget = { trackId: targetTrackId, slotIdx: targetSlotIdx, type: slot.type };
          }
        }
      }

      if (draggedSlotRef.current && resolvedTarget) {
        const sourceTrack = draggedSlotRef.current.track as Track;
        const sourceSlot = draggedSlotRef.current.slot;

        const targetIsMaster = masterTrack.id === resolvedTarget.trackId;
        const targetTrack = targetIsMaster ? masterTrack : tracks.find((t) => t.id === resolvedTarget.trackId);
        const targetSlotIdx = resolvedTarget.slotIdx;
        const targetSlotType = resolvedTarget.type;

        const isCopyDrop = e.altKey;

        if (sourceTrack && targetTrack && sourceSlot && targetSlotType) {
          const sourceModule = getTrackModuleAtSlot(sourceTrack, sourceSlot);
          const isSameSlot = sourceTrack === targetTrack && sourceSlot.idx === targetSlotIdx && sourceSlot.type === targetSlotType;
          if (!isSameSlot && !isEmptyModule(sourceModule) && sourceModule) {
            const targetSlot = { idx: targetSlotIdx, type: targetSlotType };
            const clonedModule = createModule(sourceModule.label, { ...sourceModule.data }, targetTrack, targetSlot, ctx);
            writeModule(clonedModule, targetTrack, targetSlot);
            if (!isCopyDrop) clearTrackModuleAtId(track, sourceModule.id, ctx);

            if (targetIsMaster) {
              setMasterTrack((prev) => {
                const next = Object.assign(Object.create(Object.getPrototypeOf(prev)), prev);
                next.effects = [...masterTrack.effectModules];
                next.sends = [...masterTrack.sends];
                next.midiTransformerModules = [...masterTrack.midiTransformerModules];
                next.instrument = masterTrack.instrumentModule ? { ...masterTrack.instrumentModule } : null;
                return next;
              });
            } else setTracks((prev) => [...prev]);
          } else console.warn("UNVALID");
        }
      }

      if (shouldSetContext) setContextMenu(e, getMixerSlot_Options(module, track, slot, ctx), setContextMenuData);
      draggedSlotRef.current = null;
      setDraggedSlot(null);
      setDraggedTarget(null);
    },
  });
  return { handleMouseDown, isDisabled };
}
