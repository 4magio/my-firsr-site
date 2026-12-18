import { Request, Response } from 'express';

/** Controller contract used by the routes layer. */
export interface ProductController {
  create(req: Request, res: Response): Promise<void>;
  list(req: Request, res: Response): Promise<void>;
  remove(req: Request, res: Response): Promise<void>;
  update(req: Request, res: Response): Promise<void>;
}
