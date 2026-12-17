import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import "./index.css";
import { LanguageProvider } from "./contexts/LanguageContext";
import App from "./App";

const Router = import.meta.env.MODE === "pages" ? HashRouter : BrowserRouter;
window.history.scrollRestoration = "manual";

createRoot(document.getElementById("root")!).render(
  <Router>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </Router>
);
