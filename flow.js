const $=s=>document.querySelector(s),id=document.body.dataset.id,f=pages[id],m=catalog.find(x=>x.id===f?.m)
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('đ','d').trim()
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('**','').trim()
const ref=t=>esc(t).replace(/\b(F\d\d)(?:\.([AE]\d+))?\b/g,(s,fn,k)=>pages[fn]&&(!k||pages[fn].codes.some(c=>c.k===k))?`<a href="${fn}.html${k?'#'+k:''}">${s}</a>`:s).replaceAll('\n','<br>')
const db=[]
for(const u of catalog){
db.push([u.id,u.name,u.id+'.html'])
for(const n of u.fs){
let a=pages[n]
db.push([n,a.name,n+'.html'])
for(let c of a.codes)db.push([c.code,c.t,n+'.html#'+c.k,c.body])
}}
const input=$('input'),hits=$('#hits')
function search(){
let q=norm(input.value)
let r=db.filter(([k,t,l,b])=>norm(k+' '+t+' '+(b||'')).includes(q)).sort((x,y)=>Number(norm(y[0]).startsWith(q))-Number(norm(x[0]).startsWith(q)))
hits.hidden=false;hits.innerHTML=r.length?r.map(([k,t,l])=>`<a href="${l}"><b>${k}</b> ${esc(t)}</a>`).join(''):'<p>Không tìm thấy luồng phù hợp.</p>';hits.scrollTop=0
}
input.oninput=input.onfocus=search
input.onkeydown=e=>{if(e.key==='Escape')hits.hidden=true;if(e.key==='Enter')hits.querySelector('a')?.click()}
document.addEventListener('click',e=>{if(!e.target.closest('.find')||e.target.closest('#hits a'))hits.hidden=true})
function home(){
const journeys=[
['Nhận hàng',['27 Lập phiếu','28 Nhập kho','19 Quản lý lô','22 Xếp FEFO']],
['Bán tại quầy',['40 Chọn món','41 Tạo Nháp','42 Kiểm đơn','44 Chốt & giữ','49 Hàng chờ']],
['Bếp tiếp nhận',['50 Kiểm lại','31 Ghi xuất','51 Hoàn thành']],
['Kiểm kê',['36 Mở phiên','37 Đếm','38 Đối chiếu','39 Duyệt','60 Cảnh báo']]]
$('main').innerHTML=`<div class="home"><div class="eyebrow">AIMS &nbsp; / &nbsp; SƠ ĐỒ TÍCH HỢP</div><div class="title"><h1>Luồng nghiệp vụ AIMS</h1><a class="cta" href="overview.html">Mở sơ đồ Archify &nbsp; ↗</a></div>
<p class="stats">10 module &nbsp; · &nbsp; 62 sơ đồ chức năng &nbsp; · &nbsp; 406 nhánh thay thế &nbsp; · &nbsp; 287 ngoại lệ</p>
<div class="journeys">${journeys.map(([t,seq])=>`<div><strong>${t}</strong><section>${seq.map(v=>`<a href="F${v.slice(0,2)}.html">${v.slice(3)} <small>F${v.slice(0,2)}</small></a>`).join('<em>→</em>')}</section></div>`).join('')}</div>
<h2>Chọn module hoặc chức năng</h2><div class="grid">${catalog.map(u=>`<article><a class="mod" href="${u.id}.html"><b>${u.id}</b> ${u.name} <span>↗</span></a>${u.fs.map(n=>`<a class="row" href="${n}.html"><b>${n}</b> ${esc(pages[n].name)} <small>${pages[n].nA+pages[n].nE} nhánh</small></a>`).join('')}</article>`).join('')}</div>
<footer>UC Detail hiện hành · 27.12.2026 &nbsp; / &nbsp; Kiến trúc v0.12 · mục 4.1 · Một nhà hàng, một kho bếp</footer></div>`
}

function reader(){
let html='',doc,zoom=1,chosen=''
let choice=(c,j)=>`<a class="item ${c.k[0]}" href="#${c.k}${j===c.froms[0]?'':'b'+j}"><b>${c.k}</b><span>${esc(c.t)}</span></a>`
for(let [i,s] of f.steps.entries()){
html+=`<a class="item step" href="#${s.b}"><b>${i+1}</b>${esc(s.label)}</a>`
for(let c of f.codes.filter(c=>c.froms.includes(i+1)))html+=choice(c,i+1)
}
$('main').innerHTML=`<div class="atlas"><aside><a class="back" href="${m.id}.html">← ${m.id} · ${m.name}</a>
<div class="intro">${f.steps.length} bước · ${f.nA} thay thế · ${f.nE} ngoại lệ</div>${html}</aside>
<section class="desk"><div class="topline"><h1><a href="${m.id}.html">${m.id}</a> / ${id} · ${esc(f.name)}</h1>
<div class="zoom"><button id="less" aria-label="Thu nhỏ">−</button><button id="scale" title="Vừa chiều ngang">100%</button><button id="plus" aria-label="Phóng to">+</button><a class="open" href="${f.key}.html">Archify ↗</a></div></div>
<div class="help"><span>Đọc từ trên xuống. Các ô cùng số ở cột trái thuộc một bước. Bấm vào nhánh để xem chi tiết.</span><a href="UC-${id}.html">UC Detail ↗</a></div>
<div class="board"><iframe title="Workflow Archify ${id}"></iframe></div>
<div id="notes" hidden></div></section></div>`
let frame=$('iframe'),board=$('.board'),notes=$('#notes')
function resize(){
let w=Math.round(Math.max(board.clientWidth-2,845)*zoom);frame.style.width=w+'px';frame.height=Math.ceil(f.h*w/f.w)+2;$('#scale').textContent=Math.round(zoom*100)+'%'
}
function pick(k){
let key=k.replace(/(?:do|end)$/,'').replace(/g\d+$/,'')
let [short,j]=key.split('b'),c=f.codes.find(c=>c.k===short)
let link=c&&Number(j)===c.froms[0]?short:key
if(location.hash==='#'+link)move();else location.hash=link
}
function closeNotes(){notes.hidden=true;history.replaceState(null,'',location.pathname+location.search);clear()}
function clear(){
doc.querySelectorAll('.here,.dim,.src').forEach(x=>x.classList.remove('here','dim','src'))
document.querySelectorAll('aside .active').forEach(a=>a.classList.remove('active'))
}
function move(){
if(!doc)return
clear()
let key=location.hash.slice(1),[k,b]=key.split('b'),c=f.codes.find(c=>c.k===k),n=c?(c.froms.includes(+b)?+b:c.froms[0]):Number(k.slice(1)),step=f.steps[n-1]
if(!step){notes.hidden=true;chosen='';return}
let target=c?k+'b'+n:'s'+n,svg=doc.querySelector('svg'),node=doc.getElementById('node-'+target)
if(!node)return
chosen=key
let path=[target],q=target
if(c){
path.push(target+'do',target+'end')
while(!q.startsWith('s')){
let e=svg.querySelector('path[data-edge-to="'+q+'"]')
if(!e)break
q=e.dataset.edgeFrom;path.push(q)
}
}
let marks=Array.from(svg.querySelectorAll('g[data-node-id]'))
for(let g of marks){
let name=g.dataset.nodeId
if(path.includes(name)||(!c&&name.split('g')[0]===target))g.classList.add(name.startsWith('s')?'src':'here')
else if(c&&name.includes('b'+n)&&!name.startsWith('s'))g.classList.add('dim')
}
for(let e of svg.querySelectorAll('path[data-edge-from]'))if(path.includes(e.dataset.edgeFrom)&&path.includes(e.dataset.edgeTo))e.classList.add('here')
let item=document.querySelector('aside [href="#'+key+'"]')
if(item){
item.classList.add('active')
let nav=$('aside')
if(innerWidth>850)nav.scrollTop=item.offsetTop-nav.clientHeight*.4
else nav.scrollLeft=item.offsetLeft-12
}
let warn=c&&['F21.A10','F30.A3','F39.A10'].includes(c.code)
let nested=c&&['A10','E9','E10','E11','E12'].includes(k)&&id==='F03'
let explicit=c&&(new RegExp('(^|[^.\\w])(?:'+id+'[.])?'+k+'(?![0-9])').test(step.t)||new RegExp('(?:tại|ở|sau|thay cho) bước '+n+'(?![0-9])','i').test(c.t+' '+c.body))
let why=nested?'Điểm rẽ trong thao tác hỗ trợ A9.':explicit?'UC nêu trực tiếp bước hoặc mã nhánh.':'Điểm nối được suy ra từ thao tác và điều kiện trong UC.'
if(c&&['F03.A8','F03.A13','F21.A2','F53.A1'].includes(c.code)&&n===1)why='Lối vào riêng. Đặt cạnh bước mở chức năng để tra cứu, không yêu cầu thực hiện thao tác chính trước.'
let source=c?' · dòng '+c.ln:' · dòng '+step.ln
notes.innerHTML=`<div class="nhead"><strong>${c?c.code+' · '+esc(c.t):'Bước '+n+' · '+esc(step.label)}</strong><button id="close" aria-label="Đóng chi tiết">×</button></div>
<div class="body">${c?`<div class="jump">Rẽ từ ${c.froms.map(v=>`<a href="#s${v}">Bước ${v} · ${f.steps[v-1].label}</a>`).join(' hoặc ')}${nested?' qua <a href="#A9">F03.A9</a>':''} &nbsp; · &nbsp; ${esc(c.role)}</div><p>${ref(c.body)}</p>`:`<p>${ref(step.t)}</p><div class="jump">${f.codes.filter(c=>c.froms.includes(n)).map(c=>`<a href="#${c.k}${n===c.froms[0]?'':'b'+n}">${c.k}</a>`).join(' ')}</div>`}
${warn?'<p class="warn"><b>Cần xác minh</b> · Ai được tái phân bổ giữ riêng ngoài F50? Dự thảo Phase 3A, DC-INV-11 dòng 695 nêu nhân viên kho hoặc quản lý dùng phiên cá nhân. UC đích chưa chốt quyền này.</p>':''}
<div class="srcnote"><a href="UC-${id}.html#${k}">${m.file}${source} ↗</a> · ${m.id} · ${esc(m.owner)}${c?" · "+why:""}</div></div>`
notes.hidden=false;$('#close').onclick=closeNotes
resize()
let rect=node.getBoundingClientRect(),start=doc.getElementById('node-'+q)?.getBoundingClientRect()||rect
let center=rect.top+rect.height/2
if(Math.abs(start.top-rect.top)<board.clientHeight-110)center=(rect.top+start.top+rect.height)/2
board.scrollTop=center-board.clientHeight/2
board.scrollLeft=board.clientWidth<530&&c?Math.max(0,(rect.right+start.left-board.clientWidth)/2):rect.x+rect.width/2-board.clientWidth*.42
}
frame.onload=()=>{
doc=frame.contentDocument
if(!doc.querySelector('svg'))return
doc.addEventListener('click',e=>{let g=e.target.closest('[data-node-id]');if(g)pick(g.dataset.nodeId);else if(e.target.closest('[data-edge-to]'))pick(e.target.closest('[data-edge-to]').dataset.edgeTo)})
doc.addEventListener('keydown',e=>{if(e.key==='Escape')closeNotes();if(['Enter',' '].includes(e.key)&&e.target.dataset.nodeId){e.preventDefault();pick(e.target.dataset.nodeId)}})
resize();move()
}
frame.srcdoc=`<!doctype html><html lang="vi" data-motion="still" data-theme="light"><meta charset="utf-8"><link rel="stylesheet" href="archify.css"><style>
html,body,.diagram-container{margin:0!important;padding:0!important;width:100%!important;min-width:0!important;max-width:none!important;height:auto!important;overflow:hidden!important;background:white!important;display:block!important;border:none!important}
svg[data-layout-contract]{display:block!important;width:100%!important;max-width:none!important;height:auto!important;max-height:none!important}
g[data-node-id]{cursor:pointer}g[data-node-id].dim{opacity:.58!important}
g[data-node-id]:is(:hover,.here,.src)>rect:not(.c-mask){stroke-width:3px!important;stroke:#007b6b!important}
g[data-node-id].src>rect:not(.c-mask){fill:#d6edff!important;stroke:#165daf!important}
g[data-node-kind=security].here>rect:not(.c-mask){stroke:#bf2642!important;fill:#fff1ef!important}
path.here{stroke-width:3px!important;stroke:#0a8b82!important}
</style><body><div class="diagram-container" data-detail-level="read">${$('#native').innerHTML}</div></body></html>`
function setZoom(v){
let pos=(board.scrollTop+board.clientHeight/2)/frame.offsetHeight;zoom=Math.min(2.3,Math.max(.6,v));resize();if(chosen)move();else board.scrollTop=pos*frame.offsetHeight-board.clientHeight/2
}
$('#less').onclick=()=>setZoom(zoom-.15);$('#plus').onclick=()=>setZoom(zoom+.15);$('#scale').onclick=()=>setZoom(1)
window.addEventListener('resize',resize);window.addEventListener('hashchange',move);window.addEventListener('keydown',e=>{if(e.key==='Escape')closeNotes()})
document.addEventListener('click',e=>{if(e.target.closest('a')?.getAttribute('href')===location.hash)move()})
resize()
}
if(f)reader();else home()

