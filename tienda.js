function $(i){return document.getElementById(i)}
function money(v){return v?'$'+String(v).replace(/\B(?=(\d{3})+(?!\d))/g,'.'):'Consultar precio'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
document.body.insertAdjacentHTML('beforeend','<div id="bag" role="dialog" aria-modal="true" aria-label="Bolsa de compras"><div class="sh" onclick="closeBag()"></div><div class="pn" id="bagPn"></div></div><div id="co" role="dialog" aria-modal="true" aria-label="Finalizar compra"></div><div id="toast" role="status" aria-live="polite"></div>');
/* sizes */
function sizesFor(p){
 if(p.type==='Niños'||p.g==='nino')return ['4','6','8','10','12','14','16'];
 if(p.type==='Mujer')return ['6','8','10','12','14'];
 if(p.type==='Jeans'||p.type==='Pantalones'||/pantal|carpintero|jean/i.test(p.name))return ['30','32','34','36','38'];
 return ['S','M','L','XL'];
}
/* bag */
var BAG=[];try{BAG=JSON.parse(localStorage.getItem('jcBag')||'[]')}catch(e){BAG=[]}
function saveBag(){try{localStorage.setItem('jcBag',JSON.stringify(BAG))}catch(e){}updBagN()}
function updBagN(){var n=BAG.reduce(function(a,b){return a+b.q},0);$('bagN').textContent=n}
function findP(id){return PRODUCTS.filter(function(p){return p.id===id})[0]}
function addToBag(P,size,qty){
 var ex=BAG.filter(function(b){return b.id===P.id&&b.s===size})[0];
 if(ex)ex.q+=qty;else BAG.push({id:P.id,s:size,q:qty});
 saveBag();toast('Agregado a tu bolsa · Talla '+size);
}
function toast(m){var t=$('toast');t.innerHTML='<span>'+m+'</span><button onclick="openBag()" style="background:none;border:0;color:inherit;font-weight:700;text-decoration:underline;cursor:pointer">Ver bolsa</button>';t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove('on')},3500)}
function bagTotal(){return BAG.reduce(function(a,b){var p=findP(b.id);return a+(p&&p.price?p.price*b.q:0)},0)}
function bagQ(i,d){BAG[i].q+=d;if(BAG[i].q<1)BAG.splice(i,1);saveBag();renderBag()}
function openBag(){$('toast').classList.remove('on');renderBag();$('bag').classList.add('on');document.body.style.overflow='hidden'}
function closeBag(){$('bag').classList.remove('on');document.body.style.overflow=''}
function renderBag(){
 var head='<div style="display:flex;justify-content:space-between;align-items:center;padding:20px 24px;border-bottom:1px solid var(--line)"><div style="font-size:18px;font-weight:600">Tu bolsa</div><button class="ic" aria-label="Cerrar" onclick="closeBag()"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="1.8"><path d="M5 5l14 14M19 5L5 19"/></svg></button></div>';
 if(!BAG.length){$('bagPn').innerHTML=head+'<div style="padding:60px 24px;text-align:center;color:var(--mut);font-size:14px">Tu bolsa está vacía.<br><br><a class="btn dark" href="/catalogo">Ver colección</a></div>';return}
 var items=BAG.map(function(b,i){var p=findP(b.id);if(!p)return '';
  return '<div class="bi"><img src="'+p.imgs[0]+'" alt=""><div><div style="font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;line-height:1.35">'+esc(p.name)+'</div><div style="font-size:12px;color:var(--mut);margin:4px 0 10px">'+esc(p.color)+' · Talla '+b.s+' · REF '+p.ref+'</div><div class="qty" style="height:34px"><button aria-label="Quitar uno" onclick="bagQ('+i+',-1)">−</button><span>'+b.q+'</span><button aria-label="Agregar uno" onclick="bagQ('+i+',1)">+</button></div></div><div style="font-weight:700;font-size:14px">'+(p.price?money(p.price*b.q):'Consultar')+'</div></div>'}).join('');
 var foot='<div style="margin-top:auto;padding:20px 24px;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:12px">'+
 '<div style="display:flex;justify-content:space-between;font-size:16px"><span>Total estimado</span><b>'+money(bagTotal())+'</b></div>'+
 '<div style="font-size:12px;color:var(--mut);line-height:1.5">Envío gratis desde $300.000. Paga en línea o envíanos tu pedido por WhatsApp.</div>'+
 '<button class="btn dark" style="height:56px" onclick="openCO()">Pagar en línea</button>'+
 '<a class="btn" style="height:48px;color:#1f7a4d;border-color:#1f7a4d" href="'+bagWa()+'" target="_blank" rel="noopener">Pedir por WhatsApp</a>'+
 '<button class="btn" onclick="BAG=[];saveBag();renderBag()" style="height:40px;font-size:11px">Vaciar bolsa</button></div>';
 $('bagPn').innerHTML=head+'<div style="overflow:auto">'+items+'</div>'+foot;
}
function bagWa(){
 var L=['Hola Cuadrado Store, quiero hacer este pedido:',''];
 BAG.forEach(function(b,i){var p=findP(b.id);if(p)L.push((i+1)+'. '+p.name+' ('+p.color+') · REF '+p.ref+' · Talla '+b.s+' · x'+b.q+' · '+(p.price?money(p.price*b.q):'consultar precio'))});
 L.push('','Total estimado: '+money(bagTotal()),'','Mi nombre:','Ciudad de envío:');
 return 'https://wa.me/573007252054?text='+encodeURIComponent(L.join('\n'));
}

/* checkout (vista previa) */
var SHIP=[{id:'med',t:'Envío Medellín y área metropolitana',d:'1 a 2 días hábiles',c:12000},{id:'nal',t:'Envío nacional',d:'3 a 5 días hábiles · a cualquier ciudad de Colombia',c:18000},{id:'gua',t:'Recoger en tienda Guatapé',d:'Museo del Zócalo, Local 304 · listo en 24 h',c:0}];
var FREE=300000;
var CO={step:1,ship:'nal',pay:'card',d:{}};
function shipCost(){var t=bagTotal(),o=SHIP.filter(function(x){return x.id===CO.ship})[0];if(!o)return 0;if(o.c&&t>=FREE)return 0;return o.c}
function openCO(){if(!BAG.length)return;closeBag();CO.step=1;renderCO();$('co').classList.add('on');document.body.style.overflow='hidden';$('co').scrollTop=0}
function closeCO(){$('co').classList.remove('on');document.body.style.overflow=''}
function coSummary(){
 var it=BAG.map(function(b){var p=findP(b.id);if(!p)return'';return '<div style="display:grid;grid-template-columns:56px 1fr auto;gap:12px;align-items:center;padding:10px 0"><div style="position:relative"><img src="'+p.imgs[0]+'" alt="" style="width:56px;height:72px;object-fit:cover;background:#fff"><span style="position:absolute;top:-6px;right:-6px;background:var(--ink);color:var(--bg);font-size:10px;font-weight:700;border-radius:9px;min-width:18px;height:18px;display:flex;align-items:center;justify-content:center">'+b.q+'</span></div><div style="font-size:12px;line-height:1.4"><b style="text-transform:uppercase;letter-spacing:.03em">'+esc(p.name)+'</b><br><span style="color:var(--mut)">Talla '+b.s+' · '+esc(p.color)+'</span></div><div style="font-size:13px;font-weight:600">'+money((p.price||0)*b.q)+'</div></div>'}).join('');
 var sc=shipCost(),t=bagTotal();
 return '<div class="cap" style="margin-bottom:12px">Resumen del pedido</div>'+it+
 '<div style="border-top:1px solid var(--line);margin-top:12px;padding-top:12px">'+
 '<div class="sumr"><span>Subtotal</span><span>'+money(t)+'</span></div>'+
 '<div class="sumr"><span>Envío</span><span>'+(CO.step===1&&!CO.ship?'Se calcula en el siguiente paso':(sc?money(sc):'Gratis'))+'</span></div>'+
 (t<FREE?'<div style="font-size:12px;color:var(--acc);padding:4px 0">Te faltan '+money(FREE-t)+' para envío gratis</div>':'<div style="font-size:12px;color:#1f7a4d;padding:4px 0">¡Tienes envío gratis!</div>')+
 '<div class="sumr" style="font-size:18px;font-weight:700;border-top:1px solid var(--line);margin-top:8px;padding-top:14px"><span>Total</span><span>'+money(t+sc)+' <small style="font-size:11px;font-weight:500;color:var(--mut)">COP</small></span></div></div>';
}
function coField(id,label,type,ph,full){var v=CO.d[id]||'';return '<label class="fld"'+(full?' style="grid-column:1/-1"':'')+'>'+label+'<input id="f_'+id+'" type="'+type+'" value="'+esc(v)+'" placeholder="'+ph+'" required oninput="CO.d.'+id+'=this.value"></label>'}
function coNext(){
 if(CO.step===1){var need=['nombre','cel','correo'];if(CO.ship!=='gua')need=need.concat(['depto','ciudad','dir']);
  for(var i=0;i<need.length;i++){var el=$('f_'+need[i]);if(el&&!el.value.trim()){el.focus();el.style.borderColor='#b3261e';return}}}
 CO.step++;renderCO();$('co').scrollTop=0;
}
function renderCO(){
 var st=['Envío','Pago','Confirmación'].map(function(x,i){return (i+1===CO.step?'<b>':'')+(i+1)+'. '+x+(i+1===CO.step?'</b>':'')}).join('<span>→</span>');
 var hd='<div class="demo">Vista previa: así se vería la compra en línea. Los pagos todavía no están activos.</div>'+
 '<div class="cohd"><img src="/images/logo-horizontal.png" alt="Juan Cuadrado" style="height:34px"><button class="chip" style="color:#fff" onclick="closeCO()">← Volver a la tienda</button></div>';
 var body='';
 if(CO.step===1){
  body='<div class="steps">'+st+'</div><h2 style="font-size:26px;font-weight:600;margin:0 0 20px">Datos de contacto</h2>'+
  '<div class="row2">'+coField('nombre','Nombre completo','text','Ej: Laura Gómez',1)+coField('cel','Celular','tel','300 000 0000')+coField('correo','Correo electrónico','email','tu@correo.com')+'</div>'+
  '<h2 style="font-size:26px;font-weight:600;margin:36px 0 16px">Método de envío</h2><div style="display:flex;flex-direction:column;gap:8px">'+
  SHIP.map(function(o){var c=o.c&&bagTotal()<FREE?money(o.c):'Gratis';return '<label class="opt"><input type="radio" name="ship" '+(CO.ship===o.id?'checked':'')+' onchange="CO.ship=\''+o.id+'\';renderCO()"><span class="t">'+o.t+'<small>'+o.d+'</small></span><b style="font-size:14px">'+c+'</b></label>'}).join('')+'</div>'+
  (CO.ship!=='gua'?'<h2 style="font-size:26px;font-weight:600;margin:36px 0 16px">Dirección de envío</h2><div class="row2">'+
   '<label class="fld">Departamento<select id="f_depto" onchange="CO.d.depto=this.value"><option value="">Selecciona</option>'+['Antioquia','Atlántico','Bogotá D.C.','Bolívar','Boyacá','Caldas','Cundinamarca','Huila','Meta','Nariño','Norte de Santander','Quindío','Risaralda','Santander','Tolima','Valle del Cauca','Otro'].map(function(x){return '<option'+(CO.d.depto===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select></label>'+
   coField('ciudad','Ciudad','text','Ej: Medellín')+coField('dir','Dirección','text','Calle, carrera, número',1)+coField('det','Apto, casa, barrio (opcional)','text','Opcional',1).replace(' required','')+'</div>':'')+
  '<button class="btn dark" style="width:100%;height:56px;margin-top:32px" onclick="coNext()">Continuar al pago</button>';
 }else if(CO.step===2){
  var o=SHIP.filter(function(x){return x.id===CO.ship})[0];
  body='<div class="steps">'+st+'</div>'+
  '<div style="border:1px solid var(--line);background:#fff;font-size:14px;margin-bottom:32px">'+
  '<div style="display:flex;gap:16px;padding:14px 16px;border-bottom:1px solid var(--line)"><span style="color:var(--mut);width:80px">Contacto</span><span style="flex:1">'+esc(CO.d.nombre||'')+' · '+esc(CO.d.cel||'')+'</span><button class="ul" style="border:0;background:none;cursor:pointer;font-size:12px" onclick="CO.step=1;renderCO()">Cambiar</button></div>'+
  '<div style="display:flex;gap:16px;padding:14px 16px"><span style="color:var(--mut);width:80px">Envío</span><span style="flex:1">'+o.t+(CO.ship!=='gua'?'<br><span style="color:var(--mut)">'+esc(CO.d.dir||'')+', '+esc(CO.d.ciudad||'')+', '+esc(CO.d.depto||'')+'</span>':'')+'</span><button class="ul" style="border:0;background:none;cursor:pointer;font-size:12px" onclick="CO.step=1;renderCO()">Cambiar</button></div></div>'+
  '<h2 style="font-size:26px;font-weight:600;margin:0 0 6px">Pago</h2><div style="font-size:13px;color:var(--mut);margin-bottom:16px">Todas las transacciones son seguras. Pagas en la pasarela de pagos, nunca en esta página.</div><div style="display:flex;flex-direction:column;gap:8px">'+
  [['card','Tarjeta crédito o débito','Visa, Mastercard, American Express','<span class="pm">VISA</span><span class="pm">MC</span><span class="pm">AMEX</span>'],
   ['pse','PSE','Débito desde tu cuenta bancaria','<span class="pm">PSE</span>'],
   ['nequi','Nequi','Paga desde tu app Nequi','<span class="pm">NEQUI</span>'],
   ['bc','Botón Bancolombia','Paga desde tu cuenta Bancolombia','<span class="pm">BANCOLOMBIA</span>'],
   ['ce','Contraentrega','Pagas en efectivo al recibir (solo Medellín)','<span class="pm">$</span>']].map(function(m){return '<label class="opt"><input type="radio" name="pay" '+(CO.pay===m[0]?'checked':'')+' onchange="CO.pay=\''+m[0]+'\'"><span class="t">'+m[1]+'<small>'+m[2]+'</small></span><span style="display:flex;gap:4px">'+m[3]+'</span></label>'}).join('')+'</div>'+
  '<button class="btn dark" style="width:100%;height:56px;margin-top:32px" onclick="coNext()">Pagar '+money(bagTotal()+shipCost())+'</button>'+
  '<div style="font-size:12px;color:var(--mut);text-align:center;margin-top:12px">Al pagar serás llevado a la pasarela de pagos (por ejemplo Wompi) para completar tu compra.</div>';
 }else{
  body='<div class="steps">'+st+'</div><div style="display:flex;flex-direction:column;gap:18px;align-items:flex-start">'+
  '<div style="width:56px;height:56px;border-radius:28px;background:#1f7a4d;display:flex;align-items:center;justify-content:center"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><path d="M5 12l5 5 9-10"/></svg></div>'+
  '<h2 style="font-size:30px;font-weight:600;margin:0">¡Gracias'+(CO.d.nombre?', '+esc(CO.d.nombre.split(' ')[0]):'')+'!</h2>'+
  '<div style="font-size:15px;line-height:1.6;color:#4a443f;max-width:520px">Así se vería la confirmación: tu pedido <b>JC-0001</b> fue recibido. Te enviaremos la confirmación al correo y el número de guía por WhatsApp cuando salga tu pedido.</div>'+
  '<div style="border:1px dashed var(--acc);padding:14px 16px;font-size:13px;color:var(--acc);max-width:520px">Esto es una vista previa: no se hizo ningún cobro. Mientras activamos los pagos, puedes enviarnos este mismo pedido por WhatsApp.</div>'+
  '<div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn dark" style="background:#1f7a4d;border-color:#1f7a4d" target="_blank" rel="noopener" href="'+coWa()+'">Enviar pedido por WhatsApp</a><button class="btn" onclick="closeCO()">Volver a la tienda</button></div></div>';
 }
 $('co').innerHTML=hd+'<div class="cog"><div class="cof">'+body+'</div><div class="cos">'+coSummary()+'</div></div>';
}
function coWa(){
 var o=SHIP.filter(function(x){return x.id===CO.ship})[0];
 var u=decodeURIComponent(bagWa().split('text=')[1]).split('\n\nTotal')[0];
 var L=[u,'','Envío: '+o.t+(shipCost()?' ('+money(shipCost())+')':' (gratis)'),'Total: '+money(bagTotal()+shipCost()),'','Nombre: '+(CO.d.nombre||''),'Celular: '+(CO.d.cel||'')];
 if(CO.ship!=='gua')L.push('Dirección: '+[CO.d.dir,CO.d.det,CO.d.ciudad,CO.d.depto].filter(Boolean).join(', '));
 return 'https://wa.me/573007252054?text='+encodeURIComponent(L.join('\n'));
}

updBagN();
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if($('co').classList.contains('on'))closeCO();else closeBag()}});
/* menú y aparición al hacer scroll */
(function(){var b=document.querySelector('.menu-button'),n=document.querySelector('.mobile-nav');
 b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o);b.textContent=o?'Cerrar':'Menú'});
 n.addEventListener('click',function(e){if(e.target.tagName==='A'){n.classList.remove('open');b.textContent='Menú';b.setAttribute('aria-expanded',false)}});
 var R=document.querySelectorAll('.reveal');
 if(!('IntersectionObserver' in window)){R.forEach(function(x){x.classList.add('visible')});return}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target)}})},{threshold:.08});
 R.forEach(function(x){io.observe(x)})})();
