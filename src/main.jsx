// Entry point: puts our <App /> inside <div id="root"> in index.html
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Offline support: register the service worker (public/sw.js).
// Only in the built app. In development it would keep serving old files.
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    // BASE_URL is "/" locally and "/react-expense-tracker/" on GitHub Pages
    navigator.serviceWorker.register(import.meta.env.BASE_URL + "sw.js");
  });
}
