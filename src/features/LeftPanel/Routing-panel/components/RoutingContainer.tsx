import { useDataContext } from "contexts/_index";
import { Bus, BusEndpoint, busKind } from "models/Bus/type";

const busKindToColor: Record<busKind, string> = {
  track: "rgba(55, 215, 162, .2)",
  "hardware-in": "rgba(151, 151, 151, .2)",
  "hardware-out": "rgba(79, 79, 79, .2)",
};

export function RoutingContainer() {
  const { buses, tracks, masterTrack, selectedTracksIndexes } = useDataContext();

  function formatBusEndPoint(endPoint: BusEndpoint) {
    let format = "";
    let color = "";
    const kind = endPoint.kind;
    if (kind === "track") {
      const track = endPoint.trackId === masterTrack.id ? masterTrack : tracks.find((t) => t.id === endPoint.trackId);
      if (track) {
        format = `${track.label}`;
        if (selectedTracksIndexes.includes(track.id) || (track.type === "master" && selectedTracksIndexes.includes(-1))) color = "white";
      }
    } else if (kind === "hardware-in" || kind === "hardware-out") {
      const channels = endPoint.pair;
      format = `${kind} ${channels.l},${channels.r}`;
    }
    return <span style={{ color, marginLeft: "4px" }}>{format}</span>;
  }

  function FormatBusData(bus: Bus) {
    const name = bus.name;
    const kind = bus.kind;
    const inputs = bus.inputs;
    const outputs = bus.outputs;

    return (
      <div key={`bus_${bus.id}_${bus.name}_routing-field`} style={{ "--field-color": busKindToColor[bus.kind] } as React.CSSProperties} className="routing-container--field">
        <div className="routing-container--field-column">{name}</div>
        <div className="routing-container--field-column">{kind}</div>
        <div className="routing-container--field-column">{inputs.length ? inputs.map((i, idx) => <div key={idx}>{formatBusEndPoint(i)}</div>) : null}</div>
        <div className="routing-container--field-column">{outputs.length ? outputs.map((o, idx) => <div key={idx}>{formatBusEndPoint(o)}</div>) : null}</div>
      </div>
    );
  }

  return (
    <div className="routing-container">
      <>
        <div className="routing-container--field--header">
          <div className="routing-container--field-column">Bus</div>
          <div className="routing-container--field-column">Type</div>
          <div className="routing-container--field-column">Input from</div>
          <div className="routing-container--field-column">Output to</div>
        </div>
        {buses.map((b) => FormatBusData(b))}
      </>
    </div>
  );
}
