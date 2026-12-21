import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

// Ejecutar el mismo script clásico que carga el navegador, sin DOM.
const source = readFileSync(new URL('./motor.js',import.meta.url),'utf8');
const {apply,view} = runInNewContext(source+'\n;({apply,view})');
const step = (log,type,amount=0,id=type) => apply(log,{type,amount,id});

test('Repetir la referencia es seguro solo con el mismo contenido',()=>{
  const log = step([], 'sell', 7);
  assert.equal(step(log,'sell',7),log);
  assert.throws(()=>step(log,'sell',7+1),/referencia/);
});
test('Importes inválidos y acciones desconocidas se rechazan',()=>{
  for(const n of [-1,NaN,0.1,1000001]) assert.throws(()=>step([],'sell',n),/importe/);
  assert.throws(()=>step([],'other'),/desconocida/);
});
const sale = step([],'sell',7);
const receipt = step(sale,'receive',5);
const refund = step(receipt,'refund',1);
const paid = step(refund,'expense',2000);
test('Reponer apaga la alerta sin cambiar el efectivo',()=>{
  assert.equal(view(sale).low,true);
  assert.equal(view(receipt).low,false);
  assert.equal(view(receipt).cash,44500);
});
test('Reintegro parcial conserva el ticket y limita el remanente',()=>{
  assert.equal(view(refund).stock,9);
  assert.equal(view(refund).units,7);
  assert.throws(()=>step(refund,'refund',7,'otra'),/devolución/);
});
test('El flete solo afecta a caja',()=>{
  assert.equal(view(paid).revenue,21000);
  assert.equal(view(paid).cash,39000);
  assert.throws(()=>step(paid,'expense',39001,'otro'),/salida/);
});
test('El cierre exige coincidencia y bloquea movimientos posteriores',()=>{
  assert.throws(()=>step(paid,'close',38000),/conteo/);
  const closed=step(paid,'close',39000);
  assert.equal(view(closed).closed,true);
  assert.throws(()=>step(closed,'receive',1,'nuevo'),/cerró/);
});
