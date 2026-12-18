import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import { Pool } from 'pg';
import { PostgresProductRepository } from './adapters/postgresProductRepository';
import { ProductControllerImpl } from './controllers/productControllerImpl';
import { productRoutes } from './routes/productRoutes';

async function main() {
  const pool = new Pool({
    connectionString:
      process.env.DATABASE_URL || 'postgres://postgres:postgres@localhost:5432/productsdb',
  });
  const repo = new PostgresProductRepository(pool);
  await repo.init();

  const app = express();
  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use('/api/products', productRoutes(new ProductControllerImpl(repo)));
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  });

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => console.log(`Listening on http://localhost:${port}`));
}

main().catch((e) => { console.error(e); process.exit(1); });
