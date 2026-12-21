// Entorno de prueba en memoria. No abre archivos de clientes.
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const db = new DatabaseSync(':memory:');
db.exec(`
  CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT, active INTEGER, category TEXT,
    barcode TEXT, source_code TEXT, source_barcode TEXT, low_stock_threshold INTEGER,
    inactivity_days INTEGER, inactivity_since TEXT);
  CREATE TABLE stock_movements(id INTEGER PRIMARY KEY, product_id INTEGER, quantity INTEGER);
  CREATE TABLE sales(id INTEGER PRIMARY KEY, created_at TEXT);
  CREATE TABLE sale_lines(product_id INTEGER, sale_id INTEGER);
  INSERT INTO products VALUES (1,'Queso de ejemplo',1,'Demo',NULL,NULL,NULL,3,7,'2026-04-01');
  INSERT INTO stock_movements VALUES (1,1,10),(2,1,-7);
  INSERT INTO sales VALUES (1,'2026-04-10');
  INSERT INTO sale_lines VALUES (1,1);
`);
const list = db.prepare(readFileSync(new URL('./stock.sql', import.meta.url), 'utf8'));
function snapshot(day) {
  const row = list.get(day, '%', '%', '%', '%', '', '');
  return [row.stock, row.low_stock_alert, row.inactivity_alert];
}
const results = [];
function check(day, expected) {
  const actual = snapshot(day);
  assert.deepEqual(actual, expected);
  results.push(actual);
  console.log(day, 'Stock:', actual[0], 'Stock bajo:', Boolean(actual[1]), 'Sin rotación:', Boolean(actual[2]));
}
check('2026-04-16', [3, 1, 0]); // Al alcanzar el mínimo se avisa.
check('2026-04-17', [3, 1, 1]); // Se cumplen siete días desde la venta.
db.exec('INSERT INTO stock_movements VALUES (3,1,5)');
check('2026-04-18', [8, 0, 1]); // Reponer no equivale a vender.
db.exec('UPDATE products SET low_stock_threshold=NULL, inactivity_days=NULL');
check('2026-04-19', [8, 0, 0]); // Alertas deshabilitadas.
db.close();

// Vista guiada. Generar los cuatro estados con los cálculos probados.
import { writeFileSync } from "node:fs";
const steps = [
  ['Se alcanzó el mínimo','Ingresaron 10 unidades y se vendieron 7. Al quedar exactamente 3, se activa la alerta de reposición.','Avanzar un día'],
  ['Dos alertas activas','Pasaron siete días desde la última venta. El stock sigue bajo y el producto tampoco tiene rotación.','Reponer 5 unidades'],
  ['La reposición resolvió una alerta','Ahora hay 8 unidades. La última venta sigue siendo la del día 10, por eso continúa el aviso de falta de rotación.','Desactivar alertas'],
  ['Control por producto','Los dos umbrales quedaron deshabilitados. El inventario conserva sus 8 unidades y la última venta no cambia.','Reiniciar']
].map(([title,note,action],i)=>{
  const [units,low,idle]=results[i];
  const status=flag=>i===3?'Desactivada':flag?'Activa':'Inactiva';
  return {title,note,action,cards:[['Existencias',units+' unidades'],['Alerta de stock bajo',status(low)],['Alerta sin rotación',status(idle)]],
    rows:[['Fecha de consulta',(16+i)+' de abril'],['Última venta','10 de abril'],['Stock mínimo',i===3?'Desactivado':'3 unidades'],['Plazo sin ventas',i===3?'Desactivado':'7 días']]};
});
if (process.argv.includes('--build')) {
  const template=readFileSync(new URL('../plantilla.html',import.meta.url),'utf8');
  writeFileSync(new URL('../detalle.html',import.meta.url), template.replace('PAYLOAD',()=>JSON.stringify(steps)));
}
