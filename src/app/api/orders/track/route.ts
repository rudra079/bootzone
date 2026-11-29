
import {z} from 'zod';
const schema=z.object({id:z.string().uuid(),phone:z.string().regex(/^[0-9]{10}$/)});
export async function POST(req:Request){
 if(process.env.VERCEL)return Response.json({error:'Order lookup is unavailable in this demo.'},{status:503});
 const {db}=await import('@/lib/db');
 try {
  const {id,phone}=schema.parse(await req.json());
  const order=db.prepare('SELECT id,status,total,items,createdAt FROM orders WHERE id=? AND phone=?').get(id,phone);
  if(!order)return Response.json({error:'No order found for those details.'},{status:404});
  return Response.json({...order,items:JSON.parse(String(order.items))},{headers:{'Cache-Control':'no-store'}});
 } catch {return Response.json({error:'Enter a valid order reference and 10-digit phone number.'},{status:400});}
}
