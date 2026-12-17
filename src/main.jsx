import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import AppContext from "./context/AppContext.jsx";

// Loaded only when someone visits /admin, so visitors don't download it.
const AdminDashboard = lazy(() => import("./components/admin/AdminDashboard.jsx"));

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppContext>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<App />} />
          <Route
            path="/admin"
            element={
              <Suspense fallback={<div className="min-h-screen bg-ink" />}>
                <AdminDashboard />
              </Suspense>
            }
          />
          <Route path="*" element={<App />} />
        </Routes>
      </BrowserRouter>
    </AppContext>
  </StrictMode>
);
