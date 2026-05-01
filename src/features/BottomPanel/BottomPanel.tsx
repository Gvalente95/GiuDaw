import { useGlobalContextMerged } from "contexts/_index";
import Mixer from "./Mixer/components/Mixer";
import PianoRoll from "./Piano-roll";
import { SouthMenuBar } from "shared/ui/Containers/MenuBar/SouthMenuBar";
import { RegionEditor } from "./RegionEditor/RegionEditor";

export function BottomPanel() {
  const { BottomPanelCurrent } = useGlobalContextMerged();

  return <SouthMenuBar>{BottomPanelCurrent === "mixer" ? <Mixer /> : BottomPanelCurrent === "region-editor" ? <RegionEditor /> : <PianoRoll />}</SouthMenuBar>;
}
