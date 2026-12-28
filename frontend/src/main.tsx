import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import { blockOtherServers } from "./api/client";
import { App } from "./App";
import { applyTheme } from "./styles/theme";
import "./styles/theme.css";

blockOtherServers();
applyTheme();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
);
