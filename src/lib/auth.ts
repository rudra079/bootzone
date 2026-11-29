import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { timingSafeEqual } from 'crypto';
export function configured() { return !!process.env.ADMIN_PASSWORD && !!process.env.ADMIN_JWT_SECRET && process.env.ADMIN_JWT_SECRET.length >= 32; }
export function equal(a:string,b:string) { const x=Buffer.from(a), y=Buffer.from(b); return x.length===y.length && timingSafeEqual(x,y); }
export async function login(password:string) { if (!configured() || !equal(password,process.env.ADMIN_PASSWORD!)) return false; const token=await new SignJWT({role:'admin'}).setProtectedHeader({alg:'HS256'}).setExpirationTime('8h').sign(new TextEncoder().encode(process.env.ADMIN_JWT_SECRET)); cookies().set('bootzone_admin',token,{httpOnly:true,secure:process.env.NODE_ENV==='production',sameSite:'strict',path:'/',maxAge:28800}); return true; }
export async function isAdmin() { if(!configured()) return false; try { const token=cookies().get('bootzone_admin')?.value; if(!token)return false; const {payload}=await jwtVerify(token,new TextEncoder().encode(process.env.ADMIN_JWT_SECRET),{algorithms:['HS256']}); return payload.role==='admin'; } catch { return false; } }
