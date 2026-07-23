import React, { useEffect, useState } from "react";
import { getCustomers, createCustomer, deleteCustomer, Customer } from "../services/customer.service";
import { StatusBadge } from "../components/StatusBadge";
import { Modal } from "../components/Modal";
import { formatCurrency, formatDate } from "../utils/formatters";
import { Plus, Search, Trash2, AlertCircle } from "lucide-react";

export const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    code: "",
    company_name: "",
    contact_name: "",
    email: "",
    phone: "",
    billing_address: "",
    shipping_address: "",
    credit_limit: 10000,
    status: "ACTIVE",
  });

  const fetchCustomers = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const data = await getCustomers(search);
      setCustomers(data);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to load CRM customers");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => fetchCustomers(), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await createCustomer(formData as any);
      setIsModalOpen(false);
      fetchCustomers();
      setFormData({
        code: "",
        company_name: "",
        contact_name: "",
        email: "",
        phone: "",
        billing_address: "",
        shipping_address: "",
        credit_limit: 10000,
        status: "ACTIVE",
      });
    } catch (err: any) {
      setFormError(err.message || "Error creating customer");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this customer?")) {
      try {
        await deleteCustomer(id);
        fetchCustomers();
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h1 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Customer CRM</h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>Manage corporate client profiles, credit limits, and sales status</p>
        </div>
        <button onClick={() => { setIsModalOpen(true); setFormError(""); }} className="btn btn-primary">
          <Plus size={18} />
          <span>Add New Customer</span>
        </button>
      </div>

      {errorMessage && (
        <div style={{ background: "var(--danger-bg)", color: "var(--danger)", padding: "0.75rem 1rem", borderRadius: "var(--radius-sm)", marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <AlertCircle size={18} />
          <span>{errorMessage}</span>
        </div>
      )}

      <div style={{ marginBottom: "1.5rem", maxWidth: "400px", position: "relative" }}>
        <Search size={18} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "var(--text-muted)" }} />
        <input
          type="text"
          placeholder="Search by company, code, or email..."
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
              <th>Code</th>
              <th>Company Name</th>
              <th>Primary Contact</th>
              <th>Phone / Email</th>
              <th>Credit Limit</th>
              <th>Status</th>
              <th>Created Date</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", padding: "2.5rem", color: "var(--text-secondary)" }}>
                  Fetching live customer records from backend...
                </td>
              </tr>
            ) : customers.length > 0 ? (
              customers.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 700, color: "var(--primary-accent)" }}>{c.code}</td>
                  <td style={{ fontWeight: 600 }}>{c.company_name}</td>
                  <td>{c.contact_name || "N/A"}</td>
                  <td style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                    {c.phone} <br />
                    <span style={{ color: "var(--text-muted)" }}>{c.email}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{formatCurrency(c.credit_limit)}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>{formatDate(c.created_at)}</td>
                  <td style={{ textAlign: "right" }}>
                    <button onClick={() => handleDelete(c.id)} style={{ color: "var(--danger)" }}>
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} style={{ textAlign: "center", color: "var(--text-muted)", padding: "2rem" }}>No customer records found matching search.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add Customer Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Register Customer Entity">
        {formError && (
          <div style={{ background: "var(--danger-bg)", color: "var(--danger)", padding: "0.75rem", borderRadius: "var(--radius-sm)", marginBottom: "1rem", fontSize: "0.85rem" }}>
            {formError}
          </div>
        )}

        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Customer Code *</label>
            <input required type="text" placeholder="e.g. CUST-005" className="input-field" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Company Name *</label>
            <input required type="text" placeholder="Acme Inc." className="input-field" value={formData.company_name} onChange={(e) => setFormData({ ...formData, company_name: e.target.value })} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Contact Name</label>
              <input type="text" placeholder="John Doe" className="input-field" value={formData.contact_name} onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })} />
            </div>
            <div>
              <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Phone Number *</label>
              <input required type="text" placeholder="+1-555-0199" className="input-field" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            </div>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Email Address</label>
            <input type="email" placeholder="contact@company.com" className="input-field" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Billing Address *</label>
            <input required type="text" placeholder="100 Corporate St" className="input-field" value={formData.billing_address} onChange={(e) => setFormData({ ...formData, billing_address: e.target.value })} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 600, marginBottom: "0.3rem" }}>Shipping Address *</label>
            <input required type="text" placeholder="100 Corporate St, Warehouse B" className="input-field" value={formData.shipping_address} onChange={(e) => setFormData({ ...formData, shipping_address: e.target.value })} />
          </div>
          <button type="submit" disabled={submitting} className="btn btn-primary" style={{ marginTop: "1rem" }}>
            {submitting ? "Saving Customer..." : "Save Customer Profile"}
          </button>
        </form>
      </Modal>
    </div>
  );
};
