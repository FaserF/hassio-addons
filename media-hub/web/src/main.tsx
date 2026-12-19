import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@faserf/tokens/tokens.css";
import "@faserf/tokens/themes.css";
import "./index.css";
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
