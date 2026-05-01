import { InfoBox, DropDownMenuButton } from "shared/ui";
import { usePlaybackContext } from "contexts/_index";

function RecAheadBarsDropdown() {
  const { playAheadBars, setPlayAheadBars } = usePlaybackContext();

  const lookAheadOptions = [0, 1, 2, 3, 4];
  const items = lookAheadOptions.map((opt) => ({
    label: String(opt),
    onUse: () => setPlayAheadBars(opt),
    isSelected: opt === playAheadBars,
  }));
  return <InfoBox info="Rec Ahead in bars">{DropDownMenuButton({ style: { width: "40px" }, label: String(playAheadBars), options: items })}</InfoBox>;
}

export default RecAheadBarsDropdown;
