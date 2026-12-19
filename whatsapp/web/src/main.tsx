import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@faserf/tokens/tokens.css";
import "@faserf/tokens/themes.css";
import "./styles/whatsapp-theme.css";
import { App } from "./App";
import { LoginView } from "./views/LoginView";

const isLogin = /\/login\/?$/.test(window.location.pathname);

createRoot(document.getElementById("root")!).render(
  <StrictMode>{isLogin ? <LoginView /> : <App />}</StrictMode>,
);
