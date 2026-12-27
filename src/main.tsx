/// <reference types="vite/client" />
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { applyTheme, getTheme } from "./utils/theme";
import "./index.scss";

applyTheme(getTheme());

const enableMocking = async () => {
  if (import.meta.env.PROD) return;
  const { worker } = await import("./mocks/browser");
  await worker.start({ onUnhandledRequest: 'bypass'  });
};
enableMocking().then(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
});
