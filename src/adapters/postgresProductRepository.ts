import { Pool } from 'pg';
import { NewProduct, Product, ProductUpdate } from '../interfaces/product';
import { ProductRepository } from '../interfaces/productRepository';

const COLUMNS = 'id, name, description, price::float8 AS price, quantity';

export class PostgresProductRepository implements ProductRepository {
  constructor(private readonly pool: Pool) {}

  async init(): Promise<void> {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT NOT NULL DEFAULT '',
        price NUMERIC(12,2) NOT NULL DEFAULT 0,
        quantity INTEGER NOT NULL DEFAULT 0
      )`);
  }

  async save(p: NewProduct): Promise<Product> {
    const { rows } = await this.pool.query(
      `INSERT INTO products (name, description, price, quantity)
       VALUES ($1,$2,$3,$4) RETURNING ${COLUMNS}`,
      [p.name, p.description, p.price, p.quantity]
    );
    return rows[0];
  }

  async findAll(): Promise<Product[]> {
    const { rows } = await this.pool.query(`SELECT ${COLUMNS} FROM products ORDER BY id`);
    return rows;
  }

  async delete(id: number): Promise<boolean> {
    const r = await this.pool.query('DELETE FROM products WHERE id = $1', [id]);
    return (r.rowCount ?? 0) > 0;
  }

  async update(id: number, c: ProductUpdate): Promise<Product | null> {
    const { rows } = await this.pool.query(
      `UPDATE products SET
         name = COALESCE($2, name),
         description = COALESCE($3, description),
         price = COALESCE($4, price),
         quantity = COALESCE($5, quantity)
       WHERE id = $1 RETURNING ${COLUMNS}`,
      [id, c.name ?? null, c.description ?? null, c.price ?? null, c.quantity ?? null]
    );
    return rows[0] ?? null;
  }
}
