import "../Slider/Slider.css";

interface SimpleSliderProps {
  value: number;
  onChange: any;
  min: number;
  max: number;
  step: number;
  style: any;
}
function SimpleSlider({ value, onChange, min = 0, max = 100, step = 1, style = {}, ...props }: SimpleSliderProps) {
  return <input type="range" value={value} onChange={(e) => onChange(Number(e.target.value))} min={min} max={max} step={step} style={style} {...props} />;
}

export default SimpleSlider;
