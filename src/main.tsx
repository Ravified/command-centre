import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Command Centre could not find #root.");
}

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
