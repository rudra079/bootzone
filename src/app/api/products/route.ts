import {demoProducts} from '@/lib/demo-products';
export const dynamic='force-dynamic';
export async function GET(){
  // SQLite on Vercel is ephemeral and read-only: expose a catalogue, never pretend
  // it can persist real inventory. Ordering is disabled separately on the server.
  if(process.env.VERCEL) return Response.json(demoProducts,{headers:{'X-Bootzone-Demo':'true','Cache-Control':'no-store'}});
  try {const {db}=await import('@/lib/db');return Response.json(db.prepare("SELECT * FROM products WHERE published=1 AND imageStatus='approved' ORDER BY createdAt DESC, rowid ASC").all(),{headers:{'Cache-Control':'no-store'}});}
  catch {return Response.json({error:'The catalog is temporarily unavailable.'},{status:503});}
}
