const el = q => document.querySelector(q);
const money = n => '$ ' + n.toLocaleString('es-AR');
const rows = entries => entries.map(([label,value])=>'<div class="row"><span>'+label+'</span><b>'+value+'</b></div>').join('');
const button = (label, action, value='', cls='primary') => '<button class="'+cls+'" data-action="'+action+'" data-value="'+value+'">'+label+'</button>';
const go = (index,label) => button(label+' →','go',index);
const field = (title,value) => '<label>'+title+'<br><input id="amount" type="number" min="0" step="1" value="'+value+'"></label>';
const panel = (title,subtitle,entries) => '<h2>'+title+'</h2><p>'+subtitle+'</p>'+rows(entries);
const task = (label,title,hint,actions) => '<em>'+label+'</em><h2>'+title+'</h2><p>'+hint+'</p><div class="tools">'+actions+'</div>';
let log=[], tab=0;
function render(message='',error=false){
 const s=view(log);
 const {cards,left,right}=screenData(s,tab);
 el('nav').innerHTML=tabs.map((name,i)=>button(name,'go',i,tab===i?'active':'')).join('');
 el('.cards').innerHTML=cards.map(([name,value,why])=>'<div class="stat"><small>'+name+'</small><b>'+value+'</b><span>'+why+'</span></div>').join('');
 el('section').innerHTML=left;
 el('aside').innerHTML=right;
 el('#msg').textContent=message;
 el('#msg').className=error?'bad':'';
}
function historyRows(){
 return log.length?log.map(e=>[e.id+' · '+labels[e.type],units.includes(e.type)?e.amount+' u.':e.amount?money(e.amount):'Registrado']):[['Inicio','Sin movimientos']];
}
el('#reset').onclick=()=>{tab=0;log=[];render('Caso reiniciado.')};
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]'); if(!b)return;
 const type=b.dataset.action;
 if(type==='go'){tab=Number(b.dataset.value);render();return}
 const amount=b.dataset.value!==''?Number(b.dataset.value):el('#amount')?.valueAsNumber;
 try{
   const event=type==='retry'?log.find(x=>x.type===retryType):{id:'M'+String(log.length+1).padStart(2,'0'),type,amount};
   if(!event)throw Error('Todavía no hay una operación para reintentar.');
   const updated=apply(log,event);
   const same=updated===log;
   log=updated;
   render(same?'Referencia '+event.id+' ya registrada. No se duplicó ningún movimiento.':event.id+' · '+labels[type]+' registrada.');
 }catch(err){el('#msg').textContent=err.message;el('#msg').className='bad'}
});
const tabs=['Caja','Inventario','Devoluciones','Gastos','Arqueo','Libro diario'];
const labels={sell:'Venta',refund:'Devolución',receive:'Reposición',expense:'Salida por flete',close:'Caja cerrada · conteo'};
const units=['sell','refund','receive'], retryType='sell';
function screenData(s,t){
 const cards=[['Efectivo esperado',money(s.cash),s.closed?'Turno cerrado':'Apertura de $ 20.000'],['Ventas netas',money(s.revenue),'Descontadas las devoluciones'],['Inventario',s.stock+' u.',s.low?'Reponer · mínimo 3':'Por encima del mínimo'],['Salidas por flete',money(s.costs),'Pagadas en efectivo']];
 const closed=task('Cierre registrado','Turno finalizado','El cierre conserva el detalle de cada movimiento. Reiniciá el caso para ensayar otro turno.',go(5,'Ver libro diario'));
 let left,right;
 if(t===0){
 left=panel('Mostrador · Turno 01','Atendé una venta y seguí su impacto en toda la tienda.',[['Artículo 001','Queso por unidad'],['Precio unitario',money(3500)],['Unidades vendidas',s.units],['Ticket original',money(s.units*3500)]]);
 right=s.units?task('Ticket 001 · Cobrado','¿Y si la respuesta se pierde?','Reenviá la misma operación. El sistema reconoce la referencia y conserva una sola venta.',button('Reintentar cobro','retry',0,'')+go(1,'Ver stock')):task('01 / Caja','Cobrar una venta','Probá con 7 unidades. Vas a llegar justo al mínimo de stock. En este caso solo se cobra en efectivo.',field('Unidades',7)+button('Cobrar','sell'));
 }else if(t===1){
 left=panel('Movimientos de inventario','El saldo se reconstruye a partir de entradas y salidas.',[['Apertura','10 u.'],['Venta','− '+s.units],['Reposición y devoluciones','+ '+(s.received+s.returned)],['Disponible',s.stock+' u.']]);
 right=task('02 / Depósito',s.low?'Reponer mercadería':'Revisar existencias','El ingreso aumenta el stock. El pago al proveedor se gestiona por separado.',field('Unidades a recibir',5)+button('Recibir','receive')+go(2,'Ver devoluciones'));
 }else if(t===2){
 left=panel('Ticket 001 · Corrección','Conservamos el ticket y registramos cada devolución por separado.',[['Cobro inicial',money(s.units*3500)],['Ya reintegrado',money(s.returned*3500)],['Unidades que se pueden devolver',s.units-s.returned],['Venta neta',money(s.revenue)]]);
 right=task('03 / Administración','Reintegrar y reponer','La unidad vuelve al inventario y el efectivo sale de caja. Probá devolver más de lo vendido.',s.units?field('Unidades',1)+button('Devolver','refund')+go(3,'Ver gastos'):go(0,'Registrar venta'));
 }else if(t===3){
 left=panel('Flete de mercadería','La salida se registra en el turno y se distingue de una devolución.',[['Rubro','Transporte'],['Medio de pago','Efectivo'],['Total de fletes',money(s.costs)],['Disponible en caja',money(s.cash)]]);
 right=task('04 / Tesorería','Pagar desde caja','Este ejemplo representa un egreso manual de caja. Su importe no cambia las ventas.',field('Importe en pesos',2000)+button('Pagar flete','expense')+go(4,'Hacer arqueo'));
 }else if(t===4){
 left=panel('Arqueo de caja','Compará el efectivo contado con el saldo que explican los movimientos.',[['Apertura',money(20000)],['Cobros',money(s.units*3500)],['Reintegros y fletes','− '+money(s.returned*3500+s.costs)],['Esperado',money(s.cash)]]);
 right=task('05 / Control','Cerrar el turno','Probá un importe distinto. Esta demo permite cerrar solo si el conteo coincide.',field('Efectivo contado',s.cash)+button('Cerrar turno','close'));
 }else{
 left=panel('Libro diario · Turno 01','Cada fila conserva su referencia. Los reintentos no crean movimientos.',historyRows());
 right=task('06 / Auditoría',s.closed?'Turno conciliado':'Turno abierto','La caja incluye el fondo inicial. Las ventas netas excluyen devoluciones. El inventario cuenta unidades físicas.',go(s.closed?0:4,s.closed?'Ver ticket':'Ir al arqueo'));
 }
 return {cards,left,right:s.closed && t!==5?closed:right};
}
render();
