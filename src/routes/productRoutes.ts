import { Router } from 'express';
import { ProductController } from '../interfaces/productController';

const wrap = (fn: (req: any, res: any) => Promise<void>) => (req: any, res: any, next: any) =>
  fn(req, res).catch(next);

export function productRoutes(c: ProductController): Router {
  const r = Router();
  r.post('/', wrap(c.create.bind(c)));
  r.get('/', wrap(c.list.bind(c)));
  r.put('/:id', wrap(c.update.bind(c)));
  r.delete('/:id', wrap(c.remove.bind(c)));
  return r;
}
