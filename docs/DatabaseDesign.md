# Database Design & Relational ERD

Master relational PostgreSQL schema definition covering core entities:
1. `users`: Credentials, roles (`ADMIN`, `SALES`, `WAREHOUSE`, `ACCOUNTS`).
2. `customers`: CRM profiles & credit limits.
3. `customer_notes`: Activity notes per customer.
4. `products`: Catalog SKUs & stock quantities.
5. `stock_movements`: Immutable audit ledger.
6. `challans`: Sales delivery headers.
7. `challan_items`: Line items with product snapshots.
