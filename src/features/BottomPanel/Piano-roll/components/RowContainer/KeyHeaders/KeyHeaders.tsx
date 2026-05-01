import { useMouseHandlers } from "hooks/useMouseHandler";
import { getNoteAtMouse } from "features/BottomPanel/Piano-roll/components/utils";

import { useGlobalContextMerged } from "contexts/_index";

import "./style.css";

function PrKeyHeaders() {
  const allContextMerged = useGlobalContextMerged();
  const { prKeyHeadersContainerRef, prPlayNotes, setPrPlayNotes, prRowContainer, octavesAmount, whiteKeyNames, rowRatios, prRowHeight, setSelectedNotes } = allContextMerged;
  const whiteKeyDivs = [];
  const blackKeyDivs = [];

  const { handleMouseDown } = useMouseHandlers({
    onDrag: (e) => {
      var keyName = getNoteAtMouse(e, allContextMerged);
      if (!keyName || prPlayNotes.includes(keyName)) return;
      if (prRowContainer.current) {
        const rect = prRowContainer.current.getBoundingClientRect();
        const distToLeft = e.clientX - rect.left;
        if (distToLeft > 42) {
          setSelectedNotes([]);
          return;
        }
        if (keyName.includes("#") && distToLeft > 20) {
          keyName = keyName.replace("#", "");
        }
      }
      setSelectedNotes([keyName]);
      setPrPlayNotes([keyName]);
    },
    onMouseUp: () => {
      setSelectedNotes([]);
      setPrPlayNotes([]);
    },
  });

  var kNames = [...whiteKeyNames].reverse();
  const octaveHeightRatio = rowRatios.reduce((sum, ratio) => sum + ratio, 0);
  const totalHeight = (prRowHeight / 2) * octaveHeightRatio * octavesAmount;

  const scrollBottomPad = prRowHeight / 2;
  const totalWhiteRows = octavesAmount * kNames.length;
  const whiteRowHeight = totalHeight / totalWhiteRows;
  for (let octave = octavesAmount - 1; octave >= 0; octave--) {
    for (let i = 0; i < kNames.length; i++) {
      const keyName = kNames[i];
      whiteKeyDivs.push(
        <div onMouseDown={(e) => handleMouseDown(e.nativeEvent)} className="pr-key-headers__key" key={`oct${octave}-key${i}`} style={{ height: whiteRowHeight, display: "flex", flexDirection: "row" }}>
          <div style={{ flex: "0 0 80px", display: "flex", alignItems: "flex-end", justifyContent: "flex-end", height: "100%" }}>{keyName === "C" && `${keyName} ${octave}`}</div>
        </div>,
      );
      if (keyName !== "E" && keyName !== "B") {
        var y = i * whiteRowHeight - whiteRowHeight / 2 + octave * whiteRowHeight * kNames.length;
        blackKeyDivs.push(
          <div
            onMouseDown={(e) => handleMouseDown(e.nativeEvent)}
            className="pr-key-headers__key pr-key-headers__key--black"
            key={`oct${octave}-key${i}`}
            style={{
              position: "absolute",
              left: 0,
              zIndex: 2,
              top: y + whiteRowHeight / 4,
              height: whiteRowHeight * 0.6,
            }}
          />,
        );
      }
    }
  }
  return (
    <div ref={prKeyHeadersContainerRef} style={{ backgroundColor: "green", marginTop: 40, width: 80, maxHeight: totalHeight, height: totalHeight }} className="pr-key-headers">
      <div style={{ paddingBottom: scrollBottomPad }} className="pr-key-headers__white-column">
        {whiteKeyDivs}
      </div>
      <div className="pr-key-headers__black-overlay">{blackKeyDivs}</div>
    </div>
  );
}

export default PrKeyHeaders;
