import React from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Package,
  Boxes,
  FileSpreadsheet,
  LogOut,
  Boxes as LogoIcon,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export const Sidebar: React.FC = () => {
  const { logout } = useAuth();

  const navItems = [
    { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { label: "Customers CRM", path: "/customers", icon: Users },
    { label: "Products Catalog", path: "/products", icon: Package },
    { label: "Inventory Engine", path: "/inventory", icon: Boxes },
    { label: "Sales Challans", path: "/challans", icon: FileSpreadsheet },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <LogoIcon size={22} />
        </div>
        <span>Mini ERP + CRM</span>
      </div>

      <ul className="nav-list" style={{ flex: 1 }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>

      <button onClick={logout} className="nav-link" style={{ marginTop: "auto", color: "var(--danger)" }}>
        <LogOut size={18} />
        <span>Sign Out</span>
      </button>
    </aside>
  );
};
