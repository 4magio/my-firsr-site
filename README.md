# Products service

Express + TypeScript REST API over PostgreSQL, with a simple HTML UI.

## Layers
- `src/interfaces/` – contracts: `Product`, `ProductRepository` (storage adaptor), `ProductController`
- `src/adapters/postgresProductRepository.ts` – Postgres implementation of the adaptor
- `src/controllers/productControllerImpl.ts` – validation + the 4 actions
- `src/routes/productRoutes.ts` – HTTP wiring; `src/server.ts` – composition root
- `public/index.html` – UI (view / add / edit / delete)

## Run
```bash
docker compose up -d        # PostgreSQL 16 on :5432
npm install
npm run build && npm start  # http://localhost:3000
```
Check stored data: `docker exec -it products-db psql -U postgres productsdb -c "select * from products"`

## API
| Action | Request |
|---|---|
| Save | `POST /api/products` `{name, description?, price?, quantity?}` |
| Load all | `GET /api/products` |
| Change | `PUT /api/products/:id` (any subset of fields) |
| Delete | `DELETE /api/products/:id` |

`DATABASE_URL` and `PORT` env vars override defaults.
