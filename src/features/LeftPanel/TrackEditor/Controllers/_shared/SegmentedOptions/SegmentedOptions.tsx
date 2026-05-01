import type { ReactElement, ReactNode } from "react";

import "./style.css"

export const SegmentedOptionRow = ({
  value,
  options,
  onChange,
  optionToLabel,
  renderOption,
}: {
  value: string;
  options: readonly string[];
  onChange: (nextValue: string) => void;
  optionToLabel?: (option: string) => string;
  renderOption?: (option: string) => ReactNode;
}): ReactElement => {
  return (
    <div className={`segmented-options`.trim()} role="group">
      {options.map((option) => {
        const isActive = value === option;
        const resolvedLabel = optionToLabel ? optionToLabel(option) : option;
        return (
          <button
            key={option}
            type="button"
            className={`segmented-options-button nodrag ${renderOption ? "segmented-options-button--icon" : ""} ${isActive ? "is-active" : ""}`}
            onMouseDown={() => onChange(option)}
            title={resolvedLabel}
            aria-label={resolvedLabel}
            aria-pressed={isActive}
          >
            {renderOption ? renderOption(option) : resolvedLabel}
          </button>
        );
      })}
    </div>
  );
};
