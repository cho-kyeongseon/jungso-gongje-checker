// 화면의 서식(HTML)을 글자가 살아 있는 A4 PDF로 만든다. 외부 라이브러리 없음. 글꼴은 font.js에서 읽는다.
window.sheetPDF=(()=>{
const geo=(w,h,m,W)=>({w,h,m,W,k:(w-m*2)/W,ph:(h-m*2)/((w-m*2)/W)}),TALL=geo(595.28,841.89,34,703),WIDE=geo(841.89,595.28,26,1160);
let font;
const add=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(Error('font'));document.head.append(s)});
const pipe=async(b,t)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
async function load(){if(font)return font;if(!window.KRF)await add('font.js');
 const raw=await pipe(Uint8Array.from(atob(window.KRF),c=>c.charCodeAt(0)),new DecompressionStream('gzip'));delete window.KRF;
 const d=new DataView(raw.buffer),T={};for(let i=0;i<d.getUint16(4);i++){const o=12+i*16;T[String.fromCharCode(...raw.subarray(o,o+4))]=[d.getUint32(o+8),d.getUint32(o+12)]}
 const n=d.getUint16(T.maxp[0]+4),nh=d.getUint16(T.hhea[0]+34),long=d.getInt16(T.head[0]+50),loca=i=>long?d.getUint32(T.loca[0]+i*4):d.getUint16(T.loca[0]+i*2)*2,wid=g=>d.getUint16(T.hmtx[0]+Math.min(g,nh-1)*4);
 let c=T.cmap[0];for(let i=0;i<d.getUint16(c+2);i++){const o=c+d.getUint32(c+8+i*8);if(d.getUint16(o)===4){c=o;break}}
 const sc=d.getUint16(c+6)/2,E=c+14,S=E+sc*2+2,D=S+sc*2,R=D+sc*2,gid=u=>{for(let i=0;i<sc;i++)if(u<=d.getUint16(E+i*2)){const s=d.getUint16(S+i*2);if(u<s)return 0;const r=d.getUint16(R+i*2),dl=d.getUint16(D+i*2);if(!r)return(u+dl)&65535;const g=d.getUint16(R+i*2+r+(u-s)*2);return g?(g+dl)&65535:0}return 0};
 const ff=new FontFace('KRpdf',raw.buffer.slice(0),{weight:'100 900'});document.fonts.add(await ff.load());
 return font={raw,d,T,n,loca,wid,gid,asc:d.getInt16(T.hhea[0]+4)/1000,desc:-d.getInt16(T.hhea[0]+6)/1000}}
// 쓴 글자만 남긴 글꼴
function cut(f,used){const L=new DataView(new ArrayBuffer((f.n+1)*4)),P=[];let p=0;for(let g=0;g<f.n;g++){L.setUint32(g*4,p);if(used.has(g)){const a=f.loca(g),b=f.loca(g+1);P.push(f.raw.subarray(f.T.glyf[0]+a,f.T.glyf[0]+b));p+=b-a}}L.setUint32(f.n*4,p);
 const gl=new Uint8Array(p||4);let q=0;for(const x of P){gl.set(x,q);q+=x.length}
 const t=k=>f.raw.slice(f.T[k][0],f.T[k][0]+f.T[k][1]),hd=t('head');new DataView(hd.buffer).setInt16(50,1);
 const tb=[['glyf',gl],['head',hd],['hhea',t('hhea')],['hmtx',t('hmtx')],['loca',new Uint8Array(L.buffer)],['maxp',t('maxp')]],pad=x=>(x+3)&~3;
 let o=12+tb.length*16;const out=new Uint8Array(tb.reduce((a,x)=>a+pad(x[1].length),o)),v=new DataView(out.buffer);v.setUint32(0,0x10000);v.setUint16(4,6);v.setUint16(6,64);v.setUint16(8,2);v.setUint16(10,32);
 tb.forEach(([k,b],i)=>{const e=12+i*16;for(let j=0;j<4;j++)out[e+j]=k.charCodeAt(j);out.set(b,o);let s=0;for(let j=0;j<pad(b.length);j+=4)s=(s+v.getUint32(o+j))>>>0;v.setUint32(e+4,s);v.setUint32(e+8,o);v.setUint32(e+12,b.length);o+=pad(b.length)});return out}
const hex=g=>g.toString(16).padStart(4,'0'),F=n=>+n.toFixed(2);
// 한 구역의 칸과 글자 위치를 잰다
function measure(el,f){const o=el.getBoundingClientRect(),cells=[],runs=[],rows=[];
 for(const c of el.querySelectorAll('td,th')){const r=c.getBoundingClientRect();cells.push({x:r.left-o.left,y:r.top-o.top,w:r.width,h:r.height,th:c.tagName==='TH'})}
 for(const c of el.querySelectorAll(':scope>*:not(table):not(.sx),:scope>table>*>tr,:scope>.sx>table>*>tr'))rows.push(c.getBoundingClientRect().top-o.top);
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),rg=document.createRange();
 for(let n;n=w.nextNode();){const st=getComputedStyle(n.parentElement),size=parseFloat(st.fontSize),bold=+st.fontWeight>=600;let cur=null,i=0;
  for(const ch of n.data){rg.setStart(n,i);rg.setEnd(n,i+=ch.length);const r=rg.getClientRects()[0];if(!r||!r.width)continue;const x=r.left-o.left,y=r.top-o.top,box=ch==='☑'||ch==='☐',g=box?0:f.gid(ch.codePointAt(0))||(/\s/.test(ch)?f.gid(32):f.gid(0x25a1));
   if(box){runs.push({box:ch,x,y,w:r.width,h:r.height,size});cur=null;continue}
   const bd=bold&&!/[\u2776-\u2793]/.test(ch);if(!cur||Math.abs(cur.y-y)>2||cur.bold!==bd){const mid=r.top+r.height/2-o.top;cur={x,y,base:mid+(f.asc-f.desc)/2*size,size,bold:bd,g:[],t:[]};runs.push(cur)}cur.g.push(g);cur.t.push(ch)}}
 return{h:o.height,cells,runs,rows}}
function pages(m,PH){if(m.h<=PH)return[[0,m.h,1]];if(m.h<=PH/.86)return[[0,m.h,PH/m.h]];const out=[];let a=0;while(m.h-a>PH){const b=Math.max(...m.rows.filter(y=>y>a+40&&y<=a+PH),-1),e=b>0?b:a+PH;out.push([a,e,1]);a=e}out.push([a,m.h,1]);return out}
function draw(m,[a,b,z],used,o){const k=o.k*z,ox=o.m+(o.w-o.m*2-o.W*k)/2,X=x=>F(ox+x*k),Y=y=>F(o.h-o.m-(y-a)*k);let s='';
 const vis=c=>{const t=Math.max(c.y,a),e=Math.min(c.y+c.h,b);return e-t>.5?[t,e]:null},rc=(c,v)=>`${X(c.x)} ${Y(v[1])} ${F(c.w*k)} ${F((v[1]-v[0])*k)} re `;
 s+='0.945 0.953 0.969 rg\n';for(const c of m.cells)if(c.th){const v=vis(c);if(v)s+=rc(c,v)+'f\n'}
 s+='0.35 G 0.5 w\n';for(const c of m.cells){const v=vis(c);if(v)s+=rc(c,v)+'S\n'}
 s+='0 g 0 G\n';for(const r of m.runs){const mid=r.y+r.size*.7;if(mid<a||mid>=b)continue;
  if(r.box){const q=r.size*.72,x=r.x+(r.w-q)/2,y=r.y+(r.h-q)/2;s+=`${F(.8*z)} w ${X(x)} ${Y(y+q)} ${F(q*k)} ${F(q*k)} re S\n`;if(r.box==='☑')s+=`${F(1.3*z)} w ${X(x+q*.2)} ${Y(y+q*.5)} m ${X(x+q*.43)} ${Y(y+q*.75)} l ${X(x+q*.82)} ${Y(y+q*.25)} l S\n`;continue}
  r.g.forEach((g,i)=>used.set(g,r.t[i]));const fs=F(r.size*k);s+=`BT /F1 ${fs} Tf ${r.bold?`2 Tr ${F(fs*.032)} w`:'0 Tr'} ${X(r.x)} ${Y(r.base)} Td <${r.g.map(hex).join('')}> Tj ET\n`}
 return s}
return async(htmls,title)=>{const f=await load(),host=document.createElement('div');host.style.cssText='position:fixed;left:-20000px;top:0;width:1200px;background:#fff';document.body.append(host);const used=new Map(),ps=[];
 try{for(const h of htmls.flatMap(h=>h.split('<div class="pb"></div>'))){const d=document.createElement('div');const o=h.includes('data-land')?WIDE:TALL;d.className='pf pdfm'+(o===WIDE?' land':'');d.innerHTML=h;host.replaceChildren(d);const m=measure(d,f);for(const p of pages(m,o.ph))ps.push([draw(m,p,used,o),o])}}finally{host.remove()}
 const enc=new TextEncoder,out=[],off=[];let len=0;const put=x=>{const b=typeof x==='string'?enc.encode(x):x;out.push(b);len+=b.length},obj=(n,d,st)=>{off[n]=len;put(`${n} 0 obj\n`);if(st){put(`<<${d}/Length ${st.length}>>\nstream\n`);put(st);put('\nendstream')}else put(d);put('\nendobj\n')},z=b=>pipe(b,new CompressionStream('deflate'));
 const u16=t=>'<FEFF'+[...Array(t.length).keys()].map(i=>hex(t.charCodeAt(i))).join('')+'>',gs=[...used.keys()].sort((a,b)=>a-b),N=ps.length,first=8;
 put('%PDF-1.7\n');put(new Uint8Array([37,226,227,207,211,10]));
 obj(1,'<</Type/Catalog/Pages 2 0 R/Lang(ko-KR)/ViewerPreferences<</DisplayDocTitle true>>>>');obj(2,`<</Type/Pages/Count ${N}/Kids[${ps.map((_,i)=>`${first+i*2} 0 R`).join(' ')}]>>`);
 obj(3,'<</Type/Font/Subtype/Type0/BaseFont/AAAAAA+NotoSansKR/Encoding/Identity-H/DescendantFonts[4 0 R]/ToUnicode 7 0 R>>');
 obj(4,`<</Type/Font/Subtype/CIDFontType2/BaseFont/AAAAAA+NotoSansKR/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor 5 0 R/CIDToGIDMap/Identity/DW 1000/W[${gs.map(g=>`${g}[${f.wid(g)}]`).join('')}]>>`);
 obj(5,`<</Type/FontDescriptor/FontName/AAAAAA+NotoSansKR/Flags 4/FontBBox[-1000 -300 3000 1200]/ItalicAngle 0/Ascent 1160/Descent -288/CapHeight 733/StemV 80/FontFile2 6 0 R>>`);
 const ft=cut(f,new Set([0,...gs]));obj(6,`/Filter/FlateDecode/Length1 ${ft.length}`,await z(ft));
 let cm='/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n';for(let i=0;i<gs.length;i+=100){const q=gs.slice(i,i+100);cm+=`${q.length} beginbfchar\n${q.map(g=>`<${hex(g)}> <${u16(used.get(g)).slice(5)}`).join('\n')}\nendbfchar\n`}
 obj(7,'/Filter/FlateDecode',await z(enc.encode(cm+'endcmap CMapName currentdict /CMap defineresource pop end end')));
 for(let i=0;i<N;i++){const n=first+i*2;obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${ps[i][1].w} ${ps[i][1].h}]/Resources<</Font<</F1 3 0 R>>>>/Contents ${n+1} 0 R>>`);obj(n+1,'/Filter/FlateDecode',await z(enc.encode(ps[i][0])))}
 const nf=first+N*2;obj(nf,`<</Title${u16(title)}>>`);const x=len;put(`xref\n0 ${nf+1}\n0000000000 65535 f \n${off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${nf+1}/Root 1 0 R/Info ${nf} 0 R>>\nstartxref\n${x}\n%%EOF\n`);
 return new Blob(out,{type:'application/pdf'})}})();
