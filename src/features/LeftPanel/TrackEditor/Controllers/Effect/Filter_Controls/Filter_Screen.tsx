import type { FilterDataType } from "features/LeftPanel/TrackEditor/Controllers/type";
import type { TrackModule } from "models/track/module/type";

export function FilterControlsDisplay({ module, onChange }: { module: TrackModule; onChange: (data: FilterDataType) => void }) {
  const data = module.data as FilterDataType;
  const freqProperty = data.frequency;
  const mm = data.roloff.value;
  const ff = data.type.value;

  const maxFreq = freqProperty.max;
  const minFreq = freqProperty.min;
  const freqValue = freqProperty.value;

  const valueToX = (value: number) => {
    return `${(value / maxFreq) * 100}%`;
  };

  console.warn(maxFreq, minFreq);
  return (
    <div className="filter-display" style={{ width: "80%", height: "40px", background: "rgb(26, 45, 97)" }}>
      <div style={{ position: "relative", width: 2, height: "100%", background: "white", left: valueToX(freqValue) }}></div>
    </div>
  );
}
