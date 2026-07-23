import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getChallans, getChallanById, updateChallanStatus, Challan } from "../services/challan.service";
import { StatusBadge } from "../components/StatusBadge";
import { Modal } from "../components/Modal";
import { formatCurrency, formatDate } from "../utils/formatters";
import { Plus, CheckCircle, Eye, XCircle } from "lucide-react";

export const SalesChallansPage: React.FC = () => {
  const navigate = useNavigate();
  const [challans, setChallans] = useState<Challan[]>([]);
  const [selectedChallan, setSelectedChallan] = useState<Challan | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchChallans = async () => {
    try {
      const list = await getChallans();
      setChallans(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChallans();
  }, []);

  const handleViewDetails = async (id: string) => {
    try {
      const details = await getChallanById(id);
      setSelectedChallan(details);
      setIsDetailModalOpen(true);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleStatusConfirm = async (id: string) => {
    if (confirm("Confirm Challan? This will check stock availability and deduct inventory.")) {
      try {
        await updateChallanStatus(id, "CONFIRMED");
        fetchChallans();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  const handleStatusCancel = async (id: string) => {
    if (confirm("Cancel Challan? If previously confirmed, physical stock will be restored.")) {
      try {
        await updateChallanStatus(id, "CANCELLED");
        fetchChallans();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Sales Delivery Challans</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            View delivery notes, item snapshots, confirmation status, and stock dispatches
          </p>
        </div>
        <button onClick={() => navigate("/challans/new")} className="btn btn-primary">
          <Plus size={18} />
          <span>Create New Delivery Challan</span>
        </button>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Challan #</th>
              <th>Customer Entity</th>
              <th>Challan Date</th>
              <th>Grand Total</th>
              <th>Status</th>
              <th>Created Date</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", padding: "2rem" }}>Loading sales delivery challans...</td>
              </tr>
            ) : challans.length > 0 ? (
              challans.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700, color: "var(--primary-accent)" }}>{c.challan_number}</td>
                  <td style={{ fontWeight: 600 }}>{c.customer_name}</td>
                  <td>{formatDate(c.challan_date)}</td>
                  <td style={{ fontWeight: 700, color: "var(--success)" }}>{formatCurrency(c.grand_total)}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{formatDate(c.created_at)}</td>
                  <td style={{ textAlign: "right" }}>
                    <button onClick={() => handleViewDetails(c.id)} className="btn btn-secondary" style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem", marginRight: "0.5rem" }}>
                      <Eye size={14} /> View
                    </button>
                    {c.status === "DRAFT" && (
                      <button onClick={() => handleStatusConfirm(c.id)} className="btn btn-primary" style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem", marginRight: "0.5rem" }}>
                        <CheckCircle size={14} /> Confirm & Deduct Stock
                      </button>
                    )}
                    {c.status !== "CANCELLED" && (
                      <button onClick={() => handleStatusCancel(c.id)} style={{ color: "var(--danger)", padding: "0.35rem" }}>
                        <XCircle size={16} />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>No delivery challans recorded.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Challan Details Modal */}
      <Modal isOpen={isDetailModalOpen} onClose={() => setIsDetailModalOpen(false)} title={`Challan #${selectedChallan?.challan_number}`}>
        {selectedChallan && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem" }}>
              <div>
                <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Customer</div>
                <div style={{ fontWeight: 700, fontSize: "1rem" }}>{selectedChallan.customer_name}</div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Status</div>
                <StatusBadge status={selectedChallan.status} />
              </div>
            </div>

            <div style={{ marginBottom: "1rem" }}>
              <div style={{ fontSize: "0.85rem", fontWeight: 700, marginBottom: "0.5rem" }}>Item Line Snapshots</div>
              <table className="data-table" style={{ border: "1px solid var(--border-color)", fontSize: "0.85rem" }}>
                <thead>
                  <tr>
                    <th>SKU (Snapshot)</th>
                    <th>Product (Snapshot)</th>
                    <th>Qty</th>
                    <th>Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedChallan.items?.map((item: any) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.product_sku_snapshot}</td>
                      <td>{item.product_name_snapshot}</td>
                      <td>{item.quantity}</td>
                      <td>{formatCurrency(item.unit_price)}</td>
                      <td style={{ fontWeight: 600, color: "var(--success)" }}>{formatCurrency(item.total_price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "0.75rem", borderTop: "1px solid var(--border-color)", fontWeight: 700 }}>
              <span>Grand Total Amount:</span>
              <span style={{ fontSize: "1.2rem", color: "var(--success)" }}>{formatCurrency(selectedChallan.grand_total)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
