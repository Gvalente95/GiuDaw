
// Key: event key,
// fct: function to call,
// panel: must be lastClickedPanel,
// Shift/Alt/Meta/Control: need to be pressed if included
// isConfig: can be re-configured by user
export interface KeyBinding {
  key: string;
  fct: string;
  hidden?: boolean;
  panel?: string;
  shift?: boolean;
  alt?: boolean;
  meta?: boolean;
  ignSecial?: boolean;
  control?: boolean;
  isConfig?: boolean;
  label?: string;
  type?: KeyBindingCategoryType;
}

export type KeyBindingCategoryType = "Toggle" | "Global" | "Layout" | "Global" | "Edit" | "Delete" | "Selection" | "Navigation" | "Project";
