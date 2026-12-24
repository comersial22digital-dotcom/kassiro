'use strict';
const KEY='kassiro-web-tutorial-v1';
const CATEGORIES=['Makanan','Minuman','Lainnya'];
const SAMPLE=[
 ['Nasi goreng',15000,'Makanan'],['Mie goreng',12000,'Makanan'],['Kwetiau goreng',12000,'Makanan'],
 ['Sate ayam',18000,'Makanan'],['Sop buntut',17000,'Makanan'],['Gulai sapi',20000,'Makanan'],
 ['Es teh manis',4000,'Minuman'],['Jus alpukat',10000,'Minuman'],['Jus mangga',6000,'Minuman'],
 ['Kopi hitam',5000,'Minuman'],['Es jeruk',7000,'Minuman'],['Air mineral',3000,'Minuman']
];
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=v=>'Rp'+Number(v).toLocaleString('id-ID');
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const sampleProducts=()=>SAMPLE.map(([name,price,category])=>({id:uid(),name,price,category}));
const defaults=()=>({products:sampleProducts(),cart:[],sales:[],store:{name:'Warung KASSIRO',address:'',paper:58}});
let storageOk=true;
function read(){try{const raw=localStorage.getItem(KEY);if(raw){const x=JSON.parse(raw);if(Array.isArray(x.products)&&Array.isArray(x.cart)&&Array.isArray(x.sales)&&x.store)return x}}catch(e){storageOk=false}return defaults()}
let state=read(), tab='cashier', category='Semua', search='', historyDate='', toastTimer, modalType='', receiptSale=null;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOk=true;return true}catch(e){storageOk=false;toast('Penyimpanan browser tidak tersedia. Data hanya untuk sesi ini.');return false}}
function toast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2600)}
function total(){return state.cart.reduce((sum,x)=>sum+x.price*x.qty,0)}
function count(){return state.cart.reduce((sum,x)=>sum+x.qty,0)}
function qty(id){return state.cart.find(x=>x.id===id)?.qty||0}
function tzDate(value=new Date()){const pieces=new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Jakarta'}).formatToParts(new Date(value));const p=Object.fromEntries(pieces.map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day}
function dateText(value){return new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'}).format(new Date(value))}
function changeTab(next){tab=next;search='';category='Semua';document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===tab);b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false')});render();window.scrollTo(0,0)}
function searchBox(placeholder='Cari nama menu…'){return '<label class="search"><input type="search" id="search" placeholder="'+esc(placeholder)+'" aria-label="'+esc(placeholder)+'" value="'+esc(search)+'"></label>'}
function render(){
 const app=$('#app');
 if(tab==='cashier'){app.innerHTML='<div class="cashier-layout"><section><div class="section-top"><div><p class="shop">'+esc(state.store.name||'Nama toko belum diatur')+'</p><h1>Kasir</h1><p class="sub">Sentuh kotak menu untuk menambah pesanan.</p></div><button class="outline" data-tab="menu">+ Menu</button></div><div class="toolbar">'+searchBox()+'</div><div class="filters" id="filters"></div><div id="catalog"></div></section><aside id="cart-panel" class="cart-panel" aria-label="Daftar pembelian"></aside></div>';renderCatalog();renderCart()}
 else if(tab==='menu'){app.innerHTML='<section class="menu-layout"><div class="section-top"><div><p class="shop">KASSIRO</p><h1>Kelola menu</h1><p class="sub" id="menu-count"></p></div><div class="button-row"><button class="primary" data-action="add-product">+ Tambah menu</button></div></div><div class="toolbar">'+searchBox()+'</div><div id="menu-list"></div></section>';renderMenuList()}
 else if(tab==='history'){renderHistory()}
 else{renderSettings()}
 const field=$('#search');if(field)field.addEventListener('input',e=>{search=e.target.value;if(tab==='cashier')renderCatalog();else renderMenuList()});
}
function filtered(){const query=search.trim().toLowerCase();return state.products.filter(p=>(!query||p.name.toLowerCase().includes(query)||p.category.toLowerCase().includes(query)))}
function renderCatalog(){
 const groups=['Semua',...CATEGORIES.filter(c=>state.products.some(p=>p.category===c))];
 $('#filters').innerHTML=groups.map(c=>'<button class="'+(category===c?'active':'')+'" data-category="'+esc(c)+'">'+esc(c)+'</button>').join('');
 const products=filtered().filter(p=>category==='Semua'||p.category===category);
 if(!state.products.length){$('#catalog').innerHTML='<div class="empty"><h2>Belum ada menu</h2><p>Tambahkan produk dan harga sendiri, atau gunakan menu contoh untuk tutorial.</p><div class="button-row" style="justify-content:center"><button class="primary" data-action="add-product">+ Tambah menu pertama</button><button data-action="load-sample">Muat menu contoh</button></div></div>';return}
 if(!products.length){$('#catalog').innerHTML='<div class="empty"><h2>Menu tidak ditemukan</h2><p>Coba kata pencarian atau kategori lain.</p><button data-action="clear-search">Tampilkan semua</button></div>';return}
 $('#catalog').innerHTML=CATEGORIES.map(c=>{const items=products.filter(p=>p.category===c);return items.length?'<section class="category"><div class="category-heading"><h2>'+esc(c)+'</h2><span>'+items.length+' menu</span></div><div class="tiles">'+items.map(p=>{const n=qty(p.id);return '<button class="tile '+(n?'selected':'')+'" data-add="'+esc(p.id)+'" aria-label="'+esc(p.name+', '+rp(p.price)+', dipilih '+n+'. Ketuk untuk tambah')+'"><span class="plus-mark" aria-hidden="true">+</span><span class="product-name">'+esc(p.name)+'</span><span class="price">'+rp(p.price)+'</span><span class="quantity">'+(n?'Dipilih ×'+n:'&nbsp;')+'</span></button>'}).join('')+'</div></section>':''}).join('');
}
function renderCart(){
 const panel=$('#cart-panel');if(!panel)return;
 panel.innerHTML='<div class="cart-top"><h2>Daftar pembelian</h2><span class="cart-count">'+count()+' item</span></div><div class="cart-items">'+(state.cart.length?state.cart.slice().reverse().map(x=>'<div class="orderline"><div class="order-name">'+x.qty+' × '+esc(x.name)+'<small>'+rp(x.price)+' / item</small></div><span class="order-price">'+rp(x.price*x.qty)+'</span></div>').join(''):'<div class="cart-empty"><div class="bag" aria-hidden="true"></div><strong>Belum ada pesanan</strong>Belum ada item dipilih.</div>')+'</div><div class="cart-total"><div class="total-row"><span>Total pembelian</span><strong>'+rp(total())+'</strong></div><div class="cart-actions"><button data-action="view-order">Lihat pesanan</button><button class="primary" data-action="checkout" '+(!count()?'disabled':'')+'>Simpan &amp; cetak</button></div><p class="footnote">Transaksi demo • Tidak terhubung ke APK asli</p></div>';
}
function addItem(id){const p=state.products.find(x=>x.id===id);if(!p)return;const found=state.cart.find(x=>x.id===id);if(found){if(found.qty>=999){toast('Jumlah maksimal 999 per menu.');return}found.qty++;state.cart=state.cart.filter(x=>x!==found);state.cart.push(found)}else state.cart.push({...p,qty:1});save();renderCatalog();renderCart()}
function setQty(id,value){const x=state.cart.find(x=>x.id===id);if(!x)return;const n=Number(value);if(!Number.isInteger(n)||n<0||n>999){toast('Masukkan jumlah 0–999.');return false}if(!n)state.cart=state.cart.filter(x=>x.id!==id);else x.qty=n;save();if(tab==='cashier'){renderCatalog();renderCart()}return true}
function renderMenuList(){const products=filtered();$('#menu-count').textContent=state.products.length+' menu tersimpan';$('#menu-list').innerHTML=(state.products.length?'<div class="button-row" style="justify-content:space-between;margin-bottom:12px"><span class="count">'+products.length+' ditampilkan</span><button class="text-button danger" data-action="clear-menu">Kosongkan semua menu</button></div>':'')+(products.length?'<div class="list">'+products.map(p=>'<article class="list-card"><div class="list-main"><strong>'+esc(p.name)+'</strong><small>'+esc(p.category)+' · '+rp(p.price)+'</small></div><div class="button-row"><button data-edit="'+esc(p.id)+'">Ubah</button><button class="danger" data-delete="'+esc(p.id)+'">Hapus</button></div></article>').join('')+'</div>':'<div class="empty"><h2>'+(state.products.length?'Menu tidak ditemukan':'Belum ada menu')+'</h2><p>'+(state.products.length?'Coba pencarian lain.':'Tambahkan menu makanan atau minuman.')+'</p>'+(state.products.length?'':'<button data-action="load-sample">Muat menu contoh</button>')+'</div>')}
function showModal(title,html,type=''){modalType=type;$('#modal-title').textContent=title;$('#modal-body').innerHTML=html;if(!$('#modal').open)$('#modal').showModal()}
function closeModal(){if($('#modal').open)$('#modal').close();modalType=''}
function editProduct(id){const p=state.products.find(x=>x.id===id);showModal(p?'Ubah menu':'Tambah menu','<form id="product-form"><label class="field"><span>Nama menu</span><input name="name" required maxlength="100" placeholder="Contoh: Nasi goreng" value="'+esc(p?.name||'')+'"></label><label class="field"><span>Kategori</span><select name="category">'+CATEGORIES.map(c=>'<option '+(c===(p?.category||'Makanan')?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select></label><label class="field"><span>Harga (Rp)</span><input type="number" inputmode="numeric" min="0" max="2147483647" step="1" required name="price" placeholder="12000" value="'+(p?p.price:'')+'"></label><div class="modal-actions"><button type="button" data-action="close">Batal</button><button type="submit" class="primary">Simpan</button></div></form>','product');$('#product-form').addEventListener('submit',e=>{e.preventDefault();const data=new FormData(e.target),name=String(data.get('name')).trim(),price=Number(data.get('price')),cat=String(data.get('category'));if(!name||!Number.isSafeInteger(price)||price<0||price>2147483647||!CATEGORIES.includes(cat)){toast('Isi nama dan harga yang valid.');return}if(p){Object.assign(p,{name,price,category:cat});state.cart=state.cart.filter(x=>x.id!==p.id)}else state.products.push({id:uid(),name,price,category:cat});save();closeModal();render();toast(p?'Menu berhasil diubah.':'Menu berhasil ditambahkan.')})}
function confirmAction(title,message,label,action){showModal(title,'<p class="muted">'+esc(message)+'</p><div class="modal-actions"><button data-action="close">Batal</button><button id="confirm-ok" class="primary">'+esc(label)+'</button></div>','confirm');$('#confirm-ok').addEventListener('click',()=>{closeModal();action()},{once:true})}
function viewOrder(){
 showModal('Pesanan','<div id="order-detail"></div>','order');renderOrderDetail()
}
function renderOrderDetail(){
 const el=$('#order-detail');if(!el)return;
 el.innerHTML=(state.cart.length?'<div class="order-detail">'+state.cart.map(x=>'<div class="detail-line"><div class="detail-title"><strong>'+esc(x.name)+'</strong><b>'+rp(x.qty*x.price)+'</b></div><div class="muted">'+rp(x.price)+' × '+x.qty+'</div><div class="controls"><button data-qty-id="'+esc(x.id)+'" data-delta="-1" aria-label="Kurangi '+esc(x.name)+'">−</button><input type="number" min="0" max="999" inputmode="numeric" data-quantity="'+esc(x.id)+'" aria-label="Jumlah '+esc(x.name)+'" value="'+x.qty+'"><button data-qty-id="'+esc(x.id)+'" data-delta="1" aria-label="Tambah '+esc(x.name)+'">+</button><button class="danger" data-remove="'+esc(x.id)+'">Hapus</button></div></div>').join('')+'</div><div class="divider"></div><div class="total-row"><span>'+count()+' item · Total</span><strong>'+rp(total())+'</strong></div><div class="modal-actions"><button class="danger" data-action="clear-cart">Kosongkan</button><button data-action="save-only">Simpan tanpa cetak</button></div><div class="modal-actions"><button data-action="close">Tambah item</button><button class="primary" data-action="checkout">Simpan &amp; cetak</button></div>':'<div class="empty"><h2>Belum ada pesanan</h2><p>Sentuh menu di halaman Kasir.</p><button data-action="close">Tambah item</button></div>');
}
function checkout(print){
 if(!count()){toast('Pilih menu terlebih dahulu.');return}
 showModal('Selesaikan penjualan','<div class="inline-note">'+count()+' item · <strong>'+rp(total())+'</strong></div><p class="muted">Simpan transaksi '+(print?'dan lihat pratinjau struk?':'tanpa cetak?')+'</p><div class="modal-actions"><button data-action="close">Batal</button><button class="primary" id="checkout-confirm">'+(print?'Simpan &amp; cetak':'Simpan')+'</button></div>','checkout');
 $('#checkout-confirm').addEventListener('click',()=>{if(!count())return;const sale={id:'TRX-'+(state.sales.length+1).toString().padStart(4,'0'),timestamp:new Date().toISOString(),items:state.cart.map(x=>({name:x.name,price:x.price,qty:x.qty})),total:total(),store:{...state.store}};state.sales.unshift(sale);state.cart=[];save();closeModal();changeTab('cashier');toast('Penjualan tersimpan.');if(print)showReceipt(sale)},{once:true});
}
function receiptHTML(sale){
 const paper=sale.store?.paper===80?80:58;
 return '<div class="receipt" style="width:'+(paper===80?'300':'224')+'px"><h3>'+esc(sale.store?.name||'KASSIRO')+'</h3>'+(sale.store?.address?'<p class="center">'+esc(sale.store.address)+'</p>':'')+'<div class="dash"></div><p>'+esc(sale.id)+'</p><p>'+esc(dateText(sale.timestamp))+' WIB</p><div class="dash"></div>'+sale.items.map(x=>'<p>'+esc(x.name)+'</p><div class="receipt-row detail"><span>'+x.qty+' × '+rp(x.price)+'</span><span>'+rp(x.price*x.qty)+'</span></div>').join('')+'<div class="dash"></div><div class="receipt-row receipt-total"><span>TOTAL</span><span>'+rp(sale.total)+'</span></div><p class="center" style="margin-top:12px">Terima kasih!</p><p class="demo-watermark">STRUK DEMO • KASSIRO</p></div>'
}
function showReceipt(sale){receiptSale=sale;showModal('Pratinjau struk','<div class="inline-note">Simulasi cetak pada kertas '+(sale.store?.paper||58)+' mm. Browser akan membuka dialog cetak atau simpan PDF.</div><div class="receipt-wrap">'+receiptHTML(sale)+'</div><div class="modal-actions"><button data-action="close">Tutup</button><button class="primary" data-action="print">Cetak struk</button></div>','receipt')}
function printReceipt(){if(!receiptSale)return;$('#print-area').innerHTML=receiptHTML(receiptSale);let style=$('#print-page');if(!style){style=document.createElement('style');style.id='print-page';document.head.append(style)}style.textContent='@page { size: '+(receiptSale.store?.paper===80?'80':'58')+'mm auto; margin: 3mm; }';window.print()}
function renderHistory(){
 const sales=state.sales.filter(x=>!historyDate||tzDate(x.timestamp)===historyDate);
 const items=sales.reduce((a,x)=>a+x.items.reduce((b,y)=>b+y.qty,0),0);
 $('#app').innerHTML='<section class="menu-layout"><div class="section-top"><div><p class="shop">KASSIRO</p><h1>Riwayat penjualan</h1><p class="sub">Catatan transaksi yang sudah disimpan.</p></div></div><div class="stats"><div class="stat"><span>Total penjualan</span><strong>'+rp(sales.reduce((a,x)=>a+x.total,0))+'</strong></div><div class="stat"><span>Transaksi · Item terjual</span><strong>'+sales.length+' · '+items+'</strong></div></div><div class="toolbar"><input type="date" id="history-date" aria-label="Filter tanggal" value="'+esc(historyDate)+'"><button data-action="history-all">Semua tanggal</button></div>'+(sales.length?'<div class="list">'+sales.map(x=>'<article class="list-card"><div class="list-main"><strong>'+esc(x.id)+' · '+rp(x.total)+'</strong><small>'+esc(dateText(x.timestamp))+' WIB · '+x.items.reduce((t,y)=>t+y.qty,0)+' item</small></div><button data-receipt="'+esc(x.id)+'">Lihat struk</button></article>').join('')+'</div>':'<div class="empty"><h2>Belum ada transaksi</h2><p>Penjualan yang disimpan dari halaman Kasir akan muncul di sini.</p><button class="primary" data-tab="cashier">Kembali ke Kasir</button></div>')+'</section>';
 $('#history-date').addEventListener('change',e=>{historyDate=e.target.value;renderHistory()})
}
function renderSettings(){
 $('#app').innerHTML='<section class="settings"><div class="section-top"><div><p class="shop">KASSIRO</p><h1>Pengaturan</h1><p class="sub">Atur identitas toko dan format struk.</p></div></div><div class="setting-card"><h2>Identitas toko</h2><form id="store-form"><label class="field"><span>Nama toko</span><input name="name" maxlength="100" placeholder="Nama toko" value="'+esc(state.store.name)+'"></label><label class="field"><span>Alamat</span><input name="address" maxlength="150" placeholder="Alamat toko (opsional)" value="'+esc(state.store.address)+'"></label><label class="field"><span>Lebar kertas struk</span><select name="paper"><option value="58" '+(state.store.paper===58?'selected':'')+'>58 mm</option><option value="80" '+(state.store.paper===80?'selected':'')+'>80 mm</option></select></label><button class="primary" type="submit">Simpan pengaturan</button></form></div><div class="setting-card"><h2>Printer</h2><p>Versi web menggunakan dialog cetak browser. Koneksi langsung Bluetooth ke printer kasir tersedia melalui APK Android, bukan demo web ini.</p><button data-action="test-receipt">Coba struk contoh</button></div><div class="setting-card"><h2>Data tutorial</h2><p>Data contoh dan perubahan disimpan di browser ini. Tidak ada lisensi, sinkronisasi, atau akses ke data pelanggan asli.</p><div class="button-row"><button data-action="reset-demo">Reset data contoh</button><button class="danger" data-action="empty-demo">Mulai dari kosong</button></div></div></section>';
 $('#store-form').addEventListener('submit',e=>{e.preventDefault();const f=new FormData(e.target);state.store={name:String(f.get('name')).trim(),address:String(f.get('address')).trim(),paper:Number(f.get('paper'))===80?80:58};save();toast('Pengaturan tersimpan.')})
}
function help(){showModal('Panduan KASSIRO','<ol class="guide-list"><li><strong>Menu:</strong> tambahkan nama, kategori, dan harga jual.</li><li><strong>Kasir:</strong> sentuh kotak produk untuk memasukkannya ke pesanan.</li><li><strong>Lihat pesanan:</strong> ubah jumlah dengan tombol +, −, atau ketik angka.</li><li><strong>Simpan &amp; cetak:</strong> konfirmasi transaksi, lalu lihat struk.</li><li><strong>Riwayat:</strong> buka transaksi dan cetak ulang struk.</li><li><strong>Atur:</strong> ubah nama toko, lebar kertas, atau mulai dari data kosong.</li></ol><div class="inline-note">Ini demo web tanpa aktivasi lisensi. Data contoh hanya tersimpan di browser ini; pencetakan Bluetooth langsung diuji di APK Android.</div><button class="primary" data-action="close" style="width:100%">Mulai tutorial</button>','help')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.tab){closeModal();changeTab(b.dataset.tab);return}
 if(b.dataset.category){category=b.dataset.category;renderCatalog();return}
 if(b.dataset.add){addItem(b.dataset.add);return}
 if(b.dataset.edit){editProduct(b.dataset.edit);return}
 if(b.dataset.delete){const p=state.products.find(x=>x.id===b.dataset.delete);if(p)confirmAction('Hapus menu?','Hapus '+p.name+'? Riwayat penjualan tetap tersimpan.','Hapus',()=>{state.products=state.products.filter(x=>x.id!==p.id);state.cart=state.cart.filter(x=>x.id!==p.id);save();render();toast('Menu dihapus.')});return}
 if(b.dataset.qtyId){const x=state.cart.find(x=>x.id===b.dataset.qtyId);if(x&&setQty(x.id,x.qty+Number(b.dataset.delta)))renderOrderDetail();return}
 if(b.dataset.remove){setQty(b.dataset.remove,0);renderOrderDetail();return}
 if(b.dataset.receipt){const sale=state.sales.find(x=>x.id===b.dataset.receipt);if(sale)showReceipt(sale);return}
 switch(b.dataset.action){
 case 'help':help();break;case 'close':closeModal();break;
 case 'add-product':editProduct();break;
 case 'view-order':viewOrder();break;
 case 'checkout':checkout(true);break;
 case 'save-only':checkout(false);break;
 case 'print':printReceipt();break;
 case 'clear-search':search='';category='Semua';render();break;
 case 'load-sample':if(!state.products.length){state.products=sampleProducts();save();render();toast('Menu contoh dimuat.')}break;
 case 'clear-menu':confirmAction('Kosongkan semua menu?',state.products.length+' menu dan pesanan yang belum disimpan akan dihapus. Riwayat tetap tersimpan.','Kosongkan',()=>{state.products=[];state.cart=[];save();render();toast('Daftar menu kosong.')});break;
 case 'clear-cart':confirmAction('Kosongkan pesanan?','Semua item pesanan ini akan dihapus. Riwayat tidak berubah.','Kosongkan',()=>{state.cart=[];save();render();toast('Pesanan dikosongkan.')});break;
 case 'history-all':historyDate='';renderHistory();break;
 case 'test-receipt':showReceipt({id:'CONTOH-0001',timestamp:new Date().toISOString(),items:[{name:'Sate ayam',qty:2,price:18000},{name:'Es teh manis',qty:2,price:4000}],total:44000,store:{...state.store}});break;
 case 'reset-demo':confirmAction('Reset data contoh?','Pengaturan, menu, pesanan, dan riwayat demo di browser ini akan direset.','Reset',()=>{state=defaults();save();changeTab('cashier');toast('Data demo direset.')});break;
 case 'empty-demo':confirmAction('Mulai dari kosong?','Semua menu dan riwayat demo di browser ini akan dihapus.','Mulai kosong',()=>{state={products:[],cart:[],sales:[],store:{name:'',address:'',paper:58}};save();changeTab('cashier');toast('Demo siap dengan data kosong.')});break;
 }
});
document.addEventListener('change',e=>{if(e.target.dataset.quantity){const id=e.target.dataset.quantity;if(setQty(id,e.target.value))renderOrderDetail();else e.target.value=qty(id)}});
$('#modal').addEventListener('click',e=>{if(e.target===$('#modal')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
$('#modal').addEventListener('close',()=>{modalType=''});
render();if(!storageOk)toast('Penyimpanan browser tidak tersedia. Data hanya untuk sesi ini.');
