import { useGlobalContextMerged } from "contexts/_index";
import { IconButton } from "shared/ui";
import { togglePlayback, toggleRecording } from "services/playback/togglePlayback";
import recOnIcon from "assets/img/icons/audioPlayer/REC_on.svg";
import metroOnIcon from "assets/img/icons/audioPlayer/metro-on.svg";
import metroOnIcon2 from "assets/img/icons/audioPlayer/metro-on_2.svg";
import efStartIcon from "assets/img/icons/audioPlayer/efstart.svg";
import playIcon from "assets/img/icons/audioPlayer/play.svg";
import pauseicon from "assets/img/icons/audioPlayer/pause.svg";
import replayIcon from "assets/img/icons/audioPlayer/replay.svg";

import TimeDisplayer from "./TimeDisplayer/TimeDisplayer";
import RecAheadBarsDropdown from "./RecAheadBarsDropdown";
import { usePlaybackContext } from "contexts/_index";

function TransportPlayer() {
    const allContext = useGlobalContextMerged();
    const { setPlayheadMs } = allContext;
    const { readFromCycleActive, setReadFromCycleActive } = usePlaybackContext();
    const { isRecording, setMetronomeActive, metronomeBeatRef, isPaused, metronomeActive } =
        usePlaybackContext();
    const playImg = isPaused ? playIcon : pauseicon;

    return (
        <>
            <div className="tb-transport-player__spacer-start" />
            {IconButton({
                style: { width: "40px" },
                iconUrl: playImg,
                info: `${(isPaused ? "Start" : "Pause") + " playback"}\n\nKey-bind: SpaceBar`,
                onClick: () => togglePlayback(allContext),
                iconColor: "rgb(0, 0, 0, .8)",
            })}
            {IconButton({
                style: { width: "40px" },
                iconUrl: efStartIcon,
                onClick: () => setPlayheadMs(0),
                info: "Reset Play Position\n\nKey-bind: Enter",
                iconColor: "rgb(0, 0, 0, .8)",
            })}
            {IconButton({
                style: { width: "40px" },
                iconUrl: recOnIcon,
                info: `${isRecording ? "Stop" : "Start"} Recording\n\nKey-bind: r\n`,
                onClick: () => toggleRecording(allContext),
                iconColor: isRecording ? "rgb(255, 0, 0)" : "rgba(0,0,0,.4)",
            })}
            <div className="tb-transport-player__time-slot">
                <TimeDisplayer />
            </div>

            {IconButton({
                style: { width: "40px" },
                iconUrl: replayIcon,
                iconColor: readFromCycleActive ? "rgb(255, 123, 0)" : "rgba(0, 0, 0, .4)",
                onClick: () => setReadFromCycleActive(!readFromCycleActive),
                info: `${readFromCycleActive ? "Disable" : "Enable"} Read From Last Pause\nResume from last pause position on Play (instead of current playhead).`,
            })}
            <RecAheadBarsDropdown />
            <div className="tb-transport-player__spacer" />
            {IconButton({
                style: { width: "40px" },
                iconUrl:
                    Math.round(metronomeBeatRef.current) % 2 === 0 ? metroOnIcon : metroOnIcon2,
                info: `${(metronomeActive ? "Disable" : "Enable") + " metronome"}\n\nKey-bind: n`,
                onClick: () => setMetronomeActive(!metronomeActive),
                iconColor: metronomeActive ? "rgb(146, 231, 41)" : "rgba(0, 0, 0, .4)",
            })}
            <div className="tb-transport-player__spacer" />
        </>
    );
}

export default TransportPlayer;
