import { useRef, useState } from "react";
import { useGlobalContext } from "contexts/Global_Context";

import { useGlobalContextMerged, usePlaybackContext } from "contexts/_index";
import DebugCenterLine from "./CenterLine";
import { ToggleButton } from "shared/ui/Buttons";

import { useDragObject } from "hooks/useDragObject";

import "./style.css";
import { getHoverTrackIndex } from "utils";
import { useMouse } from "hooks/useMouse";

const MAX_DEBUG_TREE_DEPTH = 8;

function isRuntimeLeafObject(value: any) {
  if (!value || typeof value !== "object") return false;
  if (value instanceof Element || value instanceof Node) return true;
  if (typeof Window !== "undefined" && value instanceof Window) return true;
  if (typeof Document !== "undefined" && value instanceof Document) return true;
  const ctorName = value.constructor?.name;
  if (!ctorName) return false;
  return ctorName !== "Object" && ctorName !== "Array";
}

export function Debugger() {
  const ctx = useGlobalContextMerged();
  const allContext = useGlobalContext();
  const { regionPlayersRef, trackPlayersRef } = usePlaybackContext();
  const debuggerRef = useRef<HTMLDivElement>(null);
  const { handleMouseDown, position } = useDragObject({ objectRef: debuggerRef });

  const [showLine, setShowLine] = useState(false);

  // Collapsible tree state
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({});
  const [search, setSearch] = useState("");
  const normalizedSearch = search.trim().toLowerCase();

  function toggleExpand(key: string) {
    setExpanded((prev) => {
      const cur = prev[key];
      if (normalizedSearch && cur === undefined) return { ...prev, [key]: false };
      return { ...prev, [key]: !cur };
    });
  }

  function isNodeExpanded(path: string) {
    const cur = expanded[path];
    if (normalizedSearch) return cur !== false;
    return !!cur;
  }

  const mouse = useMouse();

  function matchesSearch(text: string) {
    if (!normalizedSearch) return false;
    const normalizedText = text.toLowerCase();
    return normalizedText.startsWith(normalizedSearch) || normalizedText.includes(normalizedSearch);
  }

  function isMatch(key: string, value?: any) {
    if (!normalizedSearch) return false;
    if (matchesSearch(key)) return true;
    if (value === undefined || value === null) return false;
    return matchesSearch(String(value));
  }

  function hasSearchMatch(key: string, value: any, depth = 0, ancestors: Set<any> = new Set()): boolean {
    if (!normalizedSearch) return true;
    if (isMatch(key, value)) return true;
    if (value === null || typeof value !== "object") return false;
    if (depth > MAX_DEBUG_TREE_DEPTH) return false;
    if (isRuntimeLeafObject(value)) return false;
    if (ancestors.has(value)) return false;

    const nextAncestors = new Set(ancestors);
    nextAncestors.add(value);

    if (Array.isArray(value)) {
      return value.some((v, i) => hasSearchMatch(`${key}[${i}]`, v, depth + 1, nextAncestors));
    }

    return Object.entries(value)
      .filter(([, v]) => typeof v !== "function")
      .some(([k, v]) => hasSearchMatch(k, v, depth + 1, nextAncestors));
  }

  // Recursive tree renderer for context
  function renderContextTree(ctxName: string, ctxObj: any, path: string) {
    if (!ctxObj || typeof ctxObj !== "object") return null;
    // Separate primitives and objects/arrays
    const primitives: Array<[string, any]> = [];
    const trees: Array<[string, any]> = [];
    const refs: Array<[string, any]> = [];
    Object.entries(ctxObj).forEach(([key, value]) => {
      if (typeof value === "function") return;
      if (value && typeof value === "object" && "current" in value && value.current && (value.current instanceof Element || value.current instanceof Node)) {
        refs.push([key, value]);
      } else if (value !== null && typeof value === "object") {
        trees.push([key, value]);
      } else {
        primitives.push([key, value]);
      }
    });

    const hasContextMatch = isMatch(ctxName);
    const filteredPrimitives = normalizedSearch && !hasContextMatch ? primitives.filter(([key, value]) => isMatch(key, value)) : primitives;
    const filteredRefs = normalizedSearch && !hasContextMatch ? refs.filter(([key, value]) => isMatch(key, value?.current?.nodeName)) : refs;
    const filteredTrees = normalizedSearch && !hasContextMatch ? trees.filter(([key, value]) => hasSearchMatch(key, value, 1, new Set([ctxObj]))) : trees;
    const hasVisibleContent = hasContextMatch || filteredPrimitives.length > 0 || filteredRefs.length > 0 || filteredTrees.length > 0;
    if (normalizedSearch && !hasVisibleContent) return null;

    const isExpanded = isNodeExpanded(path);
    const ctxNameClass = isMatch(ctxName) ? " ui-debugger__match" : "";

    return (
      <div key={ctxName} style={{ marginBottom: 8 }}>
        <div className={"ui-debugger__key" + (!isExpanded ? "" : " ui-debugger__key--closed") + ctxNameClass} style={{ fontWeight: 600, cursor: "pointer" }} onClick={() => toggleExpand(path)}>
          {isExpanded ? "▼" : "▶"} {ctxName}
        </div>
        {isExpanded && (
          <div style={{ marginLeft: 16 }}>
            {/* Primitives first */}
            {filteredPrimitives.map(([key, value]) => (
              <div key={key} className={"ui-debugger__row" + (isMatch(key, value) ? " ui-debugger__row--match" : "")}>
                <span className={"ui-debugger__key" + (isMatch(key) ? " ui-debugger__match" : "")}>{key}:</span>
                <span className={"ui-debugger__value" + (isMatch(String(value)) ? " ui-debugger__match" : "")}>{String(value)}</span>
              </div>
            ))}
            {/* Refs */}
            {filteredRefs.map(([key, value]) => (
              <div key={key} className={"ui-debugger__row" + (isMatch(key, value?.current?.nodeName) ? " ui-debugger__row--match" : "")}>
                <span className={"ui-debugger__key" + (isMatch(key) ? " ui-debugger__match" : "")}>{key}:</span>
                <span className={"ui-debugger__value" + (isMatch(value?.current?.nodeName) ? " ui-debugger__match" : "")}>
                  [ref: {"current" in value && value.current && value.current.nodeName ? value.current.nodeName : "unknown"}]
                </span>
              </div>
            ))}
            {/* Trees (objects/arrays) */}
            {filteredTrees.map(([key, value]) => renderObjectTree(key, value, `${path}.${key}`, 1, new Set([ctxObj]), hasContextMatch))}
          </div>
        )}
      </div>
    );
  }

  // Recursive tree renderer for sub-objects
  function renderObjectTree(key: string, value: any, path: string, depth = 0, ancestors: Set<any> = new Set(), ancestorMatched = false) {
    const rowIsMatch = isMatch(key, value);
    const branchMatched = ancestorMatched || rowIsMatch;

    if (depth > MAX_DEBUG_TREE_DEPTH) {
      return (
        <div className="ui-debugger__row" style={{ marginLeft: 16 * (depth - 1) }}>
          <span className="ui-debugger__key">{key}:</span>
          <span className="ui-debugger__value">[max-depth]</span>
        </div>
      );
    }

    if (value === null || typeof value !== "object") {
      if (normalizedSearch && !branchMatched) return null;
      return (
        <div className={"ui-debugger__row" + (rowIsMatch ? " ui-debugger__row--match" : "")} style={{ marginLeft: 16 * (depth - 1) }}>
          <span className={"ui-debugger__key" + (isMatch(key) ? " ui-debugger__match" : "")}>{key}:</span>
          <span className={"ui-debugger__value" + (isMatch(String(value)) ? " ui-debugger__match" : "")}>{String(value)}</span>
        </div>
      );
    }

    if (isRuntimeLeafObject(value)) {
      const ctorName = value.constructor?.name || "object";
      if (normalizedSearch && !branchMatched) return null;
      return (
        <div className={"ui-debugger__row" + (rowIsMatch ? " ui-debugger__row--match" : "")} style={{ marginLeft: 16 * (depth - 1) }}>
          <span className={"ui-debugger__key" + (isMatch(key) ? " ui-debugger__match" : "")}>{key}:</span>
          <span className="ui-debugger__value">[{ctorName}]</span>
        </div>
      );
    }

    if (ancestors.has(value)) {
      return (
        <div className="ui-debugger__row" style={{ marginLeft: 16 * (depth - 1) }}>
          <span className="ui-debugger__key">{key}:</span>
          <span className="ui-debugger__value">[circular]</span>
        </div>
      );
    }

    const nextAncestors = new Set(ancestors);
    nextAncestors.add(value);

    // Handle arrays
    if (Array.isArray(value)) {
      const childIndexes = value
        .map((v, i) => ({ idx: i, value: v }))
        .filter(({ idx, value: childValue }) => !normalizedSearch || branchMatched || hasSearchMatch(`${key}[${idx}]`, childValue, depth + 1, nextAncestors));
      if (normalizedSearch && !branchMatched && childIndexes.length === 0) return null;
      const isExpanded = isNodeExpanded(path);
      return (
        <div key={`ui-debugger-array${key}${depth}`} className={"ui-debugger__row" + (rowIsMatch ? " ui-debugger__row--match" : "")} style={{ marginLeft: 16 * (depth - 1) }}>
          <span className={"ui-debugger__key" + (isMatch(key) ? " ui-debugger__match" : "")} style={{ cursor: "pointer" }} onClick={() => toggleExpand(path)}>
            {isExpanded ? "▼" : "▶"} {key} [Array, {value.length}]
          </span>
          {isExpanded && (
            <div style={{ display: "block" }}>
              {childIndexes.map(({ idx, value: childValue }) => renderObjectTree(`${key}[${idx}]`, childValue, `${path}[${idx}]`, depth + 1, nextAncestors, branchMatched))}
            </div>
          )}
        </div>
      );
    }
    // Handle objects
    const childEntries = Object.entries(value)
      .filter(([, v]) => typeof v !== "function")
      .filter(([k, v]) => !normalizedSearch || branchMatched || hasSearchMatch(k, v, depth + 1, nextAncestors));
    if (normalizedSearch && !branchMatched && childEntries.length === 0) return null;
    const isExpanded = isNodeExpanded(path);
    return (
      <div key={`ui-debugger-object${key}${depth}`} className={"ui-debugger__row" + (rowIsMatch ? " ui-debugger__row--match" : "")} style={{ marginLeft: 16 * (depth - 1) }}>
        <span className={"ui-debugger__key" + (isMatch(key) ? " ui-debugger__match" : "")} style={{ cursor: "pointer" }} onClick={() => toggleExpand(path)}>
          {isExpanded ? "▼" : "▶"} {key} {value.constructor && value.constructor.name !== "Object" ? `[${value.constructor.name}]` : ""}
        </span>
        {isExpanded && <div style={{ display: "block" }}>{childEntries.map(([k, v]) => renderObjectTree(k, v, `${path}.${k}`, depth + 1, nextAncestors, branchMatched))}</div>}
      </div>
    );
  }

  return (
    <div ref={debuggerRef} id="ui-debugger" className="ui-debugger" style={{ left: position[0] + "px", top: position[1] + "px", position: "fixed", userSelect: "none" }}>
      <div className="ui-debugger__title" style={{ cursor: "move" }} onMouseDown={(e) => handleMouseDown(e.nativeEvent)}>
        Debugger
        <ToggleButton
          state={showLine}
          label="Line"
          onClick={(e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setShowLine((prev) => !prev);
          }}
          style={{ position: "absolute", right: 5, top: 5 }}
        />
      </div>

      <input className="ui-debugger__search" type="text" value={search} placeholder="Search key/value (starts with or contains)" onChange={(e) => setSearch(e.target.value)} />
      <div className="ui-debugger__content">{Object.entries(allContext).map(([ctxName, ctxObj]) => renderContextTree(ctxName, ctxObj, ctxName))}</div>

      <div style={{ marginTop: 10 }}>{"REGION PLAYERS LENGTH: " + regionPlayersRef.current.size}</div>
      <div style={{ marginTop: 10 }}>{"TRACK PLAYERS LENGTH: " + trackPlayersRef.current.size}</div>

      {getHoverTrackIndex(mouse.y, ctx)}
      {showLine && (
        <>
          <DebugCenterLine isPianoRoll={false} />
          <DebugCenterLine isPianoRoll={true} />
        </>
      )}
    </div>
  );
}

export default Debugger;
