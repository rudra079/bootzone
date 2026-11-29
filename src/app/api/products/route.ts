import {db} from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET(){return Response.json(db.prepare("SELECT * FROM products WHERE published=1 AND imageStatus='approved' ORDER BY createdAt DESC, rowid ASC").all());}
