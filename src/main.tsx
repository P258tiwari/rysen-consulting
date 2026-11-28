import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { InitialDataContext, ServerRenderContext, type InitialData } from "./utils/renderContext";
import "./styles.css";

const container = document.getElementById("root")!;
// Content the server rendered this page with, so the first browser render matches it.
const initialData = JSON.parse(document.getElementById("rysen-data")?.textContent || "{}") as InitialData;
const app = (
  <React.StrictMode>
    <InitialDataContext.Provider value={initialData}>
      <ServerRenderContext.Provider value={null}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ServerRenderContext.Provider>
    </InitialDataContext.Provider>
  </React.StrictMode>
);

// Pages from the production server arrive pre-rendered; the Vite dev server and admin pages do not.
if (container.hasChildNodes()) ReactDOM.hydrateRoot(container, app);
else ReactDOM.createRoot(container).render(app);
