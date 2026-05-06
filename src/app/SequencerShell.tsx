import { useSettingsContext } from "contexts/_index";
import { useGlobalAppHooks } from "./hooks/useAppHooks";
import { useAudioKeyboard } from "hooks/useAudioKeybord";
import { usePianoRollContext } from "contexts/_index";

import { MainLayout } from "./MainLayout";

import "./style.css";

function SequencerShell() {
    const { ref } = useSettingsContext();
    const { prKeyboardActive } = usePianoRollContext();
    const { handleKeyDown, handleKeyUp, handleMouseDown } = useGlobalAppHooks();
    const { onKeyDown, onKeyUp } = useAudioKeyboard();

    var keydown = (e: KeyboardEvent) => {
        if (!prKeyboardActive || !onKeyDown(e)) handleKeyDown(e);
    };
    var keyUp = (e: KeyboardEvent) => {
        if (!prKeyboardActive || !onKeyUp(e)) handleKeyUp(e);
    };

    return (
        <div
            ref={ref}
            tabIndex={0}
            className="ws-main-layout"
            onMouseDownCapture={(e) => handleMouseDown(e.nativeEvent)}
            onKeyDownCapture={(e) => keydown(e.nativeEvent)}
            onKeyUpCapture={(e) => keyUp(e.nativeEvent)}
        >
            <MainLayout />
        </div>
    );
}

export default SequencerShell;
