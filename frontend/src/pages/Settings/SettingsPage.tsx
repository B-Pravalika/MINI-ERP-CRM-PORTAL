import React from "react";

export const SettingsPage: React.FC = () => {
  return (
    <div>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "1rem" }}>System Settings</h1>
      <p style={{ color: "var(--text-secondary)" }}>Configure company profile, default tax rates (GST/VAT), sequence number formats, and integration keys.</p>
    </div>
  );
};

export default SettingsPage;
