import React from "react";
import { useAuth } from "../hooks/useAuth";
import { User } from "lucide-react";

export const Header: React.FC = () => {
  const { user } = useAuth();

  return (
    <header className="header">
      <div>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 600 }}>Enterprise Operations Portal</h2>
      </div>

      {user && (
        <div className="user-badge">
          <User size={16} color="var(--primary-accent)" />
          <span style={{ fontSize: "0.9rem", fontWeight: 600 }}>{user.full_name}</span>
          <span className="role-tag">{user.role}</span>
        </div>
      )}
    </header>
  );
};
