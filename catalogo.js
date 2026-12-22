(function(){
var F=[['Todas',function(){return true}],['Polos',function(p){return p.type==='Polos'}],['Camisetas',function(p){return p.type==='Camisetas'}],['Jeans hombre',function(p){return p.type==='Jeans'&&!/carpintero/i.test(p.name)}],['Carpinteros',function(p){return p.g!=='nino'&&p.type!=='Niños'&&/carpintero/i.test(p.name)}],['Sudaderas',function(p){return /sudadera/i.test(p.name)}],['Mujer',function(p){return p.type==='Mujer'}],['Niños',function(p){return p.type==='Niños'}]];
var cat='Todas',q='',lim=24,cur=null,size=null,qty=1,list=[];
var want=new URLSearchParams(location.search).get('c');if(F.some(function(f){return f[0]===want}))cat=want;
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
$('catalog-filters').innerHTML=F.map(function(f){return '<button type="button" data-c="'+f[0]+'">'+f[0]+'</button>'}).join('');
$('catalog-filters').addEventListener('click',function(e){var c=e.target.dataset.c;if(c){cat=c;lim=24;render()}});
$('catalog-q').addEventListener('input',function(){q=this.value;lim=24;render()});
function label(p){return p.type==='Niños'?'Niños · '+p.color:p.type==='Mujer'?'MB by Juan Cuadrado':p.type+' · '+p.color}
function render(){
 var fn=F.filter(function(f){return f[0]===cat})[0][1],t=norm(q.trim());
 list=PRODUCTS.filter(function(p){return fn(p)&&(!t||norm(p.name+' '+p.color+' '+p.ref+' '+p.type).indexOf(t)>=0)});
 document.querySelectorAll('#catalog-filters button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.c===cat)});
 $('catalog-count').textContent=list.length+(list.length===1?' prenda':' prendas');
 $('product-grid').innerHTML=list.slice(0,lim).map(function(p,i){return '<button type="button" class="product-card" data-i="'+i+'"><div class="product-photo"><img loading="lazy" src="'+p.imgs[0]+'" alt="'+esc(p.name)+', referencia '+p.ref+'" onload="if(this.naturalWidth/this.naturalHeight>.55)this.className=\'fill\'"><span>Ver prenda ↗</span></div><div class="product-caption"><div><h3>'+esc(p.name)+'</h3><p>'+esc(label(p))+'</p></div><span><b class="price">'+money(p.price)+'</b>REF. '+p.ref+'</span></div></button>'}).join('')||'<p>No encontramos prendas con esa búsqueda.</p>';
 $('catalog-more').innerHTML=lim<list.length?'<button type="button" class="text-link" style="background:none;border-width:0 0 1px;font-family:inherit;cursor:pointer">Ver más prendas <span>↓</span></button>':'';
}
$('catalog-more').addEventListener('click',function(e){if(e.target.closest('button')){lim+=24;render()}});
$('product-grid').addEventListener('click',function(e){var b=e.target.closest('.product-card');if(b){cur=list[+b.dataset.i];size=null;qty=1;draw();$('product-dialog').showModal()}});
function wa(p){return 'https://wa.me/573007252054?text='+encodeURIComponent('Hola, me interesa '+p.name+' (referencia '+p.ref+'). ¿Qué tallas y colores tienen disponibles?')}
function draw(){var p=cur;
 $('product-dialog').setAttribute('aria-label',p.name);
 $('product-body').innerHTML='<div><img id="product-main-image" src="'+p.imgs[0]+'" alt="'+esc(p.name)+' · Referencia '+p.ref+'"><div id="product-thumbs">'+p.imgs.map(function(s,i){return '<button type="button" data-s="'+s+'" aria-label="Ver fotografía '+(i+1)+'"><img src="'+s+'" alt=""></button>'}).join('')+'</div></div>'+
 '<div class="product-info"><p class="section-index">'+p.type+' / REF. '+p.ref+'</p><h2>'+esc(p.name)+'</h2><p class="price">'+money(p.price)+(p.price?' <small>COP</small>':'')+'</p><p style="margin:0">Color: '+esc(p.color)+'</p>'+
 (p.price?'<p class="label">Talla</p><div class="sizes">'+sizesFor(p).map(function(z){return '<button type="button" class="sz" aria-pressed="false">'+z+'</button>'}).join('')+'</div><p id="szErr" hidden style="color:#b3261e;margin:8px 0 0">Elige una talla para continuar.</p>'+
 '<div class="buy-row"><div class="qty"><button type="button" data-q="-1" aria-label="Menos">−</button><span id="qn">1</span><button type="button" data-q="1" aria-label="Más">+</button></div><button type="button" class="catalog-cta" id="add">Agregar a la bolsa</button></div>':'')+
 '<p class="availability-note">Envíos a toda Colombia desde $12.000. Gratis en compras desde $300.000 o si recoges en Guatapé.</p><a class="wa-link" href="'+wa(p)+'" target="_blank" rel="noopener">Consultar por WhatsApp ↗</a></div>'}
$('product-dialog').addEventListener('click',function(e){var t=e.target,b=t.closest('button');
 if(t===this||(b&&b.classList.contains('product-close'))){this.close();return}
 if(!b)return;
 if(b.dataset.s)$('product-main-image').src=b.dataset.s;
 if(b.classList.contains('sz')){size=b.textContent;document.querySelectorAll('.sz').forEach(function(x){x.setAttribute('aria-pressed',x===b)});$('szErr').hidden=true}
 if(b.dataset.q){qty=Math.max(1,qty+ +b.dataset.q);$('qn').textContent=qty}
 if(b.id==='add'){if(!size){$('szErr').hidden=false;return}addToBag(cur,size,qty);this.close()}});
render();
})();
