import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { i18nInit } from "@/i18n/config";

console.log('[main.tsx] Waiting for i18n initialization...');

i18nInit.then(() => {
  console.log('[main.tsx] i18n initialized successfully');
  createRoot(document.getElementById("root")!).render(<App />);
});
