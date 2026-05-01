import React, { useState, useRef, useEffect, useImperativeHandle } from "react";
import { truncateLabel } from "utils";

import "./EditableText.css";

interface EditableTextProps {
  prefix?: string;
  text: string;
  suffix?: string;
  style?: any;
  className?: string;
  enforceEdit?: boolean | null;
  onRename: (newLabel: string) => void;
  onValidate?: (c: string) => boolean;
  displayMaxChar?: number;
}

export interface EditableTextHandle {
  startEditing: () => void;
}

export const EditableText = React.forwardRef<EditableTextHandle, EditableTextProps>(
  ({ prefix = "", text, suffix = "", style = {}, className = "ui-editable-text", enforceEdit = null, onRename, displayMaxChar = 16, onValidate }, ref) => {
    useImperativeHandle(
      ref,
      () => ({
        startEditing: () => {
          setIsEditing(true);
        },
      }),
      [],
    );
    const [draft, setDraft] = useState(text);
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const spanRef = useRef<HTMLSpanElement | null>(null);
    const [measuredWidth, setMeasuredWidth] = useState<number | undefined>(undefined);

    useEffect(() => {
      setDraft(text);
    }, [text]);

    useEffect(() => {
      if (enforceEdit !== null && enforceEdit !== undefined) {
        setIsEditing(enforceEdit);
      }
    }, [enforceEdit]);

    useEffect(() => {
      if (isEditing) {
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    }, [isEditing]);

    useEffect(() => {
      if (spanRef.current) {
        setMeasuredWidth(spanRef.current.offsetWidth);
      }
    }, [text, draft, isEditing]);

    const commit = () => {
      setIsEditing(false);
      const next = draft.trim();
      if (next.length > 0) onRename(next);
    };
    const cancel = () => {
      setIsEditing(false);
      setDraft(text);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      e.stopPropagation();
      const input = inputRef.current;
      if (!input) return;
      const selStart = input.selectionStart ?? draft.length;
      const selEnd = input.selectionEnd ?? draft.length;
      if (e.key === "Enter") {
        setIsEditing(false);
        commit();
      } else if (e.key === "Backspace") {
        if (selStart !== selEnd) {
          setDraft(draft.slice(0, selStart) + draft.slice(selEnd));
        } else if (selStart > 0) {
          setDraft(draft.slice(0, selStart - 1) + draft.slice(selEnd));
        }
        e.preventDefault();
      } else if (e.key === "Escape") {
        setIsEditing(false);
        cancel();
      } else if (e.key.length === 1 && selStart !== selEnd) {
        setDraft(draft.slice(0, selStart) + e.key + draft.slice(selEnd));
        e.preventDefault();
      }
    };

    const sharedStyle = {
      display: "flex",
      alignItems: "center",
      height: 28,
      width: measuredWidth ? measuredWidth + 2 : undefined,
      boxSizing: "content-box",
      cursor: isEditing ? "text" : "default",
      ...style,
    };

    const editSharedStyle = {
      ...sharedStyle,
      border: "none",
      background: "none",
      outline: "none",
    };

    if (isEditing) {
      return (
        <input
          ref={inputRef}
          className={className}
          style={editSharedStyle}
          value={draft}
          onChange={(e) => {
            const next = e.target.value;
            if (!onValidate || onValidate(next)) setDraft(next);
          }}
          onBlur={commit}
          onKeyDown={handleKeyDown}
        />
      );
    }
    var displayedChar = truncateLabel(prefix + text + suffix, false, displayMaxChar);
    return (
      <div className={className} style={sharedStyle} onDoubleClick={() => setIsEditing(true)} tabIndex={0}>
        <span ref={spanRef} style={{ visibility: "hidden", position: "absolute", whiteSpace: "pre", pointerEvents: "none" }}>
          {displayedChar}
        </span>
        {displayedChar}
      </div>
    );
  },
);

export default EditableText;
