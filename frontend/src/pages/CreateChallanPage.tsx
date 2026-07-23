import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCustomers, Customer } from "../services/customer.service";
import { getProducts, Product } from "../services/product.service";
import { createChallan } from "../services/challan.service";
import { formatCurrency } from "../utils/formatters";
import { Plus, Trash2, ArrowLeft, Send } from "lucide-react";

interface FormItem {
  product_id: string;
  quantity: number;
  unit_price: number;
  tax_rate: number;
}

export const CreateChallanPage: React.FC = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [items, setItems] = useState<FormItem[]>([]);

  useEffect(() => {
    const initData = async () => {
      try {
        const [custData, prodData] = await Promise.all([getCustomers(), getProducts()]);
        setCustomers(custData);
        setProducts(prodData);

        if (custData.length > 0) setSelectedCustomerId(custData[0].id);
        if (prodData.length > 0) {
          setItems([
            {
              product_id: prodData[0].id,
              quantity: 1,
              unit_price: prodData[0].selling_price,
              tax_rate: 18.0,
            },
          ]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    initData();
  }, []);

  const handleAddItem = () => {
    if (products.length === 0) return;
    setItems([
      ...items,
      {
        product_id: products[0].id,
        quantity: 1,
        unit_price: products[0].selling_price,
        tax_rate: 18.0,
      },
    ]);
  };

  const handleItemChange = (index: number, field: keyof FormItem, value: any) => {
    const updated = [...items];
    if (field === "product_id") {
      const prod = products.find((p) => p.id === value);
      updated[index].product_id = value;
      if (prod) {
        updated[index].unit_price = prod.selling_price;
      }
    } else {
      updated[index][field] = value;
    }
    setItems(updated);
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  };

  // Calculations
  const calculatedSubtotal = items.reduce((sum, item) => sum + item.quantity * item.unit_price, 0);
  const calculatedTax = items.reduce(
    (sum, item) => sum + (item.quantity * item.unit_price * (item.tax_rate || 0)) / 100,
    0
  );
  const grandTotal = Math.max(0, calculatedSubtotal + calculatedTax - (discountAmount || 0));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || items.length === 0) return;

    setSubmitting(true);
    try {
      await createChallan(selectedCustomerId, items, discountAmount, notes);
      navigate("/challans");
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div style={{ padding: "2rem", color: "var(--text-secondary)" }}>Loading Challan builder resources...</div>;
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
        <button onClick={() => navigate("/challans")} className="btn btn-secondary" style={{ padding: "0.5rem 0.75rem" }}>
          <ArrowLeft size={18} />
          <span>Back to Challans</span>
        </button>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Create Sales Delivery Challan</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            Draft a new delivery challan with live pricing, tax calculations, and item snapshots
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem" }}>
          {/* Main Items Form Card */}
          <div className="table-container" style={{ padding: "1.5rem" }}>
            <div style={{ marginBottom: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                Select Customer Entity *
              </label>
              <select
                className="input-field"
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} - {c.company_name} ({c.contact_name || "No Contact"})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700 }}>Line Items</h3>
              <button type="button" onClick={handleAddItem} className="btn btn-secondary" style={{ padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}>
                <Plus size={16} /> Add Item Line
              </button>
            </div>

            {/* Line Items Table */}
            <div style={{ overflowX: "auto" }}>
              <table className="data-table" style={{ border: "1px solid var(--border-color)", borderRadius: "var(--radius-sm)" }}>
                <thead>
                  <tr>
                    <th>Product SKU</th>
                    <th style={{ width: "110px" }}>Qty</th>
                    <th style={{ width: "130px" }}>Unit Price</th>
                    <th style={{ width: "110px" }}>Tax %</th>
                    <th style={{ width: "130px" }}>Total</th>
                    <th style={{ width: "40px" }}></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, idx) => {
                    const itemTotal = item.quantity * item.unit_price * (1 + (item.tax_rate || 0) / 100);
                    return (
                      <tr key={idx}>
                        <td>
                          <select
                            className="input-field"
                            value={item.product_id}
                            onChange={(e) => handleItemChange(idx, "product_id", e.target.value)}
                          >
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.sku} - {p.name} (Stock: {p.stock_quantity})
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <input
                            type="number"
                            min="1"
                            className="input-field"
                            value={item.quantity}
                            onChange={(e) => handleItemChange(idx, "quantity", parseInt(e.target.value, 10) || 1)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.01"
                            className="input-field"
                            value={item.unit_price}
                            onChange={(e) => handleItemChange(idx, "unit_price", parseFloat(e.target.value) || 0)}
                          />
                        </td>
                        <td>
                          <input
                            type="number"
                            step="0.1"
                            className="input-field"
                            value={item.tax_rate}
                            onChange={(e) => handleItemChange(idx, "tax_rate", parseFloat(e.target.value) || 0)}
                          />
                        </td>
                        <td style={{ fontWeight: 700, color: "var(--success)" }}>
                          {formatCurrency(itemTotal)}
                        </td>
                        <td>
                          {items.length > 1 && (
                            <button type="button" onClick={() => handleRemoveItem(idx)} style={{ color: "var(--danger)" }}>
                              <Trash2 size={16} />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div style={{ marginTop: "1.5rem" }}>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.35rem" }}>
                Delivery & Shipping Notes
              </label>
              <textarea
                className="input-field"
                rows={3}
                placeholder="Special delivery instructions or gate pass requirements"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {/* Pricing Summary Side Card */}
          <div className="table-container" style={{ padding: "1.5rem", height: "fit-content" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1.25rem" }}>Order Valuation</h3>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", fontSize: "0.9rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-secondary)" }}>
                <span>Items Subtotal:</span>
                <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{formatCurrency(calculatedSubtotal)}</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", color: "var(--text-secondary)" }}>
                <span>Estimated Tax (GST/VAT):</span>
                <span style={{ fontWeight: 600, color: "var(--text-primary)" }}>{formatCurrency(calculatedTax)}</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "0.5rem", borderTop: "1px solid var(--border-color)" }}>
                <span style={{ color: "var(--text-secondary)" }}>Order Discount ($):</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className="input-field"
                  style={{ width: "100px", textAlign: "right" }}
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(parseFloat(e.target.value) || 0)}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.2rem", fontWeight: 800, color: "var(--success)", paddingTop: "1rem", borderTop: "1px solid var(--border-color)" }}>
                <span>Grand Total:</span>
                <span>{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "1.75rem", padding: "0.85rem" }}
            >
              <Send size={18} />
              <span>{submitting ? "Processing..." : "Save Draft Challan"}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
