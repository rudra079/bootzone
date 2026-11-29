import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
const location=process.env.BOOTZONE_DB_PATH || path.join(process.cwd(),'data','bootzone.sqlite');
fs.mkdirSync(path.dirname(location),{recursive:true});
const globalDb=globalThis as unknown as { bootzoneDb?: DatabaseSync };
export const db=globalDb.bootzoneDb || new DatabaseSync(location);
globalDb.bootzoneDb=db;
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, swipeId TEXT UNIQUE, sku TEXT UNIQUE, name TEXT NOT NULL, category TEXT NOT NULL, audience TEXT NOT NULL, price INTEGER NOT NULL, comparePrice INTEGER, quantity INTEGER NOT NULL, image TEXT, imageStatus TEXT NOT NULL, published INTEGER NOT NULL, createdAt TEXT NOT NULL, updatedAt TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, customer TEXT NOT NULL, phone TEXT NOT NULL, address TEXT NOT NULL, city TEXT NOT NULL, pincode TEXT NOT NULL, items TEXT NOT NULL, total INTEGER NOT NULL, status TEXT NOT NULL, createdAt TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS webhook_events (id TEXT PRIMARY KEY);`);
const demos=[['Urban Glide Sneakers','Men','Sneakers',1499,2499,'shoe-white.png'],['Velocity Knit Running Shoes','Men','Running',1799,2999,'shoe-black.png'],['Court Classic Sneakers','Unisex','Sneakers',1599,2599,'shoe-green.png'],['Cloud Walk Running Shoes','Women','Running',1699,2799,'shoe-pink.png'],['Street Motion Sneakers','Women','Sneakers',1399,2299,'shoe-white.png'],['Everyday Pace Trainers','Men','Running',1899,2999,'shoe-black.png'],['Retro Club Sneakers','Unisex','Sneakers',1499,2499,'shoe-green.png'],['Soft Step Trainers','Women','Running',1599,2699,'shoe-pink.png']] as const;
// Seed once only. Deleting every product must not silently recreate demo inventory.
db.exec('CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY)');
if(!db.prepare("SELECT key FROM meta WHERE key='seeded'").get()) { const insert=db.prepare('INSERT INTO products VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)'); const now=new Date().toISOString(); demos.forEach((p,i)=>insert.run(randomUUID(),null,`DEMO-${i+1}`,p[0],p[2],p[1],p[3],p[4],12,`/images/${p[5]}`,'approved',1,now,now)); db.prepare("INSERT INTO meta VALUES ('seeded')").run(); }
