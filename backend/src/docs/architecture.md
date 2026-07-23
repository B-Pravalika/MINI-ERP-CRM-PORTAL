# Backend System Architecture

## Architectural Patterns
- **Layered Enterprise Architecture**:
  - `Routes` -> `Middleware` -> `Controllers` -> `Services` -> `Repositories` -> `Database Pool`
- **Concurrency & Transaction Safety**:
  - `SELECT FOR UPDATE` pessimistic row locking prevents race conditions on product inventory.
- **Immutable Item Snapshots**:
  - Line items preserve product name and SKU snapshots at creation time.
