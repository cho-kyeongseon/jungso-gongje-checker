// 최저한세, 감면한도, 조합 비교, 서식, 다음 연도 이월 시험
const h=require('fs').readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');const c=h.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const {judge,credits,schemes,taxCalc,corpTax,minTax,hc,nextYear,form51,form1,form2,form22,D}=new Function(c+';return{judge,credits,schemes,taxCalc,corpTax,minTax,hc,nextYear,form51,form1,form2,form22,D}')();
let N=0,F=0;const eq=(n,a,b)=>{N++;if(JSON.stringify(a)!==JSON.stringify(b)){F++;console.log('FAIL',n,JSON.stringify(a),'기대',JSON.stringify(b))}};
const d=D('2026-01-01'),d5=D('2025-01-01');
eq('세율 2026',corpTax(621600000,d,false,12),104320000);eq('세율 2025',corpTax(621600000,d5,false,12),98104000);eq('200억 초과',corpTax(3e10,d,false,12),6180000000);eq('3천억 초과',corpTax(4e11,d,false,12),90580000000);
eq('소규모 임대법인 2026',corpTax(1e8,d,true,12),20000000);eq('6개월 사업연도',corpTax(2e8,d,false,6),30000000);
eq('최저한세 중소',minTax(621600000,true),43512000);eq('최저한세 일반 구간',minTax(2e11,false),1e9+9e10*.12+1e11*.17);
const m=v=>Array(12).fill(String(v)),C='C:제조업(직접 제조)';
const b=(o={},biz=[{i:'C26',d:C,a:'7,000,000,000'}])=>({fs:'2026-01-01',fe:'2026-12-31',unit:'1',found:'2015-01-01',biz,rel:[],asset:'4,311,600,000',prev:'sme',hq:'y',site:'p',wy:'sales',tb:'621,600,000',...o});
const run=s=>{const r=judge(s),k=credits(s,r);return{r,k,t:taxCalc(s,r,k)}};
eq('평균 인원',hc({mm:{ct:['30','30','31'],pt:m(28),cy:[],py:[]}}).ct,{sum:91,n:3,avg:30.33});eq('28.5 감소',hc({mm:{ct:m(28),pt:m(28.5)}}).et,-.5);
let q=run(b({as:[{n:'기계',t:'0',a:'200,000,000'}],iav:'100,000,000',mm:{ct:m(30),pt:m(28),cy:m(0),py:m(0)},lab:true,rd:'50,420,000'}));
const g=(q,i)=>q.t.S.find(x=>x.id===i);
eq('특별감면 20%',g(q,'r').r,{a7:20864000,a8:20864000,a9:20864000});eq('특별 조합',[g(q,'r').tax,g(q,'r').nt],[104320000-20864000-8000000-12605000,1600000]);
eq('투자 조합',[g(q,'i').tax,g(q,'i').nt,g(q,'i').sum],[53715000,7600000,61315000]);eq('부담 최소',q.t.best.id,'i');
q=run(b({mm:{ct:m(10),pt:m(29)}}));eq('한도 1억-19명',q.k.out[0].lim,5e6);eq('한도 적용',g(q,'r').r.a9,5e6);
q=run(b({mm:{ct:m(5),pt:m(29)}}));eq('한도 0',g(q,'r').r.a9,0);
q=run(b({as:[{t:'0',a:'900,000,000'}]}));eq('최저한세로 이월',[g(q,'i').i.use,g(q,'i').carry,g(q,'i').tax],[60808000,29192000,43512000]);
q=run(b({as:[{t:'0',a:'900,000,000'}],lab:true,rd:'50,420,000'}));eq('중소 연구개발은 최저한세 밖',g(q,'i').tax,43512000-12605000);
q=run(b({as:[{t:'0',a:'900,000,000'}],cf:'50,000,000'}));eq('이월분 먼저',[g(q,'i').cf.use,g(q,'i').i.use],[50000000,10808000]);
q=run(b({as:[{n:'중고',t:'0',a:'100,000,000',w:'used'},{t:'0',a:'100,000,000',g:'20,000,000'},{t:'2',a:'100,000,000'}]}));eq('유형·제외·보조금',[q.k.out[2].amt,q.k.out[2].lines.length],[8e6+25e6,2]);
eq('전부 배제',run(b({as:[{t:'0',a:'1',w:'zone'}]})).k.out[2].st,'N');
q=run(b({et:'0',ec:'17,000,000'}));eq('종전규정 이어받기',[q.k.out[3].st,q.k.out[3].amt],['Y',17e6]);
q=run(b({lab:true,rd:'100,000,000',rdp:'20,000,000',rda:'20,000,000'}));eq('증가분 방식',q.k.out[4].amt,4e7);q=run(b({lab:true,rd:'100,000,000',rdp:'20,000,000',rda:'30,000,000'}));eq('증가분 불가',q.k.out[4].amt,25e6);
// 여러 사업: 도소매 10%, 제조 20%
q=run(b({},[{i:'C26',d:C,a:'60',inc:'400,000,000'},{i:'G',d:'G:도매업·소매업(통신판매 제외)',a:'40',inc:'221,600,000'}]));eq('사업별 감면',g(q,'r').r.a7,Math.floor(104320000*(4e8/621.6e6*.2+221.6/621.6*.1)));
q=run(b({},[{i:'I',d:'I:음식점업',a:'10',inc:'500,000,000'},{i:'C26',d:C,a:'60',inc:'121,600,000'}]));eq('비감면업종 제외',g(q,'r').r.a7,Math.floor(104320000*121.6/621.6*.2+1e-6));
// 창업
const st=(o={})=>b({found:'2026-01-02',cs:'n',hq:'n',site:'n',cinc:'2026-12-31',prev:'first',mm:{ct:m(12),pt:m(4),cy:[],py:[]},...o});
q=run(st());eq('창업 50%+추가',[q.t.c.amt,q.t.c.pri,q.t.c.ar,q.t.c.add],[52160000,10,20,20864000]);eq('창업이면 고용 배제',[g(q,'c').e,g(q,'c').drop],[undefined,8*7e6]);
eq('추가는 최저한세 밖',g(q,'c').tax,104320000-52160000-20864000);
q=run(st({cy:true}));eq('100% 감면은 최저한세 밖',g(q,'c').tax,0);eq('100%는 추가 없음',q.t.c.add,0);
q=run(st({cs:'m',cy:true,hq:'y',site:'m',mm:{ct:m(30),pt:m(10)}}));eq('75% 한도 25%',q.t.c.ar,25);
q=run(st({mm:{ct:m(9),pt:m(4)}}));eq('최소고용 미달',[q.t.c.meet,q.t.c.add],[false,0]);
q=run(st({tb:'20,000,000,000'}));eq('5억 한도',g(q,'c').c1.use+(g(q,'c').c2?.use||0),5e8);
q=run(b({found:'2024-03-01',cs:'n',hq:'n',site:'n',cinc:'2024-12-31',cg:true}));eq('신성장 75%',q.t.c.rate,75);q=run(b({found:'2024-03-01',cs:'p',cinc:'2024-12-31',cv:true}));eq('벤처 코드',[q.t.c.code,q.t.c.rate],['174',50]);
q=run(b({as:[{t:'0',a:'200,000,000'}],pick:'r'}));eq('직접 고른 조합',q.t.sel.id,'r');
// 서식
const s0=b({corp:'<b>가</b>',as:[{n:'기계',t:'0',a:'200,000,000'}],mm:{ct:m(30),pt:m(28)},pick:'i'});q=run(s0);
eq('1호 코드',/13W/.test(form1(s0,q.r,q.k,q.t))&&/18S/.test(form1(s0,q.r,q.k,q.t)),true);eq('2호는 투자 조합에서 비움',/이 서식은 내지 않습니다/.test(form2(s0,q.r,q.k,q.t)),true);
const s1={...s0,pick:'r'};q=run(s1);eq('2호 112',/>112<.*20,864,000/s.test(form2(s1,q.r,q.k,q.t)),true);eq('글자 처리',form51(s1,q.r).includes('<b>가</b>'),false);
const s2=st();q=run(s2);eq('2호의2',/72|73,024,000/.test(form22(s2,q.r,q.k,q.t)),true);
for(const s of[{unit:'1',biz:[{}],rel:[]},b({tb:''})]){q=run(s);[form51(s,q.r),form1(s,q.r,q.k,q.t),form2(s,q.r,q.k,q.t),form22(s,q.r,q.k,q.t)].forEach((x,i)=>eq('빈 값 서식'+i,/undefined|NaN|null/.test(x),false))}
// 다음 연도
let n=nextYear(s0,judge(s0));eq('다음 연도',[n.fs,n.fe,n.prev,n.y1,n.mm.pt[0],n.mm.ct[0],n.as.length],['2027-01-01','2027-12-31','sme','7,000,000,000','30','',0]);
const s3=b({biz:[{i:'C26',d:C,a:'110,000,000,000'}]});n=nextYear(s3,judge(s3));eq('유예 넘기기',[n.prev,n.on,n.wy],['grace','2026-12-31','sales']);
// 제도별 메뉴 표시
const menu=s=>{const q=run(s);return Object.fromEntries(schemes(s,q.r,q.k,q.t).map(z=>[z.id,z]))};
const e0={fs:'2026-01-01',fe:'2026-12-31',unit:'1',found:'2015-04-01',biz:[{i:'C25',d:C,a:'3,000,000,000'}],rel:[],sales:'3,000,000,000',asset:'2,500,000,000',prev:'sme',hq:'n',site:'n',wy:'sales',tb:'350,000,000',as:[{t:'0',a:'200,000,000'}],mm:{ct:m(15),pt:m(14)}};
let z=menu(e0);eq('메뉴 감면',[z.r.a,z.r.b,z.r.by],['적용 가능','15,000,000원',null]);eq('메뉴 투자',[z.i.a,z.i.b,z.i.by],['적용 가능','20,000,000원','특별세액감면']);eq('메뉴 고용',[z.e.a,z.e.b],['적용 가능','7,000,000원']);eq('메뉴 창업',[z.c.a,z.c.b],['적용 안 됨','']);eq('메뉴 연구',[z.l.a,z.l.b],['자료 입력 전','']);eq('메뉴 성실',z.s.a,'적용 안 됨');
z=menu({...e0,pick:'i'});eq('투자 선택',[z.i.by,z.r.by,z.e.b],[null,'통합투자','5,500,000원, 이월 1,500,000원']);
z=menu({...e0,tb:''});eq('과세표준 전',[z.r.b,z.i.b],['과세표준 입력 전','20,000,000원']);
z=menu({unit:'1',biz:[{}],rel:[]});eq('빈 입력',Object.values(z).filter(x=>x.a==='적용 가능').length,0);
z=menu({...e0,found:'2025-03-01',cs:'n',cinc:'2025-12-31',as:[]});eq('창업 선택 때 고용 배제',[z.c.by||z.e.by,z.c.b],[z.c.by?'특별세액감면':'창업감면','28,500,000원']);z=menu({...e0,found:'2025-03-01',cs:'n',cinc:'2025-12-31',as:[],pick:'c'});eq('고용 택일',[z.e.by,z.e.a],['창업감면','적용 가능']);
z=menu({...e0,found:'2025-03-01',cs:'n'});eq('소득연도 전',[z.c.a,z.c.b],['확인 필요','최초 소득연도 입력 전']);
console.log('세액·서식',N-F+'/'+N);if(F)process.exitCode=1;
