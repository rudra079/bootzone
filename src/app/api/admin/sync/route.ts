import {isAdmin} from '@/lib/auth'; import {syncSwipe} from '@/lib/sync';
export async function POST(){if(!await isAdmin())return Response.json({error:'Unauthorized'},{status:401});try{return Response.json({count:await syncSwipe()});}catch(e){return Response.json({error:e instanceof Error?e.message:'Sync failed'},{status:500});}}
