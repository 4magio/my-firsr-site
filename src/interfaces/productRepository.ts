import { NewProduct, Product, ProductUpdate } from './product';

/** Storage adaptor contract. Any backend (Postgres, in-memory, ...) implements this. */
export interface ProductRepository {
  save(product: NewProduct): Promise<Product>;
  findAll(): Promise<Product[]>;
  delete(id: number): Promise<boolean>;
  update(id: number, changes: ProductUpdate): Promise<Product | null>;
}
