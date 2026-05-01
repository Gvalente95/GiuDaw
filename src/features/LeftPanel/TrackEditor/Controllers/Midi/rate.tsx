import noteDoubleIcon from "assets/img/notes/double.svg";
import noteHalfIcon from "assets/img/notes/half.svg";
import noteSingleIcon from "assets/img/notes/note.svg";
import noteQuarterIcon from "assets/img/notes/quarter.svg";
import noteRondeIcon from "assets/img/notes/ronde.svg";
import noteTripleIcon from "assets/img/notes/triple.svg";
import noteWholeIcon from "assets/img/notes/white.svg";
import noteEighthIcon from "assets/img/notes/eigth.svg";
import { ReactElement } from "react";
import { RateOption } from "../type";

const getRateIconSrc = (rate: RateOption): string => {
  if (rate === "1n") return noteRondeIcon;
  if (rate === "2n") return noteWholeIcon;
  if (rate === "4n") return noteSingleIcon;
  if (rate === "8n") return noteHalfIcon;
  if (rate === "4t") return noteTripleIcon;
  if (rate === "16n") return noteQuarterIcon;
  if (rate === "32n") return noteEighthIcon;
  return noteDoubleIcon;
};

export function GetRateIconImage(rate: RateOption): ReactElement {
  const icon = getRateIconSrc(rate);
  return <img className="segmented-options-icon" src={icon} alt={rate} />;
}
