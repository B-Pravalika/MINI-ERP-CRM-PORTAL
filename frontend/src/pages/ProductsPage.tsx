import React, { useEffect, useState } from "react";
import { getProducts, createProduct, deleteProduct, Product } from "../services/product.service";
import { Modal } from "../components/Modal";
import { formatCurrency } from "../utils/formatters";
import { Plus, Search, AlertTriangle, Trash2 } from "lucide-react";

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    sku: "",
    name: "",
    category: "Electronics",
    uom: "PCS",
    cost_price: 50,
    selling_price: 100,
    stock_quantity: 20,
    min_stock_alert: 5,
  });

  const fetchProducts = async () => {
    try {
      const data = await getProducts(search);
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createProduct(formData as any);
      setIsModalOpen(false);
      fetchProducts();
      setFormData({
        sku: "",
        name: "",
        category: "Electronics",
        uom: "PCS",
        cost_price: 50,
        selling_price: 100,
        stock_quantity: 20,
        min_stock_alert: 5,
      });
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Soft delete this product SKU from active catalog?")) {
      try {
        await deleteProduct(id);
        fetchProducts();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Products Catalog</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>SKU master list, cost/selling pricing, and inventory alert levels</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Plus size={18} />
          <span>Add New Product SKU</span>
        </button>
      </div>

      <div style={{ marginBottom: "1.5rem", maxWidth: "400px", position: "relative" }}>
        <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
        <input
          type="text"
          placeholder="Search by product name, SKU, or category..."
          className="input-field"
          style={{ paddingLeft: "2.5rem" }}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product Name</th>
              <th>Category</th>
              <th>UOM</th>
              <th>Cost Price</th>
              <th>Selling Price</th>
              <th>Stock On-Hand</th>
              <th>Min Alert</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", padding: "2rem" }}>Loading product catalog...</td>
              </tr>
            ) : products.length > 0 ? (
              products.map((p) => {
                const isLowStock = p.stock_quantity <= p.min_stock_alert;
                return (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 700, color: "var(--primary-accent)" }}>{p.sku}</td>
                    <td style={{ fontWeight: 600 }}>{p.name}</td>
                    <td>{p.category}</td>
                    <td>{p.uom}</td>
                    <td style={{ color: "var(--text-muted)" }}>{formatCurrency(p.cost_price)}</td>
                    <td style={{ fontWeight: 600, color: "var(--success)" }}>{formatCurrency(p.selling_price)}</td>
                    <td>
                      <span style={{ fontWeight: 700, color: isLowStock ? "var(--warning)" : "var(--text-primary)" }}>
                        {p.stock_quantity}
                      </span>
                      {isLowStock && (
                        <AlertTriangle size={14} color="var(--warning)" style={{ marginLeft: "6px", verticalAlign: "middle" }} />
                      )}
                    </td>
                    <td style={{ color: "var(--text-muted)" }}>{p.min_stock_alert}</td>
                    <td style={{ textAlign: "right" }}>
                      <button onClick={() => handleDelete(p.id)} style={{ color: "var(--danger)" }}>
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={9} style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>No products found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Product Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Create Product SKU">
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Product SKU *</label>
            <input required type="text" placeholder="PROD-008" className="input-field" value={formData.sku} onChange={(e) => setFormData({ ...formData, sku: e.target.value })} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Product Name *</label>
            <input required type="text" placeholder="Wireless Bluetooth Headphones" className="input-field" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Category</label>
              <input type="text" placeholder="Electronics" className="input-field" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Unit of Measure (UOM)</label>
              <input type="text" placeholder="PCS" className="input-field" value={formData.uom} onChange={(e) => setFormData({ ...formData, uom: e.target.value })} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Cost Price ($) *</label>
              <input required type="number" step="0.01" className="input-field" value={formData.cost_price} onChange={(e) => setFormData({ ...formData, cost_price: parseFloat(e.target.value) })} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Selling Price ($) *</label>
              <input required type="number" step="0.01" className="input-field" value={formData.selling_price} onChange={(e) => setFormData({ ...formData, selling_price: parseFloat(e.target.value) })} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Initial Stock Qty</label>
              <input type="number" className="input-field" value={formData.stock_quantity} onChange={(e) => setFormData({ ...formData, stock_quantity: parseInt(e.target.value, 10) })} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Min Stock Alert</label>
              <input type="number" className="input-field" value={formData.min_stock_alert} onChange={(e) => setFormData({ ...formData, min_stock_alert: parseInt(e.target.value, 10) })} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ marginTop: "1rem" }}>Save Product SKU</button>
        </form>
      </Modal>
    </div>
  );
};
