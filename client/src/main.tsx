import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import i18n from "./i18n/config";

console.log('[main.tsx] i18n isInitialized:', i18n.isInitialized);
console.log('[main.tsx] Current language:', i18n.language);

if (i18n.isInitialized) {
  console.log('[main.tsx] i18n already initialized, rendering immediately');
  createRoot(document.getElementById("root")!).render(<App />);
} else {
  console.log('[main.tsx] Waiting for i18n initialization');
  i18n.on('initialized', () => {
    console.log('[main.tsx] i18n initialized, rendering now');
    createRoot(document.getElementById("root")!).render(<App />);
  });
}
