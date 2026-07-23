import React from "react";
import { Outlet } from "react-router-dom";

export const AuthLayout: React.FC = () => {
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      background: "radial-gradient(circle at center, rgba(99, 102, 241, 0.12), transparent 70%), var(--bg-main)",
      padding: "1.5rem"
    }}>
      <Outlet />
    </div>
  );
};
