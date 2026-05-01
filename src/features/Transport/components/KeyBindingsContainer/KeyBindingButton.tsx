import { useState } from "react";
import { ToggleButton } from "shared/ui";

import KeyBindingsContainer from "./KeyBindingsContainer";

function KeyBindingButton() {
  const [showKeyBindings, setShowKeyBindings] = useState(false);
  return (
    <div>
      <ToggleButton label="Key Bindings" onClick={() => setShowKeyBindings(!showKeyBindings)} state={showKeyBindings} />
      {showKeyBindings && <KeyBindingsContainer setShowKeyBindings={setShowKeyBindings} />}
    </div>
  );
}

export default KeyBindingButton;
