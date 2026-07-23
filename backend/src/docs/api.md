# Backend REST API Reference Documentation

## Authentication Endpoints (`/api/v1/auth`)
- `POST /register`: Registers a new system user.
- `POST /login`: Authenticates credentials and returns JWT Access & Refresh Tokens.
- `GET /me`: Returns currently authenticated user profile.

## Customer CRM Endpoints (`/api/v1/customers`)
- `GET /`: Lists CRM customers with search query & status filters.
- `GET /:id`: Retrieves detailed customer profile with aggregate order statistics.
- `POST /`: Creates a new customer entity.
- `PUT /:id`: Updates existing customer entity.
- `DELETE /:id`: Deletes customer record.

## Product Catalog Endpoints (`/api/v1/products`)
- `GET /`: Lists catalog products.
- `POST /`: Creates a new product SKU.

## Inventory Engine Endpoints (`/api/v1/inventory`)
- `POST /stock-in`: Records inventory receipt.
- `POST /stock-out`: Records inventory dispatch with negative stock validation.
- `GET /history`: Returns stock movement audit ledger.

## Sales Challan Endpoints (`/api/v1/challans`)
- `POST /`: Drafts delivery challan saving product snapshots.
- `POST /:id/confirm`: Confirms challan and deducts stock.
- `POST /:id/cancel`: Cancels challan and restores stock.
