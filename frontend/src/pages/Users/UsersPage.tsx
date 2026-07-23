import React from "react";

export const UsersPage: React.FC = () => {
  return (
    <div>
      <h1 style={{ fontSize: "1.75rem", fontWeight: 800, marginBottom: "1rem" }}>User Management</h1>
      <p style={{ color: "var(--text-secondary)" }}>Manage system administrative accounts and role permissions (ADMIN, SALES, WAREHOUSE, ACCOUNTS).</p>
    </div>
  );
};

export default UsersPage;
