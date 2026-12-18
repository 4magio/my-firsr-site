import { Request, Response } from 'express';
import { ProductController } from '../interfaces/productController';
import { ProductRepository } from '../interfaces/productRepository';
import { NewProduct, ProductUpdate } from '../interfaces/product';

function parseId(req: Request): number | null {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

/** Returns validated fields, or an error message. */
function parseBody(body: any, partial: boolean): { value: ProductUpdate } | { error: string } {
  const v: ProductUpdate = {};
  if (body?.name !== undefined) {
    if (typeof body.name !== 'string' || !body.name.trim()) return { error: 'name must be a non-empty string' };
    v.name = body.name.trim();
  } else if (!partial) return { error: 'name is required' };
  if (body?.description !== undefined) {
    if (typeof body.description !== 'string') return { error: 'description must be a string' };
    v.description = body.description;
  } else if (!partial) v.description = '';
  if (body?.price !== undefined) {
    if (typeof body.price !== 'number' || !isFinite(body.price) || body.price < 0) return { error: 'price must be a number >= 0' };
    v.price = body.price;
  } else if (!partial) v.price = 0;
  if (body?.quantity !== undefined) {
    if (!Number.isInteger(body.quantity) || body.quantity < 0) return { error: 'quantity must be an integer >= 0' };
    v.quantity = body.quantity;
  } else if (!partial) v.quantity = 0;
  if (partial && Object.keys(v).length === 0) return { error: 'no fields to update' };
  return { value: v };
}

export class ProductControllerImpl implements ProductController {
  constructor(private readonly repo: ProductRepository) {}

  create = async (req: Request, res: Response): Promise<void> => {
    const p = parseBody(req.body, false);
    if ('error' in p) { res.status(400).json({ error: p.error }); return; }
    res.status(201).json(await this.repo.save(p.value as NewProduct));
  };

  list = async (_req: Request, res: Response): Promise<void> => {
    res.json(await this.repo.findAll());
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req);
    if (!id) { res.status(400).json({ error: 'invalid id' }); return; }
    const ok = await this.repo.delete(id);
    if (!ok) { res.status(404).json({ error: 'product not found' }); return; }
    res.status(204).end();
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const id = parseId(req);
    if (!id) { res.status(400).json({ error: 'invalid id' }); return; }
    const p = parseBody(req.body, true);
    if ('error' in p) { res.status(400).json({ error: p.error }); return; }
    const updated = await this.repo.update(id, p.value);
    if (!updated) { res.status(404).json({ error: 'product not found' }); return; }
    res.json(updated);
  };
}
