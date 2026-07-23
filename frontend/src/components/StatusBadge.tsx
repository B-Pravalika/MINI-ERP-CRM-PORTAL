import React from "react";

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  let badgeClass = "badge-info";

  switch (status.toUpperCase()) {
    case "ACTIVE":
    case "DELIVERED":
    case "STOCK_IN":
      badgeClass = "badge-success";
      break;
    case "LEAD":
    case "PROSPECT":
    case "DRAFT":
    case "ISSUED":
      badgeClass = "badge-warning";
      break;
    case "INACTIVE":
    case "CANCELLED":
    case "STOCK_OUT":
      badgeClass = "badge-danger";
      break;
    default:
      badgeClass = "badge-info";
  }

  return <span className={`badge ${badgeClass}`}>{status}</span>;
};
