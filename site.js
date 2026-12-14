'use strict';
(() => {
const one=(q,root=document)=>root.querySelector(q);
const many=(q,root=document)=>Array.from(root.querySelectorAll(q));
const page=one('main'),topbar=one('#top'),nav=one('#nav'),menu=one('.menu'),dialog=one('#lightbox');
const motionPref=matchMedia('(prefers-reduced-motion: reduce)');
let reduced=false, gentle=motionPref.matches, route='',teardown=[],scene,serial=0,navtimer=0,paused=false;
document.body.classList.toggle('gentle',gentle);
const paths={
 film:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M7 4v16m10-16v16M2 9h5m10 0h5M2 15h5m10 0h5"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="3"/>',
 go:'<path d="M7 4l12 8-12 8Z" fill="currentColor"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 volume:'<path d="M3 9v6h4l6 5V4L7 9H3zm14-1a6 6 0 010 8m3-11a10 10 0 010 14"/>',
 muted:'<path d="M3 9v6h4l6 5V4L7 9H3zm14 1 5 5m0-5-5 5"/>',
 expand:'<path d="M15 3h6v6M3 9V3h6M3 15v6h6m6 0h6v-6"/>',
 tick:'<path d="m5 12 4 4L19 6"/>',
 invoice:'<path d="M5 3h14v18l-3-2-4 2-4-2-3 2zM9 8h6M9 12h4"/>',
 box:'<path d="m12 2 10 5-10 5-10-5zm0 10v10L2 17V7m20 0v10l-10 5M7 4.5l10 5"/>',
 ledger:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 3v18M12 8h5m-5 4h4"/>',
 wallet:'<path d="M21 9V7a1 1 0 00-1-1H5a2 2 0 010-4h12v4M3 4v15a2 2 0 002 2h15a1 1 0 001-1v-4"/><rect x="13" y="10" width="9" height="6" rx="2"/><path d="M16 13h.1"/>',
 people:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 5 0 0114 0v2M16 4a4 4 0 010 8m2 3q4 0 4 6"/>',
 bank:'<path d="m2 8 10-6 10 6zM1 21h22M3 18h18M6 11v7m6-7v7m6-7v7"/>',
 chart:'<path d="M3 21h18M5 17v-6m7 6V3m7 14V8"/>',
 cash:'<rect x="2" y="5" width="20" height="14" rx="3"/><circle cx="12" cy="12" r="3"/><path d="M6 12h.1m12 0h.1"/>',
 lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 0110 0v3m-5 5v2"/>',
 light:'<path d="M12 2C10 10 9 10 2 12c7 2 8 2 10 10 2-8 3-8 10-10C15 10 14 10 12 2Z"/>',
 find:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 pdf:'<path d="M6 3h8l5 5v13H6zm8 0v6h5M9 13h7m-7 4h5"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5zm0 5 10 5 10-5M2 17l10 5 10-5"/>'
};
const ic=n=>`<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||''}</svg>`;
const tag=t=>`<span class="tag"><i></i>${t}</span>`;
const action=(hash,title,secondary=false,symbol='')=>`<a class="button ${secondary?'ghost':'mainbtn'}" href="#${hash}">${symbol?ic(symbol):''}<span>${title}</span></a>`;
const list=rows=>`<ul class="checks">${rows.map(s=>`<li>${ic('tick')}<span>${s}</span></li>`).join('')}</ul>`;
const cash=n=>'L '+n.toLocaleString('en-US',{maximumFractionDigits:0});
function title(label,a,b,p=''){
 return `<div class="pagehead">${tag(label)}<h1>${a} <em>${b}</em></h1>${p?`<p>${p}</p>`:''}</div>`
}
const final=(a='Elige tu',b='plan.',link='planes',cta='Ver planes')=>`<section class="endcap reveal"><div class="shell"><h2>${a} <em>${b}</em></h2>${action(link,cta)}</div></section>`;
function shot(src,alt){
 return `<button class="shot" data-zoom aria-label="Ampliar captura de ${alt}"><img src="media/${src}.webp" alt="${alt}" decoding="async"><span>${ic('expand')}</span></button>`
}
function film(full=false){
 return `<section class="cinema ${full?'feature-film':'reveal'}"><div class="shell">
 <div class="film-heading"><div>${tag('Lumen en acción')}<${full?'h1':'h2'}>Una venta, <em>paso a paso.</em></${full?'h1':'h2'}></div>
 <button class="button glass" data-audio aria-pressed="false">${ic('muted')}Activar sonido</button></div>
 <div class="frame"><video playsinline preload="metadata" controls muted loop poster="media/portada.webp" aria-label="De la cotización al inventario en Lumen, con subtítulos integrados">
 <source src="media/recorrido.mp4" type="video/mp4">
 <track kind="captions" src="media/recorrido.vtt" srclang="es" label="Español">
 </video></div>
 <div class="film-foot"><span>Capturas de Lumen con datos de ejemplo</span><a href="media/recorrido.mp4" download="LUMEN-Prisma.mp4">Descargar video</a></div>
 </div></section>`
}
const sequence=[
 ['Cotización','Un precio acordado.','Selecciona dos audífonos de L 825 cada uno. La cotización conserva el precio y deja las 24 unidades disponibles.','cotizada','L 1,650','Cotización de venta'],
 ['Factura','Una sola captura.','Cuando el cliente acepta, convierte su cotización en factura. Lumen recupera los productos y precios para que puedas revisarlos antes de emitir.','facturada','L 1,650','Factura de contado'],
 ['Inventario','Dos unidades menos.','Al emitir la factura, Lumen registra la salida de los dos audífonos. El equipo ve las 22 unidades que quedan disponibles.','despues','22 uds.','Existencias actualizadas']
];
function home(){
 return `<section id="hero">
 <div class="paper"></div><div class="aura"></div>
 <div class="beam"><canvas aria-hidden="true"></canvas></div>
 <div class="shell intro">
 <div class="introtext">
 ${tag('Gestión empresarial')}
 <h1><span>Una venta.</span><em id="promise">Todo en orden.</em></h1>
 <p>Cotiza, factura y actualiza tu inventario. Con Lumen, cada venta se refleja en las cuentas de tu negocio.</p>
 <div class="buttons">${action('funciones','Explorar funciones')}${action('video','Ver cómo funciona',true,'film')}</div>
 </div></div>
 <div class="shell herofoot"><button data-follow class="descend"><i></i>Descubre Lumen</button>
 <div class="rays" aria-label="Frases de la presentación">${['Todo en orden','Stock al día','Cuentas claras'].map((p,i)=>`<button data-ray="${i}" aria-label="${p}"><i></i></button>`).join('')}</div>
 <button class="quiet" data-pause>${ic('pause')}<span>Pausar animación</span></button></div>
 </section>
 <section id="journey" class="slice shell reveal">
 <div class="journey-head">${tag('De la cotización al cierre')}<h2>Una operación. <em>Tres momentos.</em></h2></div>
 <div class="story">
 <div id="journey-steps">${sequence.map((s,i)=>`<button class="step" data-step="${i}" aria-pressed="${i==0}"><strong>${s[0]}</strong><span>${s[2]}</span><i></i></button>`).join('')}</div>
 <div class="story-media hover3d"><div id="movie-shot"></div><div class="float" id="movie-note"></div></div>
 </div><div class="below">${action('funciones','Conocer los módulos',true)}</div>
 </section>
 ${film()}
 <section class="split shell slice reveal"><div>${tag('Lumen para tu equipo')}<h2>Cada persona,<br><em>su espacio.</em></h2><p>Da a tu equipo de ventas acceso a precios, existencias y facturación. Reserva la administración y los respaldos para quienes los necesitan.</p>${action('soluciones','Ver soluciones')}</div>
 <div class="artwork hover3d">${crystal('layers')}<div class="roles"><span>${ic('people')}Ventas</span><span>${ic('lock')}Admin</span></div></div>
 </section>
 ${final('Un plan para','tu negocio.')}`;
}
const modules=[
 ['Ventas','invoice','Cotiza una vez.','Factura al aceptar.','Convierte una cotización en factura sin volver a capturar las líneas del pedido. Decide si la venta es de contado o a crédito.',['Cotizaciones de venta con precio guardado','Productos, servicios, descuentos e impuestos configurables','Facturación individual y por lotes'],1,'Facturación de ventas'],
 ['Inventario','box','Cada unidad','en su lugar.','Busca por código o nombre, revisa costos y precios y decide cuándo reponer. El kárdex conserva las entradas y salidas de cada producto.',['SKU, grupos y existencias mínimas','Descuento de stock al emitir la factura','Cotizaciones y órdenes de compra con Profesional'],2,'Productos y existencias'],
 ['Clientes','people','Las personas','detrás de cada venta.','Organiza contactos y vendedores para conocer el historial comercial y seguir el trabajo de tu equipo.',['Directorio de clientes y datos de contacto','Asignación de vendedores','Metas y seguimiento de comisiones'],6,'Clientes y vendedores'],
 ['Caja','cash','Abre la caja.','Cierra el día.','Consulta las ventas por caja, revisa qué importes recibiste y compara las formas de pago antes de cerrar.',['Registro de cajas de venta','Cierre diario por caja y forma de pago','Exportación de ventas en CSV'],7,'Cierre diario de ventas'],
 ['Cartera','wallet','Saldos','a la vista.','Ve cuánto queda por cobrar o pagar y cuándo vence cada compromiso. Registra abonos sin perder de vista el importe original.',['Cuentas por cobrar y por pagar','Fechas de vencimiento y pagos parciales','Estados de cuenta'],4,'Cuentas por cobrar',true],
 ['Contabilidad','ledger','De los asientos','al resultado.','Registra operaciones por partida doble y consulta cómo se distribuyen los ingresos y los gastos.',['Catálogo de cuentas y asientos reversibles','Libro diario, mayor y balances','Estado de resultados y auxiliar tributario'],3,'Estado de resultados',true],
 ['Bancos','bank','El saldo del banco,','cuenta por cuenta.','Registra los movimientos de cada cuenta corriente y contrástalos con el estado bancario al conciliar.',['Depósitos, cargos y abonos','Cheques de uso interno','Conciliación con saldo ajustado'],5,'Movimientos bancarios',true],
 ['Reportes','chart','Decide con','cifras a mano.','Desde el panel inicial, revisa el rendimiento por vendedor, las facturas emitidas y lo que todavía está por cobrar.',['Búsqueda de registros por factura o cliente','Resumen comercial por vendedor','Impresión y exportación en reportes compatibles'],0,'Inicio y rendimiento comercial']
];
const tabs=(rows,kind,label)=>`<div class="tabs" role="group" aria-label="${label}">${rows.map((s,i)=>`<button data-${kind}="${i}" aria-pressed="${i===0}">${kind==='module'?ic(s[1]):''}${s[0]}</button>`).join('')}</div>`;
function features(){
 return `<section class="deck shell">${title('El sistema','Dentro de','Lumen.')}${tabs(modules,'module','Módulos del sistema')}
 <div id="module-pane"></div></section>
 <section class="personal"><div class="shell split slice reveal"><div>${tag('Mi perfil')}<h2>A tu <em>manera.</em></h2>
 <p>Elige un tema, un color de acento y la pantalla que verás al iniciar sesión. Cada usuario puede tener sus propias preferencias.</p>
 <div class="preferences"><button data-theme class="button ghost" aria-pressed="false">${ic('sun')}Cambiar tema</button>
 ${['Azul','Violeta','Turquesa'].map((s,i)=>`<button data-color="${i}" aria-label="Acento ${s}" aria-pressed="${i===0}"></button>`).join('')}</div></div>
 <div class="profile-wrap"><div class="profile hover3d"><span>Mi perfil</span><div class="avatar">LM</div><h3>Mi espacio de trabajo</h3><p>Preferencias personales</p><div class="profile-row">Pantalla inicial <b>Ventas</b></div><div class="profile-row">Tema <b id="theme-name">Claro</b></div><div class="profile-row">Acento <b id="color-name">Azul</b></div></div></div>
 </div></section>${final()}`
}
function setModule(i){
 const [name,icon,a,b,copy,items,num,alt,pro]=modules[i];
 many('[data-module]').forEach((el,k)=>el.setAttribute('aria-pressed',i===k));
 one('#module-pane').innerHTML=`<div class="feature-panel shift"><div><span class="label">${pro?'Licencia Profesional':'Básico y Profesional'}</span>
 <h2>${a}<br><em>${b}</em></h2><p>${copy}</p>${list(items)}
 </div><div class="showcase hover3d">${shot('vista'+num,alt)}<div class="annotation">${ic('expand')}Ampliar captura · Datos de ejemplo</div></div></div>`
}
function videoPage(){
 return `${film(true)}<div class="shell slice learn reveal">${tag('En el video')}<h2>El recorrido <em>de una venta.</em></h2>
 <div class="lines">${sequence.map(c=>`<div><h3>${c[0]}</h3><p>${c[2]}</p></div>`).join('')}</div></div>${final('Explora el','sistema.','funciones','Ver funciones')}`
}
// Un mismo objeto de vidrio se despliega en capas, libros o barras de informe.
function crystal(figure='layers'){
 return `<div class="sculpture ${figure}" aria-hidden="true"><div class="sculpt-inner">${[0,1,2,3,4].map(i=>`<i style="--i:${i}"><b></b><b></b><b></b></i>`).join('')}</div></div>`
}
const sectors=[
 ['Comercios','Del mostrador','a la caja.','Antes de prometer una entrega, consulta existencias. Al vender, descuenta el producto y revisa el cierre de caja del día.',['Busca el SKU y su precio de venta.','Cotiza sin reservar las unidades.','Factura y revisa el cierre por forma de pago.'],'layers',0,'basico'],
 ['Distribuidores','Comprar, recibir','y distribuir.','Compara las cotizaciones de compra de tus proveedores, genera una orden y registra la mercancía recibida en el almacén.',['Revisa el stock mínimo por producto.','Emite la orden de compra y registra la recepción.','Consulta movimientos y cuentas por pagar.'],'books',1,'profesional'],
 ['Servicios','De la propuesta','al cobro.','Prepara una oferta por tus servicios, conserva el precio acordado y consulta los saldos pendientes si concedes crédito.',['Prepara una cotización de servicios.','Emite una factura de contado o crédito.','Registra los abonos hasta completar el saldo.'],'chart-art',4,'profesional'],
 ['Varias empresas','Tus empresas,','por separado.','Cada empresa cuenta con su propio código de acceso. El administrador crea usuarios y otorga a cada persona el perfil que corresponde.',['Registra la empresa con el código asignado.','Configura perfiles Admin y Ventas.','Cambia de empresa desde el menú de sesión.'],'layers',2,'basico']
];
function solutions(){
 return `<section class="deck shell">${title('Soluciones','Lumen para','tu negocio.')}${tabs(sectors,'sector','Tipo de negocio')}<div id="sector-pane"></div></section>
 <section class="team"><div class="shell split slice reveal"><div>${tag('Acceso por perfil')}<h2>Un equipo,<br><em>dos perfiles.</em></h2><h3>Admin</h3><p>Administra los usuarios, los datos de la empresa y los respaldos. Tiene acceso a todos los módulos de su plan.</p><h3>Ventas</h3><p>Consulta precios y existencias, crea cotizaciones de venta y emite facturas. Los cambios de usuarios quedan en manos de Admin.</p></div><div class="showcase hover3d">${shot('perfiles','Usuarios y permisos')}<div class="annotation">Cuentas de ejemplo</div></div></div></section>${final('Configura','tu espacio.','servicios','Ver servicios')}`
}
function setSector(i){
 const [name,a,b,copy,items,art,id,plan]=sectors[i];many('[data-sector]').forEach((el,k)=>el.setAttribute('aria-pressed',i===k));
 one('#sector-pane').innerHTML=`<div class="split sector-pane shift"><div><h2>${a}<br><em>${b}</em></h2><p>${copy}</p>${list(items)}<div class="buttons">${action('funciones/'+id,'Ver el módulo')}${action('planes','Comparar planes',true)}</div></div>
 <div class="artwork hover3d">${crystal(art)}<small>${name} · ${plan==='basico'?'Básico o Profesional':'Profesional'}</small></div></div>`
}


const reviews=[
 ['Comercio','Encargado de tienda','Tener las ventas y el inventario en una sola vista sería una gran ayuda para organizar el cierre de cada día.','layers','Caja',3],
 ['Administración','Empresa en crecimiento','Una plataforma que reúna ingresos, gastos y reportes facilitaría el seguimiento de nuestros resultados.','chart-art','Contabilidad',5],
 ['Distribución','Gerencia comercial','Me interesa poder consultar los productos disponibles y organizar los contactos de clientes y proveedores.','books','Inventario',1]
];
function reviewsPage(){
 return `<section class="deck shell reviews">
 ${title('Reseñas ilustrativas','Lumen en','el día a día.','Estos ejemplos representan situaciones de negocios ficticios. No son testimonios de clientes reales.')}
 <div id="quotes" aria-label="Reseñas ilustrativas"></div>
 ${tabs(reviews,'review','Experiencias por sector')}
 </section>${final('Encuentra tu','solución.','soluciones','Ver soluciones')}`
}
function setReview(n){
 const [industry,by,quote,art,name,k]=reviews[n];
 many('[data-review]').forEach((el,i)=>el.setAttribute('aria-pressed',i===n));
 one('#quotes').innerHTML=`<div class="split testimonial shift"><div class="artwork hover3d">${crystal(art)}</div><figure><span class="quote-mark">“</span>
 <blockquote>${quote}</blockquote><figcaption><strong>${by}</strong> · ${industry}</figcaption>${action('funciones/'+k,'Ver '+name,true)}</figure></div>`;
}
const licenses=[
 ['Básico',2500,'Organiza las ventas y las existencias de tu negocio.',['Cotizaciones, ventas y facturación','Inventario y kárdex','Clientes y vendedores','Cajas y cierre diario','Exportación de ventas y respaldos']],
 ['Profesional',4800,'Añade compras y gestión financiera a tu operación.',['Todo lo incluido en Básico','Órdenes y cotizaciones de compra','Cuentas por cobrar y por pagar','Contabilidad y estados financieros','Bancos y conciliaciones']]
];
const services=[
 ['Implementación',1800,'Prepara los datos de tu empresa y configura el entorno para comenzar a trabajar.','layers'],
 ['Capacitación de usuarios',1200,'Practica con tu equipo el recorrido de una venta, desde la cotización hasta el cierre.','people'],
 ['Configuración personalizada',2200,'Adapta los ajustes de la empresa y organiza las preferencias para tu forma de trabajar.','sun'],
 ['Soporte mensual',650,'Recibe orientación sobre el uso diario de Lumen y la configuración de tus módulos. Se contrata por separado.','light']
];
const planName=i=>i===1?'profesional':'basico';
const planRoute=i=>'pago?plan='+planName(i);
function plansPage(){
 return `<section class="deck shell plans">
 ${title('Licencias de Lumen','Elige tu','plan.','Una licencia de pago único. Importes en lempiras hondureños.')}
 <div class="plan-grid">${licenses.map(([n,amount,copy,items],i)=>`<article class="plan">
 <div class="plan-title"><h2>${n}</h2>${ic(i?'light':'layers')}</div><p>${copy}</p>
 <div class="price">${cash(amount)} <small>/ licencia</small></div>
 ${list(items)}${action(planRoute(i),'Elegir '+n,!i)}</article>`).join('')}</div>
 <p class="fine">Precios de referencia. En la pantalla de pago puedes guardar una cotización. Los cobros en línea aún no están habilitados.</p>
 </section>
 <section class="shell compare slice reveal">${tag('Comparativa')}<h2>Qué incluye <em>cada plan.</em></h2>
 <table><thead><tr><th>Función</th><th>Básico</th><th>Profesional</th></tr></thead><tbody>
 ${['Cotizaciones y facturas de venta','Inventario y movimientos de almacén','Clientes, vendedores y caja','Perfiles Admin y Ventas','Respaldos de datos','Gestión de compras','Cartera y vencimientos','Estados financieros','Conciliación bancaria'].map((s,i)=>`<tr><th scope="row">${s}</th><td>${i<5?'Sí':'No'}</td><td>Sí</td></tr>`).join('')}
 </tbody></table>
 </section>${final('Servicios para','tu equipo.','servicios','Ver servicios')}`
}
function servicesPage(){
 return `<section class="deck shell service-page">${title('Servicios profesionales','Acompañamiento','a tu medida.','Puedes añadir servicios puntuales a tu licencia antes de guardar la cotización.')}
 <div class="lines">${services.map(([n,price,copy,svg],k)=>`<div><h3>${ic(svg)}${n}</h3><p>${copy}</p><strong>${cash(price)}${k===3?' / mes':''}</strong></div>`).join('')}</div>
 <div class="buttons">${action('pago','Configurar licencia')}${action('planes','Comparar planes',true)}</div></section>`
}
let plan=0,extras=new Set();
function payment(){
 return `<section class="deck shell payment">
 <a href="#planes" class="backlink">Volver a los planes</a><h1>Detalle de <em>pago.</em></h1>
 <div class="checkout"><div class="choices">
 <fieldset><legend>Tu licencia</legend>
 ${licenses.map(([n,price,desc],i)=>`<label class="choice"><input type="radio" name="plan" value="${i}" ${plan===i?'checked':''}><span><b>Lumen ${n}</b><small>${desc}</small></span><strong>${cash(price)}</strong></label>`).join('')}</fieldset>
 <fieldset><legend>Servicios opcionales</legend>
 ${services.slice(0,3).map(([n,price],i)=>`<label class="choice"><input type="checkbox" name="servicio" value="${i}" ${extras.has(i)?'checked':''}><span>${n}</span><strong>${cash(price)}</strong></label>`).join('')}</fieldset>
 </div>
 <aside class="invoice"><div class="invoice-head"><img src="media/lumen-light.png" width="96" alt="Lumen"><span>HNL</span></div>
 <h2>Resumen</h2><div id="order" aria-live="polite"></div>
 <div class="billing"><span>${ic('lock')}Pago en línea</span><p>Los cobros aún no están habilitados. Guarda el detalle de tu selección sin realizar ningún cargo.</p></div>
 <button class="button mainbtn" data-save>${ic('pdf')}Descargar cotización</button>
 <p role="status" id="result"></p>
 </aside></div>
 </section>`
}
function bill(){
 const rows=[['Licencia Lumen '+licenses[plan][0],licenses[plan][1]],...services.filter((s,i)=>extras.has(i)).map(([n,v])=>[n,v])];
 const total=rows.reduce((sum,a)=>sum+a[1],0);
 return {rows,total}
}
function summary(){
 const {rows,total}=bill();one('#order').innerHTML=rows.map(([n,v])=>`<p><span>${n}</span><strong>${cash(v)}</strong></p>`).join('')+`<div class="total"><span>Total</span><strong>${cash(total)}</strong></div>`;one('#result').textContent=''
}
function downloadQuote(){
 const {rows,total}=bill(),d=new Date().toLocaleDateString('es-HN',{day:'2-digit',month:'long',year:'numeric'});
 const strings=[null,'<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
 '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /R 4 0 R /B 5 0 R >> >> /Contents 6 0 R >>',
 '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'];
 let out='0.968 0.979 1 rg 0 0 595 842 re f\n0.13 0.28 0.92 rg 0 830 595 12 re f\n';
 function line(x,y,txt,size=12,bold=false,col='0.06 0.1 0.22'){
  const safe=Array.from(txt).map(v=>v.charCodeAt(0).toString(16).padStart(2,'0')).join('');
  out+=`${col} rg BT /${bold?'B':'R'} ${size} Tf ${x} ${y} Td <${safe}> Tj ET\n`
 }
 const blue='0.07 0.28 0.86';
 line(46,766,'Lumen',26,true,blue);line(374,769,d,11);
 line(46,667,'Cotización de licencia',33,true);line(46,635,'Pago único    /    Importes en lempiras hondureños (HNL)',13);
 out+='1 1 1 rg 35 315 525 270 re f\n';line(55,548,'DETALLE',11,true,blue);line(441,548,'IMPORTE',11,true,blue);
 rows.forEach(([n,v],i)=>{line(55,501-33*i,n,13);line(439,501-33*i,cash(v),13,true)});
 line(55,341,'Total',18,true);line(425,341,cash(total),20,true,blue);
 line(46,250,'Características de tu plan',15,true);licenses[plan][3].forEach((n,i)=>line(46,226-i*19,n,11));
 line(46,79,'Precios de referencia. Este documento no acredita un pago ni activa una licencia.',11);
 line(46,56,'LUMEN     /     GESTIÓN EMPRESARIAL',10,true,blue);
 strings.push('<< /Length '+out.length+' >>\nstream\n'+out+'endstream');
 let pdf='%PDF-1.4\n',xref='xref\n0 '+strings.length+'\n0000000000 65535 f \n';
 for(let i=1;i<strings.length;i++){xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n';pdf+=i+' 0 obj\n'+strings[i]+'\nendobj\n'}
 pdf+=xref+'trailer\n<< /Size '+strings.length+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n';
 const url=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}));
 const a=document.createElement('a');a.href=url;a.download='Cotizacion-Lumen-'+planName(plan)+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),45000);
 one('#result').textContent='Cotización generada en PDF.'
}
const questions=[
 ['Acceso','¿Cómo doy de alta a mi empresa?','Solicita al equipo de Lumen el código de empresa y la contraseña de registro. En Registrar empresa, escribe esos datos y crea tu primera cuenta Admin. La contraseña de registro se utiliza una sola vez.'],
 ['Acceso','¿Puedo trabajar con varias empresas?','Sí. Entra con el código de empresa, tu nombre de usuario y tu contraseña personal. Usa Salir / cambiar empresa para entrar en otra cuenta.'],
 ['Acceso','¿Qué permisos tiene cada usuario?','Admin gestiona usuarios, respaldos y los módulos de su plan. Ventas consulta productos y precios, prepara cotizaciones y emite facturas.'],
 ['Acceso','¿Cómo recupero el acceso a mi cuenta?','Solicita al administrador que restablezca tu contraseña. Si se trata del único administrador, el equipo de soporte puede ayudarte a recuperar la cuenta.'],
 ['Ventas','¿Una cotización reserva productos?','No. Conserva el precio ofrecido. Al convertirla en factura, Lumen comprueba la disponibilidad y registra la salida del inventario cuando emites.'],
 ['Ventas','¿Las facturas tienen validez fiscal?','Los comprobantes de esta versión de Lumen son de uso interno. No sustituyen los documentos fiscales autorizados.'],
 ['Ventas','¿Qué pasa si un cliente abona una parte?','En la licencia Profesional puedes registrar el abono en la cuenta por cobrar y consultar el saldo pendiente.'],
 ['Licencias','¿Qué plan incluye las órdenes de compra?','Profesional incluye cotizaciones de compra, órdenes y recepción de mercancía. También incorpora cartera, bancos y contabilidad.'],
 ['Licencias','¿La licencia tiene una mensualidad?','Los precios publicados corresponden a una propuesta de pago único por licencia. El soporte mensual es un servicio opcional que se contrata por separado.'],
 ['Licencias','¿Cómo guardo una cotización de licencia?','Elige tu plan, añade los servicios opcionales que necesites y pulsa Descargar cotización en la pantalla de pago. El PDF incluye tu selección y el total en lempiras.'],
 ['Datos','¿Cómo guardo un respaldo?','Entra con tu cuenta de administrador y usa la opción de respaldo para guardar los datos de tu empresa en formato JSON. Conserva el archivo en un lugar de acceso restringido.']
];
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function supportPage(){
 return `<section class="deck shell help">${title('Centro de ayuda','¿Qué necesitas','saber?')}
 <label class="search">${ic('find')}<input type="search" placeholder="Buscar por tema o palabra" aria-label="Buscar preguntas"></label>
 <div id="answers"></div></section>${final('Más sobre','Lumen.','empresa','Conocer la empresa')}`
}
function search(value=''){
 const found=questions.filter(q=>normalize(q.join(' ')).includes(normalize(value.trim())));
 one('#answers').innerHTML=found.map(([k,q,a])=>`<details><summary><span>${q}</span></summary><p>${a}</p></details>`).join('')||'<p role="status">No encontramos esa consulta. Prueba con «inventario», «licencia» o «acceso».</p>'
}
function about(){
 return `<section class="deck shell"><div class="split sector-pane about"><div>${tag('Nuestra empresa')}<h1>La idea detrás<br>de <em>Lumen.</em></h1><p>Lumen es un proyecto de gestión empresarial para comercios, distribuidoras y empresas de servicios de Honduras.</p><p>Partimos de una tarea cotidiana. Cuando alguien vende un producto, el precio acordado, las unidades disponibles y el dinero cobrado tienen que coincidir.</p>${action('video','Ver cómo funciona',false,'film')}</div><div class="artwork hover3d">${crystal('books')}</div></div>
 <div class="lines"><div><h3>Una operación compartida</h3><p>Una cotización conserva las condiciones ofrecidas y sirve de base para emitir la factura. Así se evita escribir dos veces el mismo pedido.</p></div>
 <div><h3>Un espacio por empresa</h3><p>El código de empresa identifica el entorno de trabajo. Cada usuario entra con su propia cuenta y utiliza las herramientas asignadas.</p></div></div></section>${final('Conoce los','servicios.','servicios','Ver servicios')}`
}


function watch(target,fn,threshold=.14){
 if(!target)return;
 if(!('IntersectionObserver' in window)){fn(true);return}
 const io=new IntersectionObserver(entries=>entries.forEach(e=>fn(e.isIntersecting&&e.intersectionRatio>=threshold)),{threshold:[0,threshold]});
 io.observe(target);teardown.push(()=>io.disconnect())
}
function mountVideo(){
 const v=one('video');if(!v)return;
 const control=one('[data-audio]');
 const sound=()=>{const silent=v.muted||v.volume===0;control.innerHTML=ic(silent?'muted':'volume')+(silent?'Activar sonido':'Silenciar');control.setAttribute('aria-pressed',!silent)};
 function play(){v.play().catch(()=>{})}
 control.onclick=()=>{v.muted=!(v.muted||v.volume===0);if(v.volume===0)v.volume=1;sound();if(v.paused)play()};
 v.onvolumechange=sound;v.muted=true;
 watch(v,yes=>{if(yes&&!reduced)play();else if(!yes&&!document.fullscreenElement)v.pause()},.30);
 teardown.push(()=>{v.pause();v.removeAttribute('src');one('source',v)?.remove();v.load()})
}
function setupHome(){
 const hero=one('#hero'),canvas=one('canvas',hero),holder=one('.beam');
 const phrases=['Todo en orden.','Stock al día.','Cuentas claras.'];
 const small=()=>matchMedia('(max-width: 760px), (max-aspect-ratio: 4/5)').matches;
 const promise=one('#promise'),rays=many('[data-ray]');
 let current=-1,stepIndex=-1,live=true,story=false,over=false,anim=0,last=0,time=0,period=0,stepTime=0,x=0,y=0,tx=0,ty=0,dirty=true,scroll=0;
 scene=window.PrismScene?.(canvas);
 const resize=()=>{
  const w=holder.clientWidth,h=holder.clientHeight;
  scene?.resize(w,h,Math.min(window.devicePixelRatio||1,small()?1.75:1.42));dirty=true
 };
 const ro=new ResizeObserver(resize);ro.observe(holder);resize();
 const changeRay=n=>{
  if(current===n)return;
  const first=current===-1;current=n;period=0;
  rays.forEach((b,i)=>{b.setAttribute('aria-pressed',i===current);b.style.setProperty('--p',i===current?'1':'0')});
  promise.textContent=phrases[n];
  if(!first&&!reduced)promise.animate([{opacity:0,filter:'blur(9px)',transform:'translateY(.16em)'},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:810,easing:'cubic-bezier(.18,.75,.22,1)'})
 };
 const changeStep=n=>{
  if(stepIndex===n)return;
  stepIndex=n;stepTime=0;const a=sequence[n];
  many('[data-step]').forEach((b,i)=>b.setAttribute('aria-pressed',n===i));
  one('#movie-shot').innerHTML=shot(a[3],a[5]);
  one('#movie-note').innerHTML=ic(['invoice','cash','box'][n])+'<div><small>'+a[5]+'</small><strong>'+a[4]+'</strong></div>';
  if(!reduced)one('#movie-note').animate([{transform:'translate3d(4%,16px,0)',opacity:.2},{transform:'none',opacity:1}],{duration:670,easing:'ease-out'})
 };
 changeRay(0);changeStep(0);
 rays.forEach((b,i)=>b.onclick=()=>{changeRay(i);period=0;dirty=true});
 many('[data-step]').forEach((b,i)=>b.onclick=()=>{changeStep(i);stepTime=0;dirty=true});
 one('[data-follow]').onclick=()=>one('#journey').scrollIntoView({behavior:reduced?'instant':'smooth'});
 one('#journey-steps').onmouseenter=()=>over=true;one('#journey-steps').onmouseleave=()=>over=false;
 const toggle=()=>{
  const still=paused||reduced;one('[data-pause]').innerHTML=ic(still?'go':'pause')+'<span>'+(still?'Animar portada':'Pausar animación')+'</span>';
  one('[data-pause]').setAttribute('aria-pressed',still);document.body.classList.toggle('paused',paused)
 };
 toggle();one('[data-pause]').onclick=()=>{if(reduced){setMotion(false);return}paused=!paused;dirty=true;toggle()};
 hero.onpointermove=e=>{tx=e.clientX/hero.clientWidth*2-1;ty=e.clientY/hero.clientHeight*2-1};
 hero.onpointerleave=()=>tx=ty=0;
 const advance=()=>{
  scroll=Math.min(1,window.scrollY/hero.clientHeight);dirty=true;
  hero.style.setProperty('--travel',reduced||gentle?0:scroll);
 };
 addEventListener('scroll',advance,{passive:true});advance();
 function frame(now){
  anim=requestAnimationFrame(frame);
  const dt=Math.min(.066,(now-(last||now))/1000);last=now;
  const run=!reduced&&!paused&&!document.hidden&&!dialog.open;
  if(!run&&!dirty)return;
  if(live){
   if(run){time+=dt;period+=dt;x+=(tx-x)*(1-Math.exp(-5*dt));y+=(ty-y)*(1-Math.exp(-5*dt))}
   if(period>7.2)changeRay((current+1)%phrases.length);
   rays[current].style.setProperty('--p',reduced?1:period/7.2);
   scene?.draw({time,x:gentle?x*.52:x,y:gentle?y*.52:y,scroll:gentle?0:scroll,mobile:small(),reduced,gentle})
  }
  if(story){
   if(run&&!over)stepTime+=dt;
   if(stepTime>6.2)changeStep((stepIndex+1)%3);
   one('#journey-steps').style.setProperty('--p',reduced?1:stepTime/6.2)
  }
  dirty=false
 }
 watch(hero,v=>{live=v;dirty=true},0);
 watch(one('.story'),v=>{story=v;dirty=true},.34);
 frame(performance.now());
 teardown.push(()=>{cancelAnimationFrame(anim);removeEventListener('scroll',advance);ro.disconnect();scene?.destroy();scene=null})
}
function setMotion(on){
 reduced=on;paused=false;document.body.classList.remove('paused');document.body.classList.toggle('reduced',on);
 one('[data-motion]').textContent=on?'Activar movimiento':'Reducir movimiento';render(true)
}
function closeMenu(){menu.setAttribute('aria-expanded','false');topbar.classList.remove('open')}
function closeDialog(){if(dialog.open)dialog.close()}
function zoom(b){
 one('img',dialog).src=one('img',b).src;
 one('img',dialog).alt=one('img',b).alt;one('#viewer-title').textContent=one('img',b).alt+' · Datos de ejemplo';
 dialog.showModal();one('.viewimg').scrollTo(0,0)
}
const pages={
 inicio:['Gestión empresarial',home],funciones:['Funciones',features],soluciones:['Soluciones',solutions],
 video:['Cómo funciona',videoPage],resenas:['Reseñas',reviewsPage],planes:['Planes y precios',plansPage],
 servicios:['Servicios',servicesPage],pago:['Pago',payment],ayuda:['Centro de ayuda',supportPage],empresa:['Nuestra empresa',about]
};
const clampIndex=(arg,l)=>Number.isInteger(+arg)&&+arg>=0&&+arg<l?+arg:0;
function render(keep=false){
 let key=location.hash.slice(1).split(/[?~]/)[0], [view,arg]=key.split('/');
 if(view==='software')view='funciones';if(view==='soporte')view='ayuda';
 route=Object.hasOwn(pages,view)?view:'inicio';
 const requested=new URLSearchParams(location.hash.split('?')[1]||'').get('plan');
 if(route==='pago'&&requested)plan=requested==='profesional'?1:0;
 const scroll=keep?window.scrollY:0;closeMenu();closeDialog();
 teardown.splice(0).forEach(fn=>fn());
 if(!keep){paused=false;document.body.classList.remove('paused')}
 document.body.dataset.page=route;
 document.title='Lumen · '+pages[route][0];page.innerHTML=pages[route][1]();
 many('#nav a,.actions a').forEach(el=>{if(el.hash==='#'+route)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')});
 window.scrollTo({top:scroll,behavior:'instant'});
 if(route==='inicio')setupHome();
 if(route==='funciones')setModule(clampIndex(arg,modules.length));
 if(route==='soluciones')setSector(clampIndex(arg,sectors.length));
 if(route==='resenas')setReview(0);
 if(route==='ayuda'){search();one('.search input').oninput=e=>search(e.target.value)}
 if(route==='pago'){
  summary();one('[data-save]').onclick=downloadQuote;
  one('.choices').onchange=e=>{
   const el=e.target,v=+el.value;
   if(el.name==='plan'){plan=v;try{history.replaceState(null,'','#'+planRoute(plan))}catch{}}
   else if(el.name==='servicio'){if(el.checked)extras.add(v);else extras.delete(v)}
   summary()
  }
 }
 if(route==='funciones'){
  const prof=one('.profile'),colors=['#265bf4','#873bda','#007e83'];
  one('[data-theme]').onclick=e=>{const dark=prof.classList.toggle('dark');one('#theme-name').textContent=dark?'Oscuro':'Claro';e.currentTarget.setAttribute('aria-pressed',dark)};
  many('[data-color]').forEach((b,i)=>{b.style.setProperty('--accent',colors[i]);b.onclick=()=>{
   many('[data-color]').forEach(s=>s.setAttribute('aria-pressed',s===b));
   prof.style.setProperty('--accent',colors[i]);one('#color-name').textContent=['Azul','Violeta','Turquesa'][i]
  }})
 }
 mountVideo();
 many('.reveal').forEach(el=>{if(reduced){el.classList.add('in');return}watch(el,on=>{if(on)el.classList.add('in')},.08)});
 if(!keep)page.focus({preventScroll:true});
 if(!reduced)page.animate([{opacity:.09,filter:'blur(6px)',transform:'translateY(12px)'},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:530,easing:'cubic-bezier(.2,.85,.28,1)'});
 updateNav()
}
function navigate(){
 const token=++serial;closeMenu();clearTimeout(navtimer);
 if(reduced){render();return}
 const wipe=one('.lightpass');
 wipe.getAnimations().forEach(a=>a.cancel());
 if(gentle)wipe.animate([{transform:'none',opacity:0},{transform:'none',opacity:.68,offset:.34},{transform:'none',opacity:0}],{duration:620});
 else wipe.animate([{transform:'translate3d(-105%,0,0)',opacity:.15},{transform:'translate3d(-3%,0,0)',opacity:.95,offset:.46},{transform:'translate3d(105%,0,0)',opacity:0}],{duration:820,easing:'cubic-bezier(.32,.64,.35,1)'});
 page.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-9px)',filter:'blur(6px)'}],{duration:190,easing:'ease-in'});
 navtimer=setTimeout(()=>{if(token===serial)render()},175)
}
function updateNav(){topbar.classList.toggle('scrolled',window.scrollY>16)}
window.addEventListener('scroll',updateNav,{passive:true});
window.addEventListener('hashchange',navigate);
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
menu.onclick=()=>menu.setAttribute('aria-expanded',topbar.classList.toggle('open'));
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');
 if(e.target===dialog)closeDialog();
 if(!e.target.closest('#top'))closeMenu();
 if(!b)return;
 if(b.matches('[data-module]')){setModule(+b.dataset.module);try{history.replaceState(null,'','#funciones/'+b.dataset.module)}catch{}}
 if(b.matches('[data-sector]'))setSector(+b.dataset.sector);
 if(b.matches('[data-review]'))setReview(+b.dataset.review);
 if(b.matches('[data-zoom]'))zoom(b);
 if(b.matches('[data-close]'))closeDialog();
 if(b.matches('[data-motion]'))setMotion(!reduced);
 if(b.matches('[data-top]'))window.scrollTo({top:0,behavior:reduced?'instant':'smooth'});
 if(b.matches('a[href^="#"]')){
  closeMenu();
  if(b.hash==='#principal'){e.preventDefault();page.focus();return}
  if(b.hash===location.hash){e.preventDefault();window.scrollTo({top:0,behavior:reduced?'instant':'smooth'})}
 }
});
let hovered=null;
document.addEventListener('pointermove',e=>{
 if(reduced||paused||e.pointerType==='touch')return;
 const box=e.target.closest('.hover3d,.button,.plan,.choice,.tabs button');
 if(box!==hovered&&hovered){hovered.style.removeProperty('--rx');hovered.style.removeProperty('--ry')}
 hovered=box;if(!box)return;
 const r=box.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
 box.style.setProperty('--mx',x*100+'%');box.style.setProperty('--my',y*100+'%');
 box.style.setProperty('--rx',(y-.5)*-8+'deg');box.style.setProperty('--ry',(x-.5)*9+'deg')
},{passive:true});
motionPref.addEventListener('change',e=>{gentle=e.matches;document.body.classList.toggle('gentle',gentle);setMotion(reduced)});
history.scrollRestoration='manual';
setMotion(reduced)
})();

