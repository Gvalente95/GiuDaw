import type { GlobalContextMerged } from "contexts/_index";
import type { Region } from "models/region/type";

import { useRegionFadeDrag } from "./useRegionFadeDrag";
import { RegionFade } from "./RegionFade";
import { useEffect } from "react";
import { buildAudioRegionImages, getRegionImage, updateRegionDisplay } from "models/region/utils/index";

import "./style.css";

export function TrRegionImage({ region, ctx }: { region: Region; ctx: GlobalContextMerged }) {
  const { pixelsPerMs } = ctx;
  const { onFadeMouseDown } = useRegionFadeDrag({ region, ctx });

  const leftCrop = region.truncStart * pixelsPerMs;
  const rightCrop = region.truncEnd * pixelsPerMs;

  useEffect(() => {
    if (region.type === "audio" && !region.images) buildAudioRegionImages(region, ctx);
    else if (region.type === "midi") updateRegionDisplay(region, ctx);
    // eslint-disable-next-line
  }, [region]);

  const { img, type } = getRegionImage(region, ctx);

  return (
    <div className="tr-region__image-container">
      <div style={{ width: 10, height: 10, position: "absolute", zIndex: 999 }}>
        {ctx.showDebugger && <div style={{ textAlign: "center", backgroundColor: "white", color: "black", fontSize: "10px", width: "80px" }}>{`res: ${type}`}</div>}
      </div>
      <img
        src={img!}
        alt="waveform"
        className="tr-region__image"
        style={{
          left: -leftCrop,
          right: rightCrop,
          width: `calc(100% + ${leftCrop + rightCrop}px)`,
        }}
      />
      {!region.isRecording && (
        <>
          <RegionFade region={region} onFadeMouseDown={onFadeMouseDown} side="left" />
          <RegionFade region={region} onFadeMouseDown={onFadeMouseDown} side="right" />
        </>
      )}
    </div>
  );
}
