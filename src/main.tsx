import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";
import ReloadBroadcastPage from "./ReloadBroadcastPage";

const params = new URLSearchParams(window.location.search);
const isReloadPage = params.get("reload") === "all";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isReloadPage ? <ReloadBroadcastPage /> : <App />}
  </StrictMode>
);
