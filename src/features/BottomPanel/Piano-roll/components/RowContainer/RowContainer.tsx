import { usePianoRollContext } from "features/BottomPanel/Piano-roll/context";
import PrKeyHeaders from "./KeyHeaders/KeyHeaders";
import PrKeyTimeline from "./KeyTimelines/KeyTimelines";

import "./style.css";

function PrRowContainer() {
  const { prRowContainer } = usePianoRollContext();

  return (
    <div ref={prRowContainer} className="pr-row-container">
      <PrKeyHeaders />
      <PrKeyTimeline />
    </div>
  );
}

export default PrRowContainer;
