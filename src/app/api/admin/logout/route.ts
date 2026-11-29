import {cookies} from 'next/headers';
export async function POST() {cookies().delete('bootzone_admin'); return Response.json({ok:true});}
