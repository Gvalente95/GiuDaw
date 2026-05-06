import { createPortal } from "react-dom";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { usePianoRollContext, useSettingsContext } from "contexts/_index";
import { keyboardToNotes, resolveAbsoluteNote } from "hooks/useAudioKeybord";
import { DropDownMenuButton, ToggleButton } from "shared/ui";
import { useDragObject } from "hooks/useDragObject";
import { isPanelVisible } from "utils";
import { useAudioKeyboard } from "hooks/useAudioKeybord";
import { clamp } from "utils";
import { ctxOption, ctxOptionsParent, setContextMenu } from "shared/ui/Containers/ContextMenu";

import textIcon from "assets/img/icons/Text-Style.svg";
import onIcon from "assets/img/icons/toggle/on.svg";

import "./style.css";

type KeyboardVisualKey = {
    keyboardKey: string;
    note: string;
    whiteIndex: number;
    isBlack: boolean;
};

const visualKeyOrder = [
    "a",
    "w",
    "s",
    "e",
    "d",
    "f",
    "t",
    "g",
    "z",
    "h",
    "u",
    "j",
    "k",
    "o",
    "l",
    "p",
    "é",
];
const doubleVisualKeyOrder = [
    "A",
    "W",
    "S",
    "E",
    "D",
    "F",
    "T",
    "G",
    "Z",
    "H",
    "U",
    "J",
    "K",
    "O",
    "L",
    "P",
    "ö",
    ...visualKeyOrder,
];

const startPosition: [number, number] = [0, 0];

export function AudioKeyboard() {
    const {
        prKeyboardCollapsed,
        setPrKeyboardCollapsed,
        prKeyboardActive,
        setPrKeyboardActive,
        setPrKeyboardOctave,
        prKeyboardOctave,
        prKeyboardNotes,
        setSelectedNotes,
    } = usePianoRollContext();
    const { onMouseNoteDown, onMouseNoteUp, releaseAllMouseNotes } = useAudioKeyboard();
    const { BottomPanelRef, BottomPanelCurrent, setContextMenuData } = useSettingsContext();
    const ref = useRef(null);

    const { handleMouseDown, position, hasDragged, isDragging, updatePosition } = useDragObject({
        objectRef: ref,
        startPosition,
    });

    const [showKeyLabels, setShowKeyLabels] = useState(false);
    const [isDualOctave, setIsDualOctave] = useState(false);
    const [isOctaveAnimating, setIsOctaveAnimating] = useState(0);
    const isActive = prKeyboardActive;

    const [x, y] = position;
    const isCollapsed = prKeyboardCollapsed;
    const wheelGestureLockedRef = useRef(false);
    const wheelUnlockTimeoutRef = useRef<number | null>(null);
    const prKeyboardOctaveRef = useRef(prKeyboardOctave);

    const visualKeys: KeyboardVisualKey[] = (() => {
        const keys: KeyboardVisualKey[] = [];
        let whiteIndex = 0;
        const keyboardKeys = isDualOctave ? doubleVisualKeyOrder : visualKeyOrder;
        for (const keyboardKey of keyboardKeys) {
            const mappedNote = keyboardToNotes[keyboardKey];
            if (!mappedNote) continue;
            const resolved = resolveAbsoluteNote(mappedNote, prKeyboardOctave);
            const isBlack = mappedNote.includes("#");
            keys.push({ keyboardKey, note: resolved, whiteIndex, isBlack });
            if (!isBlack) whiteIndex += 1;
        }
        return keys;
    })();

    const whiteKeys = visualKeys.filter((key) => !key.isBlack);
    const blackKeys = visualKeys.filter((key) => key.isBlack);
    const whiteKeyWidth = 50;
    const blackKeyWidth = 32;
    const pianoWidth = whiteKeys.length * whiteKeyWidth;
    const keyboardStyle = {
        "--ak-white-key-width": `${whiteKeyWidth}px`,
        "--ak-black-key-width": `${blackKeyWidth}px`,
        "--ak-piano-width": `${pianoWidth}px`,
    } as CSSProperties;

    useEffect(() => {
        const onWindowMouseUp = () => {
            releaseAllMouseNotes();
        };
        window.addEventListener("mouseup", onWindowMouseUp);
        return () => window.removeEventListener("mouseup", onWindowMouseUp);
    }, [releaseAllMouseNotes]);

    useEffect(() => {
        if (!prKeyboardCollapsed) setPrKeyboardActive(true);
    }, [setPrKeyboardActive, prKeyboardCollapsed]);

    useEffect(() => {
        if (!isActive) return;
        setIsOctaveAnimating(prKeyboardOctave > prKeyboardOctaveRef.current ? 1 : -1);
        prKeyboardOctaveRef.current = prKeyboardOctave;
        const timeoutId = window.setTimeout(() => setIsOctaveAnimating(0), 220);
        return () => window.clearTimeout(timeoutId);
    }, [isActive, prKeyboardOctave]);

    useEffect(() => {
        return () => {
            if (wheelUnlockTimeoutRef.current !== null) {
                window.clearTimeout(wheelUnlockTimeoutRef.current);
            }
        };
    }, []);

    function scheduleWheelUnlock() {
        if (wheelUnlockTimeoutRef.current !== null) {
            window.clearTimeout(wheelUnlockTimeoutRef.current);
        }
        wheelUnlockTimeoutRef.current = window.setTimeout(() => {
            wheelGestureLockedRef.current = false;
            wheelUnlockTimeoutRef.current = null;
        }, 140);
    }

    function getMouseKeyId(keyboardKey: string, note: string) {
        return `mouse:${keyboardKey}:${note}`;
    }

    const dragLeft = x ?? 0;
    const dragTop = y ?? 0;

    const mergedStyle: CSSProperties = isCollapsed
        ? {
              ...keyboardStyle,
              position: "fixed",
              width: 160,
              left: dragLeft,
              top: dragTop,
              minHeight: 20,
              height: 20,
          }
        : { ...keyboardStyle, position: "fixed", left: dragLeft, top: dragTop };

    if (BottomPanelCurrent !== "mixer" && isPanelVisible(BottomPanelRef)) {
        setSelectedNotes(prKeyboardNotes);
    }

    function getOctaveOptions() {
        var octavesAmount = 8;
        var opts = [];
        for (let i = 0; i < octavesAmount; i++) {
            opts.push(ctxOption(String(i), () => setPrKeyboardOctave(i)));
        }
        return opts;
    }

    function getAudioKeyboardCtxOpts() {
        const opts = [
            ctxOption(`Set ${isActive ? "Unactive" : "Active"}`, () =>
                setPrKeyboardActive(!isActive),
            ),
        ];
        if (isActive) {
            opts.push(
                ctxOption(`${showKeyLabels ? "Hide" : "Show"} labels`, () =>
                    setShowKeyLabels(!showKeyLabels),
                ),
                ctxOptionsParent(`set Octave ${prKeyboardOctave}`, getOctaveOptions()),
            );
        }
        return opts;
    }

    const ghost = (
        <div
            onWheelCapture={(e) => {
                e.preventDefault();
                e.stopPropagation();

                const delta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY;

                scheduleWheelUnlock();
                if (wheelGestureLockedRef.current) return;

                wheelGestureLockedRef.current = true;
                const dir = delta > 0 ? 1 : -1;
                setPrKeyboardOctave((prev) => clamp(prev + dir, 0, 8));
            }}
            onContextMenuCapture={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setContextMenu(e.nativeEvent, getAudioKeyboardCtxOpts(), setContextMenuData);
            }}
            ref={ref}
            style={mergedStyle}
            onMouseDown={(e) => {
                setContextMenuData(null);
                handleMouseDown(e.nativeEvent);
            }}
            className={`audio-keyboard${isActive ? "" : "--disabled"}${isDragging ? " audio-keyboard--grabbed" : ""}`}
        >
            <div
                className="audio-keyboard--header-collisions"
                style={{
                    width: isCollapsed ? "80%" : "70%",
                    height: isCollapsed ? "100%" : "30px",
                }}
                onClick={(e) => {
                    if (hasDragged) return;
                    setPrKeyboardCollapsed(!isCollapsed);
                    updatePosition(e.clientX - (isCollapsed ? 260 : 80), position[1] || 0);
                }}
            />
            <div className="audio-keyboard__header">
                <div className="audio-keyboard__title">
                    <span>Audio Keyboard</span>
                    <span style={{ top: isCollapsed ? 8 : 5, right: 10, position: "absolute" }}>
                        <ToggleButton
                            iconColor={isActive ? "rgba(210, 184, 83, 0.67)" : "white"}
                            style={{
                                backgroundColor: "rgba(34, 36, 37, 0.28)",
                                height: 20,
                                width: 20,
                            }}
                            state={prKeyboardActive}
                            icon={onIcon}
                            onClick={() => setPrKeyboardActive(!prKeyboardActive)}
                        />
                    </span>

                    {!isCollapsed && (
                        <span>
                            <span style={{ right: 40, top: 5, position: "absolute" }}>
                                <ToggleButton
                                    iconColor="white"
                                    icon={textIcon}
                                    state={showKeyLabels}
                                    style={{
                                        backgroundColor: "rgba(34, 36, 37, 0.28)",
                                        height: 20,
                                        width: 20,
                                    }}
                                    onClick={() => setShowKeyLabels(!showKeyLabels)}
                                />
                            </span>
                            <span style={{ right: 70, top: 5, position: "absolute" }}>
                                <ToggleButton
                                    iconColor="white"
                                    state={isDualOctave}
                                    label={`${isDualOctave ? "2" : "1"}`}
                                    style={{
                                        backgroundColor: "rgba(34, 36, 37, 0.28)",
                                        height: 20,
                                        width: 20,
                                    }}
                                    onClick={(e: MouseEvent) => setIsDualOctave(!isDualOctave)}
                                />
                            </span>
                            <span style={{ right: 100, top: 5, position: "absolute" }}>
                                <DropDownMenuButton
                                    isActive={isActive}
                                    fillColor={"rgba(34, 36, 37, 0.28)"}
                                    style={{ height: 20, width: 70 }}
                                    options={getOctaveOptions()}
                                    label={"Oct. " + String(prKeyboardOctave)}
                                />
                            </span>
                        </span>
                    )}
                </div>
            </div>
            {!isCollapsed && (
                <div
                    className={`audio-keyboard__piano${isOctaveAnimating ? ` audio-keyboard__piano--octave-shift${isOctaveAnimating < 0 ? "-left" : "-right"}` : ""}`}
                >
                    <div className="audio-keyboard__white-keys">
                        {whiteKeys.map((key) => {
                            const isPressed = prKeyboardNotes.includes(key.note);
                            return (
                                <div
                                    key={key.keyboardKey}
                                    className={`audio-keyboard__key audio-keyboard__key--white${isPressed ? " audio-keyboard__key--active" : ""}${!isActive ? " --disabled" : ""}`}
                                    onMouseDown={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        setContextMenuData(null);
                                        if (!isActive) handleMouseDown(e.nativeEvent);
                                        if (isActive && !isDragging)
                                            onMouseNoteDown(
                                                key.note,
                                                getMouseKeyId(key.keyboardKey, key.note),
                                            );
                                    }}
                                    onMouseUp={(e) => {
                                        if (!isActive) return;
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onMouseNoteUp(getMouseKeyId(key.keyboardKey, key.note));
                                    }}
                                    onMouseLeave={(e) => {
                                        if (e.buttons !== 1 || !isActive) return;
                                        onMouseNoteUp(getMouseKeyId(key.keyboardKey, key.note));
                                    }}
                                    onMouseEnter={(e) => {
                                        if (e.buttons !== 1 || !isActive || isDragging) return;
                                        onMouseNoteDown(
                                            key.note,
                                            getMouseKeyId(key.keyboardKey, key.note),
                                        );
                                    }}
                                >
                                    <span className="audio-keyboard__kbd-label">
                                        {showKeyLabels && key.keyboardKey}
                                    </span>
                                    <span className="audio-keyboard__note-label">
                                        {(showKeyLabels || key.note[0] === "C") && key.note}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                    <div className="audio-keyboard__black-keys-layer">
                        {blackKeys.map((key) => {
                            const isPressed = prKeyboardNotes.includes(key.note);
                            return (
                                <div
                                    key={key.keyboardKey}
                                    className={`audio-keyboard__key audio-keyboard__key--black${isPressed ? " audio-keyboard__key--active" : ""}${!isActive ? " --disabled" : ""}`}
                                    style={{
                                        left: `${key.whiteIndex * whiteKeyWidth - blackKeyWidth / 2}px`,
                                    }}
                                    onMouseDown={(e) => {
                                        setContextMenuData(null);
                                        e.preventDefault();
                                        e.stopPropagation();
                                        if (!isActive) handleMouseDown(e.nativeEvent);
                                        if (isActive && !isDragging)
                                            onMouseNoteDown(
                                                key.note,
                                                getMouseKeyId(key.keyboardKey, key.note),
                                            );
                                    }}
                                    onMouseUp={(e) => {
                                        if (!isActive) return;
                                        e.preventDefault();
                                        e.stopPropagation();
                                        if (!isDragging)
                                            onMouseNoteUp(getMouseKeyId(key.keyboardKey, key.note));
                                    }}
                                    onMouseLeave={(e) => {
                                        if (e.buttons !== 1 || !isActive) return;
                                        if (!isDragging)
                                            onMouseNoteUp(getMouseKeyId(key.keyboardKey, key.note));
                                    }}
                                    onMouseEnter={(e) => {
                                        if (e.buttons !== 1 || !isActive) return;
                                        if (!isDragging)
                                            onMouseNoteDown(
                                                key.note,
                                                getMouseKeyId(key.keyboardKey, key.note),
                                            );
                                    }}
                                >
                                    <span className="audio-keyboard__kbd-label">
                                        {showKeyLabels && key.keyboardKey}
                                    </span>
                                    <span className="audio-keyboard__note-label">
                                        {showKeyLabels && key.note}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );

    return createPortal(ghost, document.body);
}
