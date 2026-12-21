// Simulador público en memoria. Pesos enteros y referencias únicas por operación.
function apply(log, event) {
  const {id, type, amount} = event;
  if (!id || !Number.isSafeInteger(amount) || amount < 0 || amount > 1000000)
    throw Error('Revisá el importe o la cantidad.');
  const prior = log.find(row=>row.id === id);
  if (prior) {
    if (prior.type !== type || prior.amount !== amount) throw Error('La referencia ya existe con otros datos.');
    return log;
  }
  const s = view(log);
  validate(s, type, amount);
  return [...log, {...event}];
}
function view(log) {
  const sum = type => log.filter(x=>x.type===type).reduce((a,x)=>a+x.amount,0);
  const units = sum('sell'), returned = sum('refund'), received = sum('receive');
  const stock = 10 + received - units + returned;
  const revenue = (units - returned)*3500;
  const costs = sum('expense');
  const cash = 20000 + revenue - costs;
  return {units,returned,received,stock,revenue,costs,cash,low:stock<=3,closed:log.some(x=>x.type==='close')};
}
function validate(s,type,n) {
  if (s.closed) throw Error('El turno ya cerró.');
  switch (type) {
    case 'sell': if (!n || n>10 || s.units) throw Error('La demo admite una venta de 1 a 10 unidades.'); break;
    case 'refund': if (!n || n>s.units-s.returned) throw Error('La devolución supera la venta disponible.'); break;
    case 'receive': if (!n || n>50) throw Error('Ingresá entre 1 y 50 unidades.'); break;
    case 'expense': if (!n || n>s.cash) throw Error('Verificá el importe de la salida.'); break;
    case 'close': if (n!==s.cash) throw Error('El conteo no coincide con el efectivo esperado. Revisá la diferencia.'); break;
    default: throw Error('Operación desconocida.');
  }
}

