import { db } from '@/lib/db';
import { isAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!await isAdmin()) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const products = db.prepare('SELECT id,name,sku,quantity,price,image,imageStatus,published,category,audience FROM products ORDER BY createdAt DESC').all();
  const orders = db.prepare('SELECT * FROM orders ORDER BY createdAt DESC').all();
  return Response.json({ products, orders });
}

export async function PATCH(req: Request) {
  if (!await isAdmin()) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const id = typeof body.id === 'string' ? body.id : '';
    const status = typeof body.status === 'string' ? body.status : '';
    if (!id || !['New','Processing','Shipped','Completed','Cancelled'].includes(status)) {
      return Response.json({ error: 'Invalid order update.' }, { status: 400 });
    }
    const result = db.prepare('UPDATE orders SET status=? WHERE id=?').run(status, id);
    if (!result.changes) return Response.json({ error: 'Order not found.' }, { status: 404 });
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
