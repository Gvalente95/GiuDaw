import { useEffect, useState, useRef } from "react";
import { useSettingsContext } from "contexts/_index";
import type { KeyBinding } from "services/input/type";
import { FocusOverlay, setAlerter } from "shared/ui";

function pascalToReadable(string: string) {
  if (!string) return "";
  if (string.endsWith("_Key")) string = string.slice(0, -4);
  const withSpaces = string.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z])([A-Z][a-z])/g, "$1 $2");
  return withSpaces.charAt(0).toUpperCase() + withSpaces.slice(1).toLowerCase();
}

interface KeyBindingsContainerProps {
  setShowKeyBindings: React.Dispatch<React.SetStateAction<boolean>>;
}
function KeyBindingsContainer({ setShowKeyBindings }: KeyBindingsContainerProps) {
  const { KeyBinding, setKeyBinding, setAlert } = useSettingsContext();
  const [editingIdx, setEditingIdx] = useState(-1);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const currentListener = useRef<any>(null);

  useEffect(() => {
    setAlerter("New KeyBinding set", setAlert, "Success");
  }, [KeyBinding]);
  var shownKeys = KeyBinding.filter((kObj: any) => !kObj.hidden);
  var types = ["Toggle", "Navigation", "Edit", "Delete", "Arrow", "Various"];
  shownKeys = shownKeys.sort((a, b) => {
    const aType = a.type || "Various";
    const bType = b.type || "Various";
    const aIdx = types.indexOf(aType);
    const bIdx = types.indexOf(bType);
    if (aIdx === bIdx) return 0;
    if (aIdx === -1) return 1;
    if (bIdx === -1) return -1;
    return aIdx - bIdx;
  });
  const headerStyle = {
    fontWeight: "bold",
    background: "#222",
    color: "#fff",
    padding: "8px 0",
    borderBottom: "2px solid #444",
    display: "flex",
    alignItems: "center",
  };
  const rowStyle = (i: number) => ({
    display: "flex",
    alignItems: "center",
    background: i % 2 === 0 ? "#f6f6fa" : "#e9e9f2",
    borderBottom: "1px solid #ddd",
    padding: "6px 0",
  });
  const cellStyle: (color: string) => React.CSSProperties = (color) => ({
    minWidth: 220,
    padding: "0 10px",
    color,
    fontFamily: "monospace",
    textAlign: "left",
  });
  const cellButtonStyle: (idx: number) => React.CSSProperties = (idx) => ({
    padding: "0 10px",
    fontFamily: "monospace",
    textAlign: "left",
    zIndex: 999,
  });
  const containerStyle = {
    border: "2px solid #888",
    borderRadius: 8,
    maxWidth: 600,
    margin: "24px auto",
    overflow: "hidden",
    boxShadow: "0 2px 12px #0001",
  };
  function keyWithModifiers(kObj: KeyBinding) {
    let keyStr = kObj.key === " " ? "Space" : kObj.key === "Tab" ? "Tab" : kObj.key;
    const mods = [];
    if (kObj.shift && keyStr !== "Shift") mods.push("Shift");
    if (kObj.control && keyStr !== "Control") mods.push("Ctrl");
    if (kObj.alt && keyStr !== "Alt") mods.push("Alt");
    if (kObj.meta && keyStr !== "Meta") mods.push("Cmd");
    return [keyStr, ...mods].join(" + ");
  }

  function handleKeyAssign(e: React.MouseEvent<HTMLButtonElement>, idx: number) {
    if (currentListener.current) {
      window.removeEventListener("keydown", currentListener.current, true);
    }

    e.stopPropagation();
    setEditingIdx(idx);
    setErrorMsg("");
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "r") return;
      e.preventDefault();
      e.stopPropagation();
      const newKey = e.key;
      const shift = e.shiftKey;
      const alt = e.altKey;
      const meta = e.metaKey;
      const collision = KeyBinding.some((k: KeyBinding, i: number) => k.key === newKey && !!k.shift === !!shift && !!k.alt === !!alt && !!k.meta === !!meta && !k.hidden);
      if (collision) {
        setErrorMsg(`'${newKey}${shift ? "+Shift" : ""}${alt ? "+Alt" : ""}${meta ? "+Meta" : ""}' already assigned!`);
        return;
      }
      setKeyBinding((prev: KeyBinding[]) => prev.map((k, i) => (i === idx ? { ...k, key: newKey, shift, alt, meta } : k)));
      setErrorMsg("");
    }
    currentListener.current = onKeyDown;
    window.addEventListener("keydown", onKeyDown, true);
  }

  function handleClose() {
    if (currentListener.current) {
      window.removeEventListener("keydown", currentListener.current, true);
      currentListener.current = null;
    }
    setShowKeyBindings(false);
  }

  let lastType: any = null;
  return (
    <>
      <FocusOverlay onClose={handleClose}>
        <div
          style={{
            position: "relative",
            zIndex: 1001,
            background: "none",
            boxShadow: "0 4px 32px #0003",
            borderRadius: 12,
            padding: 0,
            maxWidth: "95vw",
            minHeight: 0,
            maxHeight: "90vh",
            overflow: "auto",
          }}
          onClick={(e) => {
            setEditingIdx(-1);
            e.stopPropagation();
          }}
        >
          <button
            style={{
              position: "absolute",
              top: 32,
              right: 12,
              zIndex: 1002,
              background: "#fff",
              border: "1px solid #bbb",
              borderRadius: 6,
              padding: "2px 10px",
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 1px 4px #0002",
            }}
            onClick={handleClose}
            aria-label="Close Key Mappings"
          >
            ×
          </button>
          <div style={containerStyle}>
            <div style={headerStyle}>
              <span style={cellStyle("#fff")}>Action</span>
              <span style={cellStyle("#fff")}>Key</span>
            </div>
            {shownKeys.map((kObj: KeyBinding, idx: number) => {
              const origIdx = KeyBinding.findIndex((k: KeyBinding) => k === kObj);
              const type = kObj.type || "Various";
              const showHeader = type !== lastType;
              lastType = type;
              return (
                <>
                  {showHeader && (
                    <div
                      key={"header-" + type}
                      style={{
                        textAlign: "center",
                        background: "#c2c8e1",
                        color: "#444",
                        fontWeight: 400,
                        fontSize: 16,
                        padding: "8px 0px",
                        borderBottom: "1px solid #ccc",
                      }}
                    >
                      {type}
                    </div>
                  )}
                  <div key={kObj.key + kObj.fct + (kObj.panel || "") + origIdx} style={rowStyle(origIdx)}>
                    <span style={cellStyle("rgb(98, 98, 98)")}>{kObj.label || pascalToReadable(kObj.fct)}</span>
                    {kObj.isConfig ? (
                      <button
                        onClick={(e) => handleKeyAssign(e, origIdx)}
                        style={{
                          ...cellButtonStyle(origIdx),
                          backgroundColor: editingIdx === origIdx ? "#ffffff" : "#696969",
                          border: editingIdx === origIdx ? "1px solid rgb(255, 255, 255)" : "1px solid #bbb",
                          borderRadius: 6,
                          textAlign: "center",
                          color: editingIdx === origIdx ? "black" : "white",
                          fontWeight: 200,
                          cursor: "pointer",
                          height: 24,
                          outline: editingIdx === origIdx ? "2px solid rgb(0, 51, 204)" : "none",
                          minWidth: 80,
                        }}
                      >
                        {keyWithModifiers(kObj)}
                      </button>
                    ) : (
                      <span style={cellStyle("#333")}>{keyWithModifiers(kObj)}</span>
                    )}
                    {errorMsg && editingIdx === origIdx && <div style={{ color: "red", paddingLeft: 20, fontSize: 12 }}>{errorMsg}</div>}
                  </div>
                </>
              );
            })}
          </div>
        </div>
      </FocusOverlay>
    </>
  );
}

export default KeyBindingsContainer;
