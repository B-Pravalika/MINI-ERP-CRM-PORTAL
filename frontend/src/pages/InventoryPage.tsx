import React, { useEffect, useState } from "react";
import { getStockHistory, processStockIn, processStockOut, StockMovement } from "../services/inventory.service";
import { getProducts, Product } from "../services/product.service";
import { StatusBadge } from "../components/StatusBadge";
import { Modal } from "../components/Modal";
import { formatDateTime } from "../utils/formatters";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export const InventoryPage: React.FC = () => {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isStockInModalOpen, setIsStockInModalOpen] = useState(false);
  const [isStockOutModalOpen, setIsStockOutModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState(10);
  const [notes, setNotes] = useState("");

  const fetchData = async () => {
    try {
      const [historyData, productList] = await Promise.all([
        getStockHistory(),
        getProducts(),
      ]);
      setMovements(historyData);
      setProducts(productList);
      if (productList.length > 0) {
        setSelectedProductId(productList[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleStockIn = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await processStockIn(selectedProductId, quantity, notes);
      setIsStockInModalOpen(false);
      fetchData();
      setNotes("");
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleStockOut = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await processStockOut(selectedProductId, quantity, notes);
      setIsStockOutModalOpen(false);
      fetchData();
      setNotes("");
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Inventory Movement Engine</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>Process stock receipts, goods dispatch, and view audit movement ledgers</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button onClick={() => setIsStockInModalOpen(true)} className="btn btn-primary" style={{ background: "linear-gradient(135deg, #10b981 0%, #059669 100%)" }}>
            <ArrowDownRight size={18} />
            <span>Stock IN (Receive)</span>
          </button>
          <button onClick={() => setIsStockOutModalOpen(true)} className="btn btn-primary" style={{ background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)" }}>
            <ArrowUpRight size={18} />
            <span>Stock OUT (Dispatch)</span>
          </button>
        </div>
      </div>

      <div className="table-container">
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid var(--border-color)" }}>
          <h3 style={{ fontSize: "1.1rem", fontWeight: 700 }}>Stock Movement Audit Ledger</h3>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Reference #</th>
              <th>Product Name</th>
              <th>SKU</th>
              <th>Movement Type</th>
              <th>Prev Qty</th>
              <th>Change Qty</th>
              <th>New Qty</th>
              <th>Notes / Reason</th>
              <th>Date & Time</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", padding: "2rem" }}>Loading stock movements...</td>
              </tr>
            ) : movements.length > 0 ? (
              movements.map((m) => (
                <tr key={m.id}>
                  <td style={{ fontWeight: 700, color: "var(--primary-accent)" }}>{m.reference_number}</td>
                  <td style={{ fontWeight: 600 }}>{m.product_name}</td>
                  <td>{m.product_sku}</td>
                  <td><StatusBadge status={m.movement_type} /></td>
                  <td style={{ color: "var(--text-muted)" }}>{m.previous_quantity}</td>
                  <td style={{ fontWeight: 700, color: m.quantity > 0 ? "var(--success)" : "var(--danger)" }}>
                    {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                  </td>
                  <td style={{ fontWeight: 700 }}>{m.new_quantity}</td>
                  <td style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{m.notes || "N/A"}</td>
                  <td style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{formatDateTime(m.created_at)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>No stock movement logs found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Stock IN Modal */}
      <Modal isOpen={isStockInModalOpen} onClose={() => setIsStockInModalOpen(false)} title="Record Stock IN Receipt">
        <form onSubmit={handleStockIn} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Select Product SKU *</label>
            <select className="input-field" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.sku} - {p.name} (Current Stock: {p.stock_quantity})</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Quantity to Add *</label>
            <input required type="number" min="1" className="input-field" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value, 10))} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Notes / Receipt Details</label>
            <input type="text" placeholder="Vendor purchase receipt invoice #" className="input-field" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ background: "linear-gradient(135deg, #10b981 0%, #059669 100%)", marginTop: "1rem" }}>
            Confirm Stock IN
          </button>
        </form>
      </Modal>

      {/* Stock OUT Modal */}
      <Modal isOpen={isStockOutModalOpen} onClose={() => setIsStockOutModalOpen(false)} title="Record Stock OUT Dispatch">
        <form onSubmit={handleStockOut} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Select Product SKU *</label>
            <select className="input-field" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)}>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.sku} - {p.name} (Available: {p.stock_quantity})</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Quantity to Dispatch *</label>
            <input required type="number" min="1" className="input-field" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value, 10))} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Notes / Reason</label>
            <input type="text" placeholder="Dispatched for customer sales challan" className="input-field" value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)", marginTop: "1rem" }}>
            Confirm Stock OUT Dispatch
          </button>
        </form>
      </Modal>
    </div>
  );
};
