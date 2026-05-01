import ReactDOM from "react-dom/client";

import { AppProviders } from "app/AppProviders";

import SequencerShell from "app/SequencerShell/SequencerShell";

import "./style/colorSchemes.css";
import "./style/index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Failed to find the root element. Make sure there is a <div id='root'></div> in your index.html.");
}

const root = ReactDOM.createRoot(rootElement);

root.render(
  //   <React.StrictMode>
  <AppProviders>
    <SequencerShell />
  </AppProviders>,
  //   </React.StrictMode>,
);
