{
const $=i=>document.getElementById(i),K=Kit,{lerp,clamp,ease}=K,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,TAU=2*Math.PI
/* Three views share one sun. wall: every layout down one long page, drawn live. parts: the same walls taken to pieces, one of each. room: the renders. */
/* one of each: shapes, name, line, kind. A shape that comes in 81, 61 and 40 cm is named without its width */
const KINDS=['All','Shelves','Cabinets','Desk and screens','Hooks','Lights','Rails'],A1=294.4/2
const PARTS=[[['twoway'],'Two-way shelf','0.48 cm steel. Hangs either way up.',1],[['slim'],'Slim shelf','10.2 cm deep. For jars and paperbacks.',1],[['record'],'Record shelf','30 cm deep.',1],[['deck'],'Turntable shelf','38 cm deep. For a 60 cm bay.',1],[['hookshelf'],'Shelf with a rail','Hooks fit along its back edge.',1],[['lightshelf'],'Lit shelf','The front edge hides an LED strip.',1],[['tilted'],'Tilted shelf','For shoes and magazines.',1],[['display'],'Display shelf','15 degree lean.',1],[['across'],'Wine shelf','Seven bottles.',1],[['stem'],'Glass shelf','Fourteen glasses.',1],[['step'],'Step shelf','Two levels.',1],[['pots'],'Pot shelf','Holes for pots.',1],[['valley'],'Valley shelf','For books.',1],[['ridge'],'Ridge shelf','For magazines and open books.',1],[['tongues'],'Bookend shelf','Bookends folded up from the shelf.',1],[['board','sideL','sideR'],'Ash shelf','Dark ash on steel ends.',1],[['cornerl'],'Corner shelf, L','For an inside corner, 60 cm each way. Hooks on one wall and rests on an arm on the other.',1],[['cornerdeep'],'Corner shelf, deep','For an inside corner, 60 cm each way. Straight across the front.',1],[['cornerout'],'Corner shelf, outside','Goes round an outside corner, 60 cm each way, on four arms. Make two of each arm file.',1],[['clipend'],'Slide-on bookend','Grips any plain shelf.',1],
 [['shell24','cabfloorf','cabdoorl','cabdoorr'],'Cabinet, two doors','60 cm bay.',2],[['shell24','cabfloorf','cabslidea','cabslideb'],'Cabinet, sliding','60 cm bay.',2],[['shell24','cabfloor','cabdrop'],'Cabinet, drop front','60 cm bay.',2],[['shell24','cabfloorf',['cabbin',-A1],['cabbin',A1]],'Cabinet, tip-out bins','60 cm bay.',2],[['shell24','cabfloor','cabflap'],'Cabinet, lift-up','60 cm bay.',2],[['shell24','cabfloor'],'Open cabinet','60 cm bay.',2],[()=>[...unit()],'Drawer unit','One, two or three drawers in a housing. In an 80 cm bay, one.',2],[['drawers3'],'Drawer housing','For one, two or three drawers. In an 80 cm bay, for one.',2],[['drawer'],'Drawer','Folded steel.',2],[()=>[...crate_()],'Crate drawer','A crate on slides, between two arms. For a 40 cm bay.',2],[['cratearms'],'Crate arms','Hold a crate on slides.',2],
 [['deskends','desktop'],'Desk','Ash top on two steel ends.',3],[['monplate'],'Screen bar','Across an 80 cm bay. Takes a screen or an arm.',3],[['strip'],'Thin screen bar','Across an 80 cm bay. Takes a screen, not an arm.',3],[['barcable'],'Screen bar for a cable cover','The screen bar with a split foot, so a cable cover fits under it.',3],[['stripcable'],'Thin screen bar for a cable cover','The thin screen bar with a split foot.',3],[['cablecover'],'Cable cover','Hides the cords from the screen down to the desk. For the two bars with a split foot.',3],[['wireclip'],'Wire clip','Hooks on the rail and holds a cord. Right and left.',3],[['tvplate'],'TV mount','Across an 80 cm bay.',3],[['lamparm'],'Lamp arm','Holds a pendant by its cord.',3],[['longarm1'],'Long arm','For timber. Used in pairs.',3],
 [['coathook'],'Coat hook','One flat piece of 0.64 cm steel. Hooks over the level rail anywhere.',4],[['smallhook'],'Small hook','For keys. 3.2 cm deep.',4],[['longhook'],'Long hook','For a few bags. 8.9 cm deep.',4],[['pichook'],'Picture hook','For framed pictures.',4],[['keyshelf'],'Key shelf','For the level rail.',4],[['bighook'],'Big hook','A 7.6 cm half circle, for a coil of cord or a big bag.',4],[['ledge',['ledge',203.2]],'Ledge','Used in pairs. Holds a frame, a record or a book standing up.',4],[['cordcleat'],'Cord cleat','Winds up a cord.',4],[['cupring'],'Cup ring','Holds a tumbler or a cup of pencils.',4],[['binstrip'],'Bin strip','Holds four plastic bins, 10.2 cm wide. For the level rail.',4],[['fork'],'Fork','For a guitar or a broom.',4],[['shortbar'],'Short bar','A 1.6 cm bar between two plates.',4],[['longbar'],'Long bar','For towels.',4],[['slotbar'],'Slot bar','Takes hooks. No wall screws.',4],[['crossrail'],'Cross rail','Hangs between two uprights. Takes everything the level rail takes, with no wall screws.',4],[['magnet'],'Magnet board','Slots along the foot.',4],
 [['wash','washbar'],'Wall washer','Lights the wall above it.',5],[['lampshelf'],'Lamp shelf','A slot at the back for the cord.',5],[['piclight','picbar'],'Picture light','Hangs on the level rail, over a frame.',5],[['globeshelf','globesocket','globebulb'],'Globe light','For the level rail.',5],[['reading','readbody','readlens'],'Reading light','Hangs on one upright.',5],[['linearm',['linearm',0,635],'linebody','linecover'],'Line light','Upright, 80 cm long. Two arms hold it.',5],
 [['front'],'Upright, 120 cm','A slot every 2.5 cm. One end shown.',6],[['fronts24'],'Upright, 60 cm','For low runs. One end shown.',6],[['fronts16'],'Upright, 40 cm','For one shelf. One end shown.',6],[['dfront'],'Double upright, 120 cm','Two columns of slots, for where two bays meet. One end shown.',6],[['dfronts24'],'Double upright, 60 cm','Two columns of slots. One end shown.',6],[['dfronts16'],'Double upright, 40 cm','Two columns of slots. One end shown.',6],[['back'],'Back plate','Screws to the wall. One end shown.',6],[['levelfront'],'Level rail','The 120 cm upright on its side. One end shown.',6],[['key'],'Joining key','Joins two back plates end to end.',6],[['aligner','level'],'Aligner','For installing. Sets spacing and level.',6]]
/* Horizon Time, by Paragon Day: how long until the sun next sets or rises. Here it rises at 6:24 and sets at 19:18. */
const{RISE,SET}=K,wrap=h=>((h%24)+24)%24,clock=(h,by=1)=>{h=wrap(h);const day=h>=RISE&&h<SET,m=Math.ceil(((day?SET:RISE)-h+24)%24*60/by-.5/by)*by;return`−${Math.floor(m/60)}:${String(m%60).padStart(2,'0')} ${day?'tilset':'tilrise'}`}
/* long plates are shown by one end, and the slide pulled out (mm), or they can't be made out at this size */
/* pieces shown put together, as they hang. A bit is a mesh, or {m,at}, moved by at (mm). out: how far a drawer is pulled */
const slides=(name,w,y,z,out)=>['outer','middle','inner'].flatMap((a,f)=>[-w,w].map(x=>{const m=name+a,d=S.D.shapes[m];return{m,at:[x<0?x:x-d.lo[0]-d.hi[0],y-out*f/2,z]}}))
const unit=()=>{const one=bay==32,k=one?1:3;return[{m:one?'drawers1':'drawers324',at:[0,0,0]},...Array.from({length:k},(_,i)=>{const z=-133.7-152.4*(k-1-i),out=i==k-1?120:0;return[{m:one?'drawer32':'drawer',at:[0,-217.85-out,z]},...slides('dr_',one?391.71:290.11,-215.05,z+28,out)]}).flat()]}
const crate_=()=>[{m:'cratearms16',at:[0,0,0]},{m:'crate',at:[0,-359,-159.5]},...['outer','middle','inner'].map((a,f)=>({m:'cr_'+a,at:[0,-50*f,0]}))]
const bits=n=>typeof PARTS[n][0]=='function'?PARTS[n][0]():PARTS[n][0]
/* what they are made of: how many of each, and its own page */
const MADE={'Drawer unit':()=>[[1,'Drawer housing'],[bay==32?1:3,'Drawer']],'Crate drawer':()=>[[1,'Crate arms',', a pair']]}
const END={front:'front~',back:'back~',dfront:'dfront~',fronts24:'fronts24~',fronts16:'fronts16~',dfronts24:'dfronts24~',dfronts16:'dfronts16~',dback:'dback~',levelfront:'levelfront~',levelback:'levelback~'},PULLED={dr_middle:[0,-90,0],dr_inner:[0,-180,0]},OPEN=165   // how far a drawer comes out (mm)
const V=K.view(...K.ISO),U=[Math.SQRT1_2,-1/Math.sqrt(6),2/Math.sqrt(6)],spot=(u,v)=>{const x=u/U[0];return[x,(v-x*U[1])/U[2]]}   // a place on the wall that lands u right and v up on screen
const stage=$('top'),cv=$('live'),phone=()=>innerWidth<=820
/* On a phone the big wall is a picture that scrolls with the page, so it stays under the finger: shot is a copy of the drawing, lying over the canvas (back) and under the words (stage). At the very top the live drawing shows instead */
const split=phone(),shot=split?document.createElement('canvas'):null;if(split){const back=document.createElement('div');back.id='back';back.append(document.createElement('div'));back.firstChild.append(cv);shot.id='shot';shot.hidden=true;stage.before(back,shot);stage.classList.add('split')}
let ORDER=PARTS.map((_,i)=>i),kind=0,sort=0,bay=32,sifting=0;const NIGHT=23.6,FIRST=['main',NIGHT]   /* how the page opens: style and hour. Before: ['ink',21.5], ['room',9.5] */
let S,I=[],Q=[],here=-1,mode='wall',tour=!calm,since=0,hour=FIRST[1],W=0,H=0,cam,go0=null,anim=[],dirty=true,intro=calm?1e9:0,hover=null,ex=0,away=0,stops={wall:[],parts:[]},spin3=[0,0],room=null
const list=()=>mode=='room'?room.items.map(i=>[i.name,i.line]):ORDER.map(i=>[PARTS[i][1],lineOf(i)]),count=()=>list().length

/* The walls (and the parts) run down the page. The stage stays put while #run scrolls past, and the camera goes down with it. long: how many px there are to go; ys: how far down each one is */
const run=$('run'),long={wall:0,parts:0,room:0},ys={wall:[0],parts:[0]},rolls=()=>mode!='room'
/* the three views are sections of one page, with a short rest between them. off: where each begins */
const off={wall:0,parts:0,room:0},rest=()=>H*1.1,topOf=m=>run.offsetTop+(m=='wall'?0:HL+off[m]),gone=()=>mode=='wall'?0:clamp(scrollY-topOf(mode),0,long[mode]),section=()=>{const y=scrollY-topOf('parts');return y<-HL*SOON?'wall':y<off.room-rest()/2||!room?'parts':'room'}
const stretch=()=>{const ph=phone();long.room=room?Math.max(0,room.tall(W-(ph?24:40))-(H-(ph?152:204))):0;off.room=off.parts+long.parts+rest();run.style.height=H+HL+(room?off.room+long.room+rest()/2:off.parts+long.parts)+'px'},rollTo=(n,smooth)=>{if(mode=='wall')view('parts',1);const y=ys[mode],a=Math.floor(n),b=Math.min(a+1,y.length-1),v=lerp(y[a],y[b],n-a);scrollTo({top:topOf(mode)+long[mode]*clamp((v-y[0])/Math.max(1,y.at(-1)-y[0])),behavior:smooth&&!calm?'smooth':'instant'})}
/* which one the page is at, as a number with a fraction */
const at_=s=>{const y=ys[mode],L=long[mode];if(!L||!y||y.length<2)return 0;const v=lerp(y[0],y.at(-1),s/L);let i=0;while(i<y.length-2&&y[i+1]<=v)i++;return clamp(i+(y[i+1]>y[i]?(v-y[i])/(y[i+1]-y[i]):0),0,y.length-1)}
let s0=0,sIn=0;const TOP=()=>phone()?90:62
/* a part's name steps aside while it would run into the words along the top or the bottom */
const aside=s=>{const lo=phone()?84:54,hi=H-(phone()?80:104);for(const q of tops){const y=q.y-s,o=y<lo-q.h||y+q.h>hi?0:1;if(o!=q.o){q.o=o;q.e.style.opacity=o}}}
let tops=[];const measure=()=>{tops=[...$('caps').children,...$('tags').children].map(e=>({e,y:parseFloat(e.style.top)||0,h:e.offsetHeight||(e.parentNode.id=='caps'?62:18),o:-1}))}
function rolled(){if(!S)return;if(at_thing)point(null);const m=section();if(m!=mode&&!grab)return view(m);const s=gone(),d=s-s0;s0=s;const g=up(),y=s-g;$('tags').style.transform=$('caps').style.transform=`translate3d(0,${-y}px,0)`;const seen_=clamp(1-(g/HL-LAST*.85)/(LAST*.6));$('caps').style.opacity=g?seen_:1;$('tags').style.opacity=g&&!split?seen_:'';aside(y);if(big!=(big=atTop()?1:0)){hover=null;stage.classList.toggle('big',!!big);words();marks()}if(split){stage.classList.toggle('lift',up()<HL*.93);if(lifted()&&(shot.hidden||!rolled.o))shoot()}if(up()||rolled.o){rolled.o=up();if(!go0)cam=home();paint()}if(!rolls()){if(here>=0&&Math.abs(s-sIn)>70)go(-1,1);room.roll(s);return}
  if(here>=0){if(Math.abs(s-sIn)>70&&!go0)go(-1,1)}else{if(!go0)cam=home();const f=at_(s);if(!big&&(phone()?mode=='wall'&&hover!=Math.round(f):hover!=null)){hover=phone()?Math.round(f):null;words();marks()}}
  since=performance.now();dirty=true;wake()}
let movedAt=-1e4,pace=16,slow=0;addEventListener('scroll',()=>{movedAt=performance.now();rolled()},{passive:true})

/* ---------- the drawing ---------- */
/* the free part of the screen when everything is in view, and when one thing is */
const free=n=>phone()?{t:96,b:96,l:0,r:0}:n<0?{t:72,b:96,l:0,r:0}:{t:56,b:40,l:0,r:0}
/* The whole wall comes first and fills the screen, seen from the front. The page then turns it to the angle of everything below, and goes down to the layouts. HL: how many px that takes; ZH: how high above them its floor is; up(): how many px are left of it */
let HERO=[],TOP_=0,HL=0,ZH=0,big=0,rest_=calm?1:0;const YAW0=Math.sign(K.ISO[0])*.085;   // rest_: from 0 to 1, how far it has settled from straight on into its slight tilt
const up=()=>S&&mode!='room'?Math.max(0,topOf('parts')-scrollY):0,LAST=.14,SOON=split?.08:.5,atTop=()=>up()>HL*SOON,top_=()=>up()>=HL-1,lifted=()=>split&&HL&&up()>0&&!top_()   // SOON: how much of it is left when the parts start to come up from below

/* where the wall is wider than the screen a finger drags it sideways: slid is how far, in mm */
let slid=0,drift=0;const slack=()=>{const vw=W/Math.max(W/6900,.86*H/3850),c=-4000+vw/2+510*clamp((5000-vw)/2900);return vw>7000?[0,0]:[Math.min(0,-3990+vw/2-c),Math.max(0,3990-vw/2-c)]},slide_=x=>{const[a,b]=slack(),y=clamp(x,a,b);if(y!=x)drift=0;slid=y;if(!go0)cam=home();dirty=true}
function heroCam(u){const ph=phone(),K0=Math.max(W/6900,.86*H/3850),vw=W/K0,q=.2,c0=[-4000+vw/2+510*clamp((5000-vw)/2900)+slid,-100,0];c0[2]=ZH+(.33*H/K0+100*Math.sin(q))/Math.cos(q)
  /* one move: it tilts from the first scroll, and has slid off the top before the tilt is done */
  const w=1-LAST,t=clamp(u/w),e=ease(t),r=ease(t*1.5),v=-HL*w/build.k/U[2],E=-20+HL*LAST/build.k/U[2]
  return{c:[lerp(c0[0],0,e),-100,E+v*(t-1)+(c0[2]-E+v)*(1-ease((t-.03)/.84))],k:Math.exp(lerp(Math.log(K0),Math.log(build.k),e)),yaw:lerp(YAW0*ease(rest_),K.ISO[0],r),pitch:lerp(q,K.ISO[1],r),deep:lerp(1700,230,e)}}
const HS=1.05,TURN=.76,LIFT_=4350;   // LIFT_: how far the wall's floor is above the parts, in mm. Smaller, and the parts follow it sooner
/* how far down the screen a line along the floor is (z up, y out from the wall) */
const foot=(z,y)=>{const q=cam?.pitch??0;return Math.abs(cam?.yaw??9)<.16?H/2-((z-cam.c[2])*Math.cos(q)+(y-cam.c[1])*Math.sin(q))*cam.k:1e9}
function home(){const g=up();if(split?g&&top_():g>HL*LAST)return heroCam(split?0:1-g/HL);const y=mode=='room'?long.parts:gone()-g;return{c:[0,-100,-20-y/build.k/U[2]],k:build.k}}
/* drawers and the crate: x is how far open, from 0 to 1 */
const pull=(L,x)=>{for(const i of L)if(i.pull)i.p[1]=i.shut-OPEN*x*i.pull}
/* a shape in the chosen width, or the nearest it comes in */
const sized=m=>[bay==32&&m=='drawers3'?'drawers1':m+bay,m+(bay==32?'':bay),m,m+'24',m+'16'].find(n=>S.D.shapes[n])
function build(){zoomThings(phone()?2:1);I=[];HL=HERO.length?Math.round(split?H:H*HS):0;stops.wall=[[0,-100,0]];ys.wall=[0];const ph=phone(),p=free(-1),h=H-p.t-p.b,k=build.k=ph?.236*Math.min(W/393,1.5):W/(W<1100?4000:5300)
  if(HL){TOP_=h/2/k/U[2]+60;ZH=TOP_+LIFT_;for(const i of HERO)i.p[2]=ZH+i.z0}
  Q=[];lay();for(const q of Q){q.to=q.at;q.sz=q.big;q.on=q.n>=0?1:0}stretch()}
/* the pieces that pass the filter, each in its own cell. Pieces keep where they were (to) and get where they go (at), so a new filter slides them over */
function lay(){ORDER=PARTS.map((_,i)=>i).filter(i=>!kind||PARTS[i][3]==kind||kind==5&&PARTS[i][1]=='Lit shelf');stops.parts=[];ys.parts=[];build.big=[];const old=new Map(Q.map(q=>[q.id,q])),next=[]
  const dims=i=>{const D=bits(i).map(e=>{const[m0,dx,dz]=Array.isArray(e)?e:[e.m??e,0],m=e.m??sized(m0),cab=/^cab/.test(m),off=e.m?e.at:(m0=='cabbin'?[dx,-217.85+2+K.C,-266.2]:dz?[dx,0,dz]:cab||/^(cr|dr)_/.test(m)&&0?[0,K.C,0]:PULLED[m]??[0,0,0]),d=S.D.shapes[END[m]??m];return{m,off,lo:d.lo.map((v,a)=>v+off[a]),hi:d.hi.map((v,a)=>v+off[a])}});return{D,lo:[0,1,2].map(a=>Math.min(...D.map(d=>d.lo[a]))),hi:[0,1,2].map(a=>Math.max(...D.map(d=>d.hi[a])))}},all=build.all=new Map(ORDER.map(i=>[i,dims(i)])),len=i=>{const d=all.get(i);return Math.max(...d.hi.map((v,a)=>v-d.lo[a]))}
  if(sort==1)ORDER.sort((a,b)=>PARTS[a][1].localeCompare(PARTS[b][1]));if(sort==2)ORDER.sort((a,b)=>len(b)-len(a))
  const ph=phone(),p=free(-1),h=H-p.t-p.b,k=build.k,n=ORDER.length,cols=ph?(n<5?2:3):Math.min(W>1300?7:W>1050?6:5,Math.max(4,Math.ceil(Math.sqrt(n*2)))),rows=Math.ceil(n/cols),cw=W/cols,lab=ph?38:30,ch=ph?clamp(h/rows,146,cw*1.25):clamp(h/rows,cw*.86,cw*1.15),ph_=rows*ch,pad=Math.max(0,(h-ph_)/2)
  $('tags').innerHTML=ORDER.map(i=>`<span>${PARTS[i][1]}</span>`).join('')
  ORDER.forEach((i,n_)=>{const{D,lo,hi}=all.get(i),c=lo.map((v,a)=>(v+hi[a])/2),ext=[1e9,-1e9,1e9,-1e9]
    for(let q=0;q<8;q++){const r=K.app(V,[0,1,2].map(a=>(q>>a&1?hi:lo)[a]-c[a]));ext[0]=Math.min(ext[0],r[0]);ext[1]=Math.max(ext[1],r[0]);ext[2]=Math.min(ext[2],r[1]);ext[3]=Math.max(ext[3],r[1])}
    const w=ext[1]-ext[0],h_=ext[3]-ext[2],R=Math.hypot(...hi.map((v,a)=>v-c[a])),fit=Math.min(cw*.74/w,(ch-lab)*.78/h_)/k,sc=fit*(END[D[0].m]?1:clamp((R/300)**.22,.5,1))
    const row=Math.floor(n_/cols),inRow=row==rows-1?n-cols*(rows-1):cols,u=(n_%cols-(inRow-1)/2)*cw/k,y=pad+(row+.5)*ch,v=(h/2-y+lab/2-off.parts)/k,deep=Math.max((hi[1]-lo[1])/2*sc,8),yy=-(deep+30),[X,Z]=spot(u,v)   // stands off the wall, moved so it still lands in its cell
    const to=[X,yy,Z],back_=K.app(V,to),want=K.app(V,[X,-100,Z]);to[0]+=(want[0]-back_[0])/U[0];to[2]+=(K.app(V,to)[1]-want[1])/U[2]
    stops.parts.push(to);ys.parts.push(y);build.big.push([w*sc,h_*sc])
    D.forEach((d,j)=>{const id=i+'.'+j,o=old.get(id),src=o?.src??I.find(q=>q.m==d.m)??I.find(q=>q.m==D[0].m)??null,g=src?.g,from=o?o.from:src?(g?src.p.map((v,a)=>v+g.o[a]):src.p.slice()):to.slice();next.push({id,m:END[d.m]??d.m,off:d.off,part:i,n:n_,R:null,sc:o?o.sc:src?1:sc,hide:true,p:from.slice(),from,to:o?.on?o.to:to,at:to,c,sz:o?.on?o.sz:sc,big:sc,size:1,src,on:o?.on??0,out:Math.max(0,R*sc-deep)*1.5})})
    const e=$('tags').children[n_],r=K.app(V,to.map((v,a)=>v-[0,-100,-20][a])).map(v=>v*k);e.style.left=W/2+r[0]+'px';e.style.top=p0(-1)+r[1]-off.parts+(ch-lab)/2+(ph?7:0)+'px';e.style.width=cw-4+'px'})
  for(const o of Q)if(!next.some(q=>q.id==o.id)&&o.on>0){o.n=-1;o.at=o.to;o.big=o.sz;next.push(o)}
  Q=next;long.parts=Math.max(0,ph_+(ph?20:0)-h)}
/* a new filter, order or width */
function sift(){if(!S||mode!='parts')return;hold();if(here>=0){here=-1;go0=null;stage.classList.remove('near')}hover=null;lay();stretch();scrollTo({top:topOf('parts'),behavior:'instant'});s0=gone();go0={a:cam,t:performance.now(),d:calm?1:700,n:-1,s:spin3.slice()};for(const q of Q){q.a=q.to;q.as=q.sz;q.ao=q.on}sifting=performance.now();TAKEN.clear();points();words();marks();measure();rolled();wake()}
const p0=n=>{const p=free(n);return p.t+(H-p.t-p.b)/2}
/* the camera that shows stop n, or everything */
function goal(n){let c,k;if(n<0||mode=='room'){({c,k}=home())}else{const p=free(n),[w,h]=build.big[n],side=!phone()&&NEEDS[PARTS[ORDER[n]][1]]?300:0;/* room for the list on the right */c=stops.parts[n];k=Math.min((W-side-40)*.8/w,(H-p.t-p.b)*.74/h,(W-side)*.62/w);if(Math.min(w,h)<Math.max(w,h)*.08){k*=4.5;if(h>w)c=[c[0],c[1],c[2]-(h/2-(H-p.t-p.b-20)/2/k)/U[2]]}}
  const dy=(p0(n)-H/2)/k,[sx,sz]=mode=='parts'&&n>=0&&!phone()&&NEEDS[PARTS[ORDER[n]][1]]?spot(130/k,0):[0,0];return{c:[c[0]+sx,c[1],c[2]+dy/U[2]+sz],k}}
const fly=(a,b,t)=>{const e=ease(t),far=Math.hypot(...a.c.map((v,i)=>v-b.c[i]))*Math.min(a.k,b.k)/Math.max(W,1),q=1/(1+Math.min(1.6,far*1.1)*4*e*(1-e));return{c:a.c.map((v,i)=>lerp(v,b.c[i],e)),k:Math.exp(lerp(Math.log(a.k),Math.log(b.k),e))*q}}
function go(n,by){if(!S)return;if(mode=='wall'){if(n<0)return;view('parts',1)}if(by)hold();if(n==here&&!go0)return;const from=here;here=n;hover=null;sIn=gone();if(mode=='room')room.pick(n);else go0={a:cam,t:performance.now(),d:calm?1:from<0||n<0?1500:1700,n,s:spin3.slice()}
  words();stage.classList.toggle('near',n>=0);since=performance.now();wake();marks()}
/* change of view */
function view(m,by){if(m==mode||!S||(m=='room'&&!room))return;point(null);shelf_(false);if(by)hold();const was=mode,wide=here;if(was=='room')room.open(false);mode=m;here=-1;hover=null;stage.dataset.view=m;stage.classList.remove('near');
  if(m=='parts')for(const q of Q){const g=q.src?.g;if(q.src)q.from=g?q.src.p.map((v,a)=>v+g.o[a]):q.src.p.slice()}
  if(by)scrollTo({top:topOf(m),behavior:'instant'});{const g=home(),d=(cam.c[2]-g.c[2])*g.k*U[2];if(Math.abs(d)>H)cam={c:[0,-100,g.c[2]+Math.sign(d)*H*.4/g.k/U[2]],k:cam.k}}   // a long way off: come in from just above or below
  go0=split&&!by&&wide<0?null:{a:cam,t:performance.now(),d:calm?1:wide<0?900:1500,n:-1,s:spin3.slice()};if(!go0)cam=home();words();marks();if(m=='room')setTimeout(()=>{if(mode=='room'){room.open(true);room.roll(gone())}},calm?0:300);points();s0=gone();rolled();since=performance.now();wake()}
const VS=V[7]<0?1:-1   // straight toward the eye: closer, but in the same place on the screen
/* the pieces on their way out (x from 0 to 1), and the piece being looked at, turned by hand */
function scatter(){const late=.32/Math.max(1,ORDER.length);for(const q of Q){const x=ease(clamp((ex-late*Math.max(0,q.n))/(1-.32))),s=lerp(q.src?1:.01,q.sz,x),me=mode=='parts'&&q.n==here,yaw=me?spin3[0]:0,tip=me?spin3[1]:0,c=Math.cos(yaw),n=Math.sin(yaw),ct=Math.cos(tip),st=Math.sin(tip)
    q.hide=ex<=0;q.sc=s;q.R=yaw||tip?[c,-n,0,n*ct,c*ct,-st,n*st,c*st,ct]:null;const o=q.c.map((v,a)=>(v-q.off[a]*x)*s),r=q.R?K.app(q.R,o):o,out=Math.sin(Math.PI*x)*-420
    q.p=[0,1,2].map(a=>lerp(q.from[a],q.to[a]-r[a],x)+(a==1?out:0)+(me?V[6+a]*VS*q.out*near1:0));const alone=mode=='parts'&&here>=0&&q.n!=here;q.size=clamp(alone?1-near1:1)*q.on}
}
let near1=0,TAKEN=new Set

/* ---------- words, and the sun's place in the day ---------- */
function marks(){for(const e of document.querySelectorAll('#points input'))e.checked=+e.value==here;[...$('tags').children].forEach((e,i)=>e.classList.toggle('on',i==hover))}
function words(){const n=here>=0?here:hover,L=list();$('line').classList.toggle('dims',mode=='parts'&&n!=null&&!(big&&n==null));$('name').textContent=big&&n==null?'Open-source modular shelving system.':n==null?({parts:'Parts',room:'Gallery'})[mode]:L[n][0];$('line').textContent=big&&n==null?'Download the files, change them, have them made on demand.':n==null?({parts:'Click one to see it closer.',room:'Renders, not photographs. Click one to see it closer.'})[mode]:(mode=='parts'?sizeOf(ORDER[n]):L[n][1]);if(acts.k!=(acts.k=mode+here+'/'+bay))acts()}
/* the hours pass in half hours, or the minutes race by and read as a seconds countdown. By hand it is to the minute */
function sun(h,exact){hour=wrap(h);const m=clock(hour,exact||grab=='sun'?1:30);if(m!=sun.m){sun.m=m;$('time').textContent=m;$('hour').value=hour;$('hour').setAttribute('aria-valuetext',m)}room?.hour(hour);$('hh').setAttribute('transform',`rotate(${hour*30%360} 8 8)`);$('mm').setAttribute('transform',`rotate(${hour*360%360} 8 8)`)}
/* words and buttons sit on the paper, so they turn from black to pale when the paper under them does */
let spots=null,painted=0;const dusk=y=>lifted()?K.look!='xray'&&y>shot.foot-HL+up()+6&&y<up()-6:big&&K.look!='xray'&&intro>1&&y>(foot(ZH,0)+6)&&y<foot(ZH,-3950)-6;   // over the black floor
/* how flat the paper is: the light across it fades out while the wall scrolls away */
const flat_=()=>split?(top_()?0:1):ease(clamp((1-up()/(HL||1)-.25)/.6))
function paint(){{const L=K.tone(hour).slice(0,3),f=K.paperAt(L,1),n=1-ease((K.luma(L)-.25)/.4),c=K.look=='room'?[.87,.85,.81].map((v,i)=>lerp(v,[.2,.22,.29][i],n)):L.map(v=>v*f);stage.style.setProperty('--flat',`rgb(${c.map(v=>Math.round(v*255))})`)}if(!spots){const b=stage.getBoundingClientRect(),s=gone();spots=[...document.querySelectorAll('.ui>*,#caps>p')].map(e=>{const q=e.getBoundingClientRect(),c=e.parentNode.id=='caps';return{e,c,x:(q.left+q.right)/2-b.left,y:(q.top+q.bottom)/2-b.top+(c?s:0),p:null}})}
  painted=performance.now();const s=gone();for(const q of spots){const y=q.y-(q.c?s:0),t=clamp(q.x/W*2-1+(.5-y/H)*.5,-1,1),p=dusk(y)||K.luma(K.tone(hour+t*(1-flat_())*K.SPREAD))<K.FLIPS;if(p!=q.p)q.e.classList.toggle('pale',q.p=p)}}

/* ---------- each frame ---------- */
let drawn=0,pk=-1,last=0,running=false,seen=true,covered=false,nk=-1;const wake=()=>{if(!running&&seen&&!covered&&S){running=true;last=performance.now();requestAnimationFrame(frame)}}
/* the day goes by itself, two minutes long, and waits a little after a touch */
const hold=(ms=9000)=>{tour=false;clearTimeout(hold.t);if(!calm)hold.t=setTimeout(()=>{tour=true;since=performance.now();wake()},ms)}
function frame(T){
  const dt=Math.min(.05,Math.max(0,(T-last)/1000));if(phone()){const on=T-movedAt<200;if(on&&T-last<200){pace+=(T-last-pace)*.08;if(pace>21&&slow<2){slow++;pace=16}}if(S){const c=on?[9,2,1.5][slow]:9;if(c!=S.cap){S.cap=c;dirty=true}}}last=T
  if(intro<3.2){intro+=dt;dirty=true;for(const i of I){const x=clamp((intro-i.t0)/.5);i.grow=1-(1-x)**3;i.y=i.thing||i.g?(1-ease(x))*160:0}if(intro>=3.2){for(const i of I){i.grow=1;i.y=0}for(const i of HERO)i.size=1;since=T}}
  if(intro>2.4&&rest_<1){rest_=Math.min(1,rest_+dt/2.6);if(up()>HL*LAST&&!go0)cam=home();dirty=true}
  if(split&&!shot.hidden){if(!down&&top_()&&T-movedAt>220)live_();else if(lifted()&&T-movedAt>250&&T-shot.t>200&&(Math.abs(hour-shot.h)>.05||intro<3.2||rest_<1))shoot()}
  if(tour&&grab!='sun')sun(hour+dt*.2)
  if(drift&&!grab){slide_(slid+drift*dt);drift*=Math.exp(-dt*3.2);if(Math.abs(drift)<25)drift=0;if(!big)drift=0}
  const e0=ex,a0=away,n0=near1,step=calm?1:dt/1.1;ex=(up()||split&&mode=='parts'&&e0<1&&here<0)&&!Q.some(q=>q.src)?(up()>HL*(split?1-1/HL:.85)?0:1):clamp(ex+(mode=='parts'?step:-step*1.25));away=clamp(away+(mode=='room'?1:-1)*(calm?1:dt/.6));near1=clamp(near1+(mode=='parts'&&here>=0?1:-1)*(calm?1:dt/.7));let moved=ex!=e0||away!=a0||near1!=n0
  if(sifting){const x=calm?1:clamp((T-sifting)/650),e=ease(x);for(const q of Q){q.to=q.a.map((v,j)=>lerp(v,q.at[j],e));q.sz=lerp(q.as,q.big,e);q.on=lerp(q.ao,q.n>=0?1:0,e)}if(x>=1){sifting=0;Q=Q.filter(q=>q.n>=0)}moved=true}
  if(ex>0&&!TAKEN.size){for(const q of Q)if(q.src)TAKEN.add(q.src)}else if(!ex&&TAKEN.size)TAKEN.clear()
  if(go0&&go0.n<0&&(split?up():up()>HL*LAST)){go0=null;spin3=[0,0];cam=home();moved=true}
  if(go0){const x=(T-go0.t)/go0.d,g=goal(go0.n);cam=fly(go0.a,g,clamp(x));const q1=ease(clamp(x/.6));if(go0.n<0)spin3=go0.s.map(v=>v*(1-q1));else if(mode=='parts')spin3=[lerp(go0.s[0],0,q1),lerp(go0.s[1],0,q1)];if(x>=1){const n=go0.n;go0=null;cam=g;}moved=true}
  else if(mode=='parts'&&here>=0&&!grab&&!calm&&ex==1){if(tour||!turned){spin3[0]+=dt*.16;moved=true}}
  anim=anim.filter(a=>{const x=(T-a.t)/a.d;if(x<0)return true;a.f(clamp(x));moved=true;return x<1})
  if(stir(dt,T))moved=true
  if(moved||dirty)scatter();if(Math.abs(hour-nk)>.004){const quiet=phone()&&!moved&&!dirty&&!grab;if(!quiet||T-drawn>60){nk=hour;moved=true}}if(T-painted>140&&Math.abs(hour-pk)>.02){pk=hour;paint()}stage.classList.toggle('laid',(mode=='parts'||lifted())&&ex==1&&here<0&&!go0&&!sifting)
  if(moved||dirty){dirty=false;drawn=T;cam.veil=null;cam.floor=HL&&up()&&!lifted()?ZH:undefined;cam.under=TOP_;cam.flat=flat_();S.draw([...(up()&&(split?top_():1-up()/HL<(1-LAST)*(TURN+.06))?HERO:[]),...(ex>0?Q:[]),...glow],cam,hour)}else S.warm()
  if(seen&&!covered&&(drift||tour||sifting||go0||anim.length||intro<3.2||grab||dirty||moved))requestAnimationFrame(frame);else running=false}   // out of sight or under the builder it rests
let turned=false
function shoot(){if(!split||!HL||!W)return;const c=heroCam(0);c.floor=ZH;c.under=TOP_;S.draw([...HERO,...glow],c,hour);if(shot.width!=cv.width||shot.height!=cv.height){shot.width=cv.width;shot.height=cv.height}shot.getContext('2d').drawImage(cv,0,0);shot.hidden=false;shot.h=hour;shot.t=performance.now();shot.foot=H/2-((0-c.c[2]+ZH)*Math.cos(c.pitch)+(0-c.c[1])*Math.sin(c.pitch))*c.k;dirty=true}
const live_=()=>{if(split&&!shot.hidden){shot.hidden=true;dirty=true;wake()}}
function size(){const w=stage.clientWidth,h=stage.clientHeight;if(w==W&&h==H)return;W=w;H=h;if(!S)return;anim=[];TAKEN.clear();build();for(const i of I){i.grow=intro>=3.2?1:0}go0=null;cam=goal(here);s0=gone();spots=null;measure();rolled();marks();words();dirty=true;paint();wake()}

/* ---------- hands on it ---------- */
let grab=null,down=null;
/* what is nearest the pointer when everything is in view */
const under=e=>{const b=stage.getBoundingClientRect(),g=home(),X=e.clientX-b.left-W/2,Y=e.clientY-b.top-p0(-1);let m=1e9,n=0;stops[mode].forEach((p,i)=>{const r=K.app(V,p.map((v,a)=>v-g.c[a])),d=Math.hypot(r[0]*g.k-X,(r[1]*g.k-Y)*.8);if(d<m){m=d;n=i}});return n}
stage.addEventListener('pointermove',e=>{if(big&&e.pointerType=='mouse'&&!grab&&S&&intro>=3)return point(e.target==cv?find(e):null,e);if(e.pointerType!='mouse'||big||here>=0||grab||intro<3||!S||mode=='room'||e.target!=cv)return;const n=under(e);if(n!=hover){hover=n;words();marks()}since=performance.now();wake()})
/* drag across the wall, or across the parts, and the sun goes along: about 14 hours from edge to edge */
cv.onpointerdown=e=>{if(!S)return;const held=Math.abs(drift)>200;drift=0;down={x:e.clientX,y:e.clientY,h:hour,id:e.pointerId,s:spin3.slice(),t:mode=='parts'&&here>=0&&!go0,held,pan:e.pointerType!='mouse'&&big&&!!slack()[1],p:slid,v:0,at:e.timeStamp,lx:e.clientX};if(split&&mode=='wall'&&top_()&&intro>3)shoot();if(down.t){hold();grab='turn';turned=true;try{cv.setPointerCapture(e.pointerId)}catch{}wake()}}
const pan=e=>{const dx=e.clientX-down.x;if(!down.day){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-down.y))return;down.day=1;down.x=e.clientX;grab='pan';live_();hold();point(null);try{cv.setPointerCapture(down.id)}catch{}return}
  const ms=Math.max(1,e.timeStamp-down.at);down.v=lerp(down.v,-(e.clientX-down.lx)/cam.k/ms*1000,Math.min(1,ms/60));down.at=e.timeStamp;down.lx=e.clientX;slide_(down.p-dx/cam.k);wake()}
const day=e=>{const dx=e.clientX-down.x,b=stage.getBoundingClientRect();if(!down.day){if(Math.abs(dx)<7||Math.abs(dx)<Math.abs(e.clientY-down.y))return;down.day=1;down.x=e.clientX;grab='sun';dim=null;hold();point(null);stage.classList.add('day');try{cv.setPointerCapture(down.id)}catch{}return}sun(down.h+dx/W*14);label(clock(hour),'',e.clientX-b.left,e.clientY-b.top-8,e.clientY-b.top+20);wake()},dayOff=()=>{grab=null;stage.classList.remove('day');label();since=performance.now();wake()}
cv.onpointermove=e=>{if(down&&!down.t&&here<0&&mode!='room')return down.pan?pan(e):day(e);if(down?.t){spin3=[down.s[0]+(e.clientX-down.x)*.009,clamp(down.s[1]+(e.clientY-down.y)*.007,-1.1,1.1)];dirty=true;wake()}}
cv.onpointerup=e=>{if(!down)return;const d=down,dx=e.clientX-d.x,dy=e.clientY-d.y;down=null;if(split&&top_())live_();if(d.day){if(d.pan){grab=null;drift=calm||e.timeStamp-d.at>90?0:clamp(d.v,-9000,9000);since=performance.now();return wake()}return dayOff()}if(d.held)return;if(d.t)grab=null;if(Math.hypot(dx,dy)<8){turned=false;lifted()?0:big?tap(e):here<0?go(under(e),1):go(-1,1)}else if(!d.t&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)&&here>=0)go((here+(dx<0?1:count()-1))%count(),1)};cv.onpointercancel=()=>{if(down?.day&&!down.pan)dayOff();down=null;grab=null}
/* the same choices for a keyboard and a screen reader */
function points(){$('points').innerHTML=`<label><input type="radio" name="stop" value="-1" checked>All of it</label>`+list().map((w,i)=>`<label><input type="radio" name="stop" value="${i}">${w[0]}</label>`).join('')}
$('points').onchange=e=>go(+e.target.value,1);$('home').onclick=()=>scrollTo({top:0,behavior:calm?'instant':'smooth'});
/* the tiny clock turns day into night and night into day */
let leap=0;$('flip').onclick=()=>{if(!S)return;dim=null;hold(6000);const a=hour,b=a+(((a>=RISE+1&&a<SET-.5?NIGHT:11)-a+24)%24),n=++leap,t0=performance.now();(function f(){if(n!=leap||grab)return;const x=calm?1:clamp((performance.now()-t0)/1600);sun(a+(b-a)*ease(x));dirty=true;wake();if(x<1)requestAnimationFrame(f)})()}
$('hour').oninput=e=>{hold();sun(+e.target.value,true);wake()}
/* the words over the parts, and what the wood is made of. Paint colors are RAL Classic, as near as a screen gets (RAL publishes no screen values; these hex codes are common approximations) */
const MATS=[['Black ash','Straight grain. For wood shelves, desks and cabinets.','#3b3633'],['Brown ash','Smoked. For wood shelves, desks and cabinets.','#7a6250'],['Szary antracytowy','RAL 7016','#293133'],['Biały czysty','RAL 9010','#F1ECE1'],['Zielony mszysty','RAL 6005','#2F4538']];let mat=0
const painted_=c=>`Painted front. ${c}. Screen color is approximate.`
function wood(name,line,hex,quiet){K.wood=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);dirty=true;$('mat').textContent=name;if(!quiet){hold();say(name,line);wake()}}
/* the word for the wood opens a list: two woods, a few paints, then every other paint */
const lineFor=m=>/^#(3b3633|7a6250)$/.test(m[2])?m[1]:painted_(m[1])
let PAINT=null;const chips=()=>{const q=$('find').value.trim().toLowerCase(),L=[...MATS,...PAINT.filter(p=>!MATS.some(m=>m[0]==p[0]))].filter(p=>!q||(p[0]+' '+p[1]).toLowerCase().includes(q));$('chips').replaceChildren(...L.map(p=>{const b=document.createElement('button');b.type='button';b.style.setProperty('--c',p[2]);b.innerHTML='<i></i><span></span>';b.lastChild.textContent=p[0]+(/ash$/.test(p[0])?'':' '+p[1]);b.onclick=()=>{wood(p[0],lineFor(p),p[2]);if(phone())shelf_(false)};return b}));if(!L.length)$('chips').textContent='No color by that name here.'}
async function shelf_(on){$('paints').classList.toggle('open',on);$('mat').setAttribute('aria-expanded',on);if(on){if(!phone())$('paints').style.left=clamp($('mat').getBoundingClientRect().left-stage.getBoundingClientRect().left-14,20,W-340)+'px';PAINT??=await fetch('paints.json').then(r=>r.json());chips();if(!phone())$('find').focus({preventScroll:true})}}
$('mat').onclick=()=>shelf_(!$('paints').classList.contains('open'))
$('find').oninput=chips;$('paints').onclick=e=>{if(e.target.id=='done')shelf_(false)};addEventListener('keydown',e=>{if(e.key=='Escape')shelf_(false)});cv.addEventListener('pointerdown',()=>{shelf_(false);$('needs').classList.remove('open')})
$('kinds').innerHTML=KINDS.map((k,i)=>`<label><input type="radio" name="kind" value="${i}"${i?'':' checked'}><span>${k}</span></label>`).join('');$('kinds').addEventListener('click',e=>{if(e.target.name=='kind'&&here>=0&&+e.target.value==kind)go(-1,1)});$('kinds').onchange=e=>{kind=+e.target.value;e.target.closest('label').scrollIntoView({inline:'center',block:'nearest'});sift()}
const SORTS=['By type','By name','By size'];$('sort').onclick=()=>{sort=(sort+1)%3;$('sort').textContent=SORTS[sort];sift()};$('bay').onchange=e=>{bay=+e.target.value;sift()}
wood(...MATS[0],true)
/* ---------- how it's drawn: a word beside the filters in Parts, and the cup of pencils on the big wall ---------- */
const STYLES=[['main','Blue','Ink black, deep blue, slate, denim and eggshell.'],['day','Day and night','Blue at night, in color by day.'],['xray','X-ray','See through, back edges too.'],['ink','Blue night','Line by day, blue by night.'],['color','Color 1','Charcoal blue, verdigris, sun yellow, sand and peach.'],['color2','Color 2','Earth tones: browns, sages and olive.']]   /* it opens in the first; the button and the cup go round all of them */
const next_=()=>(style.n+1)%STYLES.length
const say=(a,b)=>{$('name').textContent=a;$('line').textContent=b;clearTimeout(say.t);say.t=setTimeout(words,2600)}
function style(n,quiet){const[k,name,line]=STYLES[n];style.n=n;K.look=k;stage.dataset.look=k;$('draw').setAttribute('aria-label','Drawing style: '+name+'. Change it');$('draw').title='Drawn in: '+name.toLowerCase();dirty=true;if(spots)paint();if(quiet)return;hold();say(name,line);wake()}
$('draw').onclick=()=>style(next_());style(STYLES.findIndex(q=>q[0]==FIRST[0]),true)

/* ---------- things on the whole wall: point at one and it moves, click it and you get its source, or its part ---------- */
let THINGS=[],SYS=[],CARGO=[],BOOKS=[],book_=null,INFO={},glow=[],at_thing=null,dim=null
fetch('objects.json').then(r=>r.json()).then(j=>{Object.assign(INFO,j,{'rug#0':{name:'Tiger rug',line:'After old Tibetan tiger rugs.',url:'https://www.are.na/kebei-li/tibetan-tiger-rug'}})}).catch(()=>{})
/* books and records you can pull out: only the ones with a name */
let NAMED={};const named=()=>{BOOKS=BOOKS.filter(b=>NAMED[b.n]);for(const b of BOOKS)INFO[b.key]=NAMED[b.n]};fetch('books.json').then(r=>r.json()).then(j=>{NAMED=j;named.on=1;if(BOOKS.length)named()}).catch(()=>{})
const LAMPS=/^(tasklamp|catlamp|ramulus)/,turnZ=a=>[Math.cos(a),-Math.sin(a),0,Math.sin(a),Math.cos(a),0,0,0,1],lean=a=>[Math.cos(a),0,Math.sin(a),0,1,0,-Math.sin(a),0,Math.cos(a)]
/* the fronts of the cabinets on the wall. Each goes to its other state: what stands open shuts, what is shut opens. Hinges in wall coordinates, angles in degrees */
const swing=(ax,deg,P_)=>e=>{const a=deg*Math.PI/180*e,R=ax=='z'?turnZ(a):[1,0,0,0,Math.cos(a),-Math.sin(a),0,Math.sin(a),Math.cos(a)];return[R,p=>K.app(R,p.map((v,i)=>v-P_[i])).map((v,i)=>v+P_[i])]},FRONTS={
  'Cabinet, two doors':[['f:two-l',swing('z',62,[-3828.3,-208,0])],['f:two-r',swing('z',100,[-3283.6,-207.9,0])]],
  'Cabinet, lift-up':[['f:lift',swing('x',70,[0,-208.8,1338.3])]],
  'Cabinet, sliding':[['f:slide',e=>[null,p=>[p[0]+207*e,p[1],p[2]]]]],
  'Cabinet, drop front':[['f:drop',swing('x',-90,[0,-207.9,1036.7])],['f:arm',e=>{/* the stays slide back into the cabinet as the front comes up */const h=[-207.9,1036.7],u=[-162,1192],a=-Math.PI/2*e,l0=[-312.9,1036.7],d=[l0[0]-h[0],l0[1]-h[1]],l=[h[0]+d[0]*Math.cos(a)-d[1]*Math.sin(a),h[1]+d[0]*Math.sin(a)+d[1]*Math.cos(a)],b=Math.atan2(u[1]-l[1],u[0]-l[0])-Math.atan2(u[1]-l0[1],u[0]-l0[0]),R=[1,0,0,0,Math.cos(b),-Math.sin(b),0,Math.sin(b),Math.cos(b)];return[R,p=>{const q=K.app(R,[0,p[1]-l0[0],p[2]-l0[1]]);return[p[0],q[1]+l[0],q[2]+l[1]]}]}]]}
function hero_(h){const all=h.things.map(o=>({...o,e:0,v:0,t:0,a:0,items:HERO.filter(i=>i.o&&(i.o==o.id||i.o.id==o.id)).map(i=>({i,x:i.p[0],y:i.p[1]}))}));SYS=h.sys.map(q=>({...q,e:0,v:0,t:0,a:0}));for(const[name,keys]of Object.entries(FRONTS)){const q=SYS.find(q=>q.name==name);if(q)q.front=keys.map(([k,f])=>[f,all.find(o=>o.key==k)?.items??[]])}book_=h.book;BOOKS=h.books.map((b,n)=>({...b,n,key:'book#'+n,at:[(b.lo[0]+b.hi[0])/2,(b.lo[1]+b.hi[1])/2,b.lo[2]],e:0,v:0,t:0,a:0,items:[]}));if(named.on)named();THINGS=all.filter(o=>!/^[mf]:|~/.test(o.key));THINGS.push({key:'rug#0',at:[130,-1640,0],lo:[-1590,-2761,0],hi:[1850,-519,9],items:[],e:0,v:0,t:0,a:0});
  /* things made of parts that move on their own (moves.js) */
  for(const o of THINGS)if(MOVES[o.key]){o.parts={};o.foot=o.at;o.live=MOVES[o.key].live;o.whole=HERO.filter(i=>i.o?.of===o.id);for(const p of all)if(p.key.startsWith(o.key+'~')){o.parts[p.key.split('~')[1]]=p;for(let a=0;a<3;a++){o.lo[a]=Math.min(o.lo[a],p.lo[a]);o.hi[a]=Math.max(o.hi[a],p.hi[a])}}
    if(o.whole.length){o.bits=[o,...Object.values(o.parts)].flatMap(p=>p.items.map(x=>x.i));HERO=HERO.filter(i=>!o.bits.includes(i))}}
  for(const o of THINGS)if(/^d:/.test(o.key)){o.open=o.hi[1]<-100||/^d:group#49/.test(o.key);o.mid=all.find(m=>m.key=='m'+o.key.slice(1))}
  /* things kept in a drawer: not drawn while it is shut, and they come out with it */
  CARGO=THINGS.filter(o=>o.rides=THINGS.find(d=>d.key==h.in?.[o.key]));THINGS=THINGS.filter(o=>!CARGO.includes(o));
  for(const c of CARGO){const d=c.rides;(d.cargo??=[]).push(c);d.live||=c.live;c.lo[1]-=200;c.hi[1]-=200;c.bits??=c.items.map(x=>x.i);c.whole=[];HERO=HERO.filter(i=>!c.bits.includes(i)&&i.o?.of!==c.id)}}
/* what is under the pointer: of everything the line of sight goes through, the smallest */
/* it stays on a thing until the pointer is well off it, or well inside another */
function find(e){const q=find_(e,3),was=at_thing;if(was?.n>=0||q?.n>=0)return was?.n>=0&&e.pointerType!='mouse'&&find_(e,9,[was])?was:q;return was&&q!=was&&find_(e,9,[was])&&!(q&&find_(e,-4,[q]))?was:q}
/* plain furnishings, like the stump, the ladder and the boxes, don't answer: only what has a source to open or something to do */
const live=q=>/^d:/.test(q.key)||CUP.test(q.key)||LAMPS.test(q.key)||!!MOVES[q.key]?.tap||!!info(q)?.url
/* a book's own spine, unless something stands in front of it or a door hides it */
function find_(e,near,only){const b=stage.getBoundingClientRect(),x=(e.clientX-b.left-W/2)/cam.k,y=(e.clientY-b.top-H/2)/cam.k,V=K.view(cam.yaw??K.ISO[0],cam.pitch??K.ISO[1]),o=[0,1,2].map(a=>cam.c[a]+V[a]*x+V[3+a]*y-(a==2?ZH:0)),d=[V[6],V[7],V[8]],pad=(phone()&&near>0?9:near)/cam.k;let best=null,least=1e12;const hit=(q,pad)=>{let t0=-1e9,t1=1e9;for(let a=0;a<3;a++){if(Math.abs(d[a])<1e-9){if(o[a]<q.lo[a]-pad||o[a]>q.hi[a]+pad)return 0;continue}const m=(q.lo[a]-pad-o[a])/d[a],n=(q.hi[a]+pad-o[a])/d[a];t0=Math.max(t0,Math.min(m,n));t1=Math.min(t1,Math.max(m,n))}return t0<=t1}
  for(const L of only?[only]:[THINGS.filter(live),SYS,CARGO.filter(c=>c.rides.e>.6)])for(const q of L)
    if(hit(q,pad)){const s=(q.hi[0]-q.lo[0])*(q.hi[2]-q.lo[2]);if(s<least){least=s;best=q}}
  if(!only&&near>=0){let b=null,n=1e9;const near_=best?.key?1:8/cam.k;/* the plain books between named ones lean on their neighbor, so the cursor stays put along a row */for(const q of BOOKS)if(hit(q,near_)){const m=Math.abs(o[0]+d[0]*(q.lo[1]-o[1])/d[1]-q.at[0]);if(m<n){n=m;b=q}}if(b&&![...THINGS.filter(live),...SYS].some(q=>(q.key||/^(Display|Cabinet|Drawer)/.test(q.name))&&q.lo[1]<b.lo[1]+20&&hit(q,0)))return b}
  return best}
function point(q,e){if(q===at_thing)return;const was_=at_thing;at_thing=q;if(q?.n>=0&&!q.items.length){const i=q.i_??=book_(q.n);q.items=[{i,x:i.p[0],y:i.p[1]}];i.p[1]-=.6;i.p[2]=ZH+i.z0;i.size=1;HERO.push(i)}tell(q,e);glow=[];K.hot=null;if(q){const kin=was_&&(q.rides==was_||was_.rides==q);since=performance.now();if(!kin)q.t=since;if(!q.key){const V=K.view(cam.yaw??K.ISO[0],cam.pitch??K.ISO[1]),n=V[7]<0?9:-9,at=q.at.map((v,a)=>v+V[6+a]*n+(a==2?ZH:0));glow=q.up?Array.from({length:q.up},(_,i)=>K.upright(at[0],at[2]+i*1219.2,true)).flat().map(i=>({...i,p:[i.p[0],i.p[1]+V[7]*n,i.p[2]]})):[{m:q.m,p:at}];K.hot=new Set([...glow,...(q.front??[]).flatMap(f=>f[1].map(x=>x.i))])}else if(/^d:/.test(q.key)||q.n>=0)K.hot=new Set(q.items.map(x=>x.i))}{const on=q&&(partIn(q)||CUP.test(q.key)||MOVES[q.key]?.tap||info(q)?.url);clearTimeout(point.t);if(on)cv.dataset.on=1;else point.t=setTimeout(()=>cv.dataset.on='',140)}words();dirty=true;wake()}
const info=q=>INFO[q.key?.replace(/^d:|:\d$/g,'')],partIn=q=>q.key?/^d:unit/.test(q.key)?['Drawer unit',24]:null:[q.name,q.w],partNo=n=>PARTS.findIndex(p=>p[1]==(n=='Crate arms'&&mode=='wall'?'Crate drawer':n)),CUP=/^toolcan/
/* the mark for a link that leaves the page */
const OUT='\u2197',OUT_='<svg viewBox="0 0 12 12" width="9" height="9" aria-label="opens another site"><path d="M2.5 9.5 9.3 2.7M3.8 2.2h6v6"/><path d="M2.5 9.5 9.3 2.7M3.8 2.2h6v6"/></svg>'
/* its name, on the wall right above it, or under it when there is no room. x: as near the pointer as the thing is wide */
function label(name,line,x,top,foot,book){const n=$('beside');let c=[];if(book&&cover){c=[document.createElement('canvas')];cover(c[0],{...book,title:book.name,author:book.maker},phone()?96:H<760?104:124);c[0].setAttribute('role','img');c[0].setAttribute('aria-label',book.name)}n.replaceChildren(...c,...[['b',name],['span',line]].filter(q=>q[1]).map(([t,s])=>{const o=document.createElement(t),out=s.endsWith(OUT);o.textContent=out?s.slice(0,-1):s;if(out)o.insertAdjacentHTML('beforeend',OUT_);return o}));n.hidden=!name;if(!name)return;const w=n.offsetWidth,h=n.offsetHeight,y=top-h-10;n.style.left=clamp(x-w/2,12,W-w-12)+'px';n.style.top=(y>(phone()?56:70)?y:Math.min(foot+10,H-h-110))+'px';n.classList.toggle('pale',K.luma(K.tone(hour+clamp(x/W*2-1+(.5-y/H)*.5,-1,1)*K.SPREAD))<K.FLIPS||dusk(y+h/2))}
function tell(q,e){if(!q)return label();const p=partIn(q),i=info(q),D=p&&PARTS[partNo(p[0])];if(!D&&!i)return label();const b=stage.getBoundingClientRect(),V=K.view(cam.yaw??K.ISO[0],cam.pitch??K.ISO[1]);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(let c=0;c<8;c++){const r=K.app(V,[0,1,2].map(a=>(c>>a&1?q.hi:q.lo)[a]+(a==2?ZH:0)-cam.c[a])),x=W/2+r[0]*cam.k,y=H/2+r[1]*cam.k;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  if(q.key=='paper:flightplan')y0-=300*cam.k*(phone()?1.5:1);else if(/^(cover|print):/.test(q.key))y0-=(y1-y0)*(q.key[0]=="p"?.65:phone()?.5:.3);/* they grow as they come forward */if(y1-y0>H*.3)y0=Math.max(y0,e?e.clientY-b.top-14:y0);const x=clamp(e?e.clientX-b.left:(x0+x1)/2,x0,x1);if(CUP.test(q.key))label('Cup of pencils','Draw it in '+['blue palette','day and night','X-ray','blue lines','color 1','color 2'][next_()],x,y0,y1);else D?label(D[1],lineOf(partNo(p[0])),x,q.cargo?-999:y0,y1)   /* below a drawer that holds something, to leave it in view */
    :q.n>=0?label([i.maker,i.year].filter(Boolean).join(', ')+(i.url?OUT:''),i.line,x,y0,y1,i):label(i.name+(i.url?OUT:''),[i.maker,i.year].filter(Boolean).join(', ')||i.line,x,y0,y1)}
function reachFor(q,e){if(CUP.test(q.key)){style(next_());q.t=performance.now();return tell(q,e)}const p=partIn(q);if(p)return toPart(partNo(p[0]),p[1]);if(MOVES[q.key]?.tap){q.t=performance.now();MOVES[q.key].tap().then(()=>wake());return wake()}const u=info(q)?.url;if(!/^https:\/\//.test(u??'')){q.t=performance.now();return wake()}Object.assign(document.createElement('a'),{href:u,target:'_blank',rel:'noopener'}).click()}
/* a finger points with the first tap and opens with the second */
function tap(e){const q=find(e),was=at_thing,finger=e.pointerType!='mouse';if(q&&(!finger||q==was))return reachFor(q,e);if(finger&&(q||was))point(q,e)}
/* how each one moves. e: from 0, at rest, to 1 */
function pose(o,e,T){if(o.front){const x=clamp(e);for(const[f,L]of o.front){const[R,at]=f(x);for(const{i,x:X,y:Y}of L){const p=at([X,Y,i.z0]);i.p[0]=p[0];i.p[1]=p[1];i.p[2]=ZH+p[2];i.R=e?R:null}}return}const wob=Math.exp(-(T-o.t)/380)*Math.sin((T-o.t)/75)*(o==at_thing?1:0),put=(L,x,y,z,R,s)=>{for(const{i,x:X,y:Y}of L){i.p[0]=X+x;i.p[1]=Y+y;i.p[2]=ZH+i.z0+z;i.R=R;i.sc=s}},k=o.key;if(MOVES[k])return MOVES[k](o,e,T,put)
  if(o.n>=0)put(o.items,0,-52*Math.max(e,.01),0);else if(k[1]==':'){const d=(o.open?118:-200)*Math.min(e,1.02);put(o.items,0,d,0);if(o.mid)put(o.mid.items,0,d/2,0);for(const c of o.cargo??[]){c.t=o.t;swap(c,true);MOVES[c.key](c,e,T,put)}}
  else if(/^ladder/.test(k))put(o.items,-190*e,0,0);else if(/^stump/.test(k));else if(/^(bring|lowchair|ramulus)/.test(k))put(o.items,0,0,0,turnZ(.32*e))
  else if(/^stabile/.test(k))put(o.items,0,-60*e,0,turnZ(o.a))
  else if(/^loud/.test(k)){const b=THINGS.some(q=>/^turntable/.test(q.key)&&(q==at_thing||MOVES[q.key]?.on?.()))?Math.abs(Math.sin(T/190)):0;put(o.items,0,-50*e,0,lean(.05*wob),1+.05*b*e+.03*(b?0:e))}
  else if(/^(artwork|monitor)/.test(k))put(o.items,0,-14*e,0,lean(.02*wob))
  else put(o.items,0,-70*e,16*e,lean(.13*wob),1+.1*e)}
/* a thing with moving parts: its parts while it moves, one piece while it rests */
function swap(o,out){if(!o.bits||!!o.out==out)return;o.out=out;const a=out?o.bits:o.whole,b=out?o.whole:o.bits;for(const i of a){i.p[2]=ZH+i.z0;i.size=1;i.grow=1}HERO=[...HERO.filter(i=>!b.includes(i)),...a]}
function stir(dt,T){let on=false;const lp=at_thing&&/^turntable/.test(at_thing.key??'')||THINGS.some(o=>/^turntable/.test(o.key)&&MOVES[o.key]?.on?.()),t=calm?0:1
  for(const o of [...THINGS,...SYS.filter(q=>q.front),...BOOKS.filter(b=>b.items.length)]){const to=big&&(o==at_thing||MOVES[o.key]?.on?.()||at_thing?.rides==o||lp&&/^loud/.test(o.key))?t:0;if(!to&&!o.e&&!o.v)continue;swap(o,true);o.v+=(o.front?(to-o.e)*46-o.v*13.5:(to-o.e)*150-o.v*15)*dt;o.e+=o.v*dt;const spin=/^stabile/.test(o.key);if(spin)o.a=to?o.a+dt*1.1:o.a*Math.exp(-dt*5);if(!to&&Math.abs(o.e)<.002&&Math.abs(o.v)<.02&&Math.abs(o.a)<.005)o.e=o.v=o.a=0;else if(to&&!o.live&&!spin&&!lp&&T-o.t>1800&&Math.abs(o.e-to)<.002)continue;pose(o,o.e,T);on=true;if(!to&&!o.e&&!o.v){swap(o,false);for(const c of o.cargo??[])swap(c,false)}}
  /* a book back in its row is part of the row again */
  for(const o of BOOKS)if(o.items.length&&!o.e&&!o.v&&o!=at_thing){const{i}=o.items[0];i.p[1]=o.items[0].y;HERO=HERO.filter(h=>h!=i);o.items=[];on=true}
  /* hold still on a lamp and the day goes dark, or the night light */
  const lamp=big&&at_thing&&LAMPS.test(at_thing.key??'')&&T-at_thing.t>700&&t;if(lamp&&!dim)dim={h:hour,x:0,to:hour<RISE?11:hour>=SET?13:21.4};if(dim){dim.x=clamp(dim.x+(lamp?dt:-dt)/1.1);sun(lerp(dim.h,dim.to,ease(dim.x)));if(!dim.x&&!lamp)dim=null;on=true}else if(at_thing&&LAMPS.test(at_thing.key??''))on=true
  return on}
/* where a part was opened from, to go back to: the wall, or the list as it was */
let came=null;
function back_(){if(here<0)return;const c=came;came=null;if(!c)return go(-1,1);if(c.part){toPart(PARTS.findIndex(p=>p[1]==c.part),c.bay);came=c.c;return out_()}bay=c.bay;kind=c.kind;for(const e of document.querySelectorAll('#bay input'))e.checked=+e.value==bay;for(const e of document.querySelectorAll('#kinds input'))e.checked=+e.value==kind;const n=here;go(-1,1);lay();stretch();scrollTo({top:c.y,behavior:calm?'instant':'smooth'})}
$('out').onclick=back_;$('all').onclick=e=>{e.preventDefault();view('parts',1);scrollTo({top:topOf('parts'),behavior:calm?'instant':'smooth'})};addEventListener('keydown',e=>{if(e.key=='Escape'&&here>=0&&!$('paints').classList.contains('open')&&!document.documentElement.classList.contains('b-open'))back_()})
function toPart(n,w){if(n<0)return;const c_={y:scrollY,bay,kind};const L=bits(n).flat();point(null);if(L.some(m=>S.D.shapes[m+w])||w==32||MADE[PARTS[n][1]])bay=w;for(const e of document.querySelectorAll('#bay input'))e.checked=+e.value==bay;kind=0;for(const e of document.querySelectorAll('#kinds input'))e.checked=e.value=='0'
  view('parts',1);sift();const at=ORDER.indexOf(n);rollTo(at);s0=gone();go(at,1);acts();came=c_;out_()}

/* ---------- the row under the name: the parts of a layout, or what you can take away of a part ---------- */
const how=n=>here>=0&&(fileOf(ORDER[n])||MADE[PARTS[ORDER[n]][1]])?' Made on demand by OSH Cut, SendCutSend or a similar shop. Not fabricated yet.':''
const button=(t,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=e=>f(b,e);return b}
/* what a part needs that is bought: each line opens its shop page. Alternatives (kinds of wall, of screen) are shown one at a time */
let NEEDS={};const picked={};fetch('needs.json').then(r=>r.json()).then(j=>{NEEDS=j;acts.k=null;words()}).catch(()=>{})
function needs(){const n=SHOW_NEEDS&&here>=0&&mode=='parts'?ORDER[here]:-1,p=n>=0&&NEEDS[PARTS[n][1]],made=n>=0&&MADE[PARTS[n][1]]?.(),box=$('needs');box.classList.remove('open');if(!p){box.replaceChildren();return box.hidden=true}
  const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},w=v=>v&&typeof v=='object'?v[bay]??v[32]??v[24]??v[16]:v,L=[],head=el('h3',null,'Also needed'),shut_=button('Close',()=>{box.classList.remove('open')});shut_.className='shut'
  if(made){const ul=el('ul','madeof');for(const[q,name,say]of made){const li=el('li'),b=button(`${q} × ${name}${say??''}`,()=>{const c=came,from=PARTS[n][1];toPart(PARTS.findIndex(p=>p[1]==name),bay);came={part:from,c,bay};out_()});li.append(b);ul.append(li)}L.push(el('h3',null,'Made of'),ul)}
  L.push(head,shut_)
  const line=q=>{const u=w(q.link),li=el('li'),a=el(u?'a':'span',null,`${w(q.qty)} × ${q.what}`);if(u){a.href=u;a.target='_blank';a.rel='noopener';a.insertAdjacentHTML('beforeend',OUT_)}li.append(a,el('small',null,[q.optional?'Optional. '+q.for:q.for,q.note].filter(Boolean).map(t=>t.replace(/\.$/,'')).join('. ')+'.'));return li}
  const list=el('ul');for(const q of p.needs)if(!q.either)list.append(line(q));if(list.children.length)L.push(list)
  for(const g of new Set(p.needs.map(q=>q.either).filter(Boolean))){const all=p.needs.filter(q=>q.either==g),C=[...new Set(all.map(q=>q.choice))],on=C.includes(picked[g])?picked[g]:C[0],row=el('div','pick'),ul=el('ul');row.setAttribute('role','group');for(const c of C){const b=button(c,()=>{const o=box.classList.contains('open');picked[g]=c;needs();box.classList.toggle('open',o);hold()});b.setAttribute('aria-pressed',c==on);row.append(b)}all.filter(q=>q.choice==on).forEach(q=>ul.append(line(q)));L.push(row,ul)}
  if(p.draft)L.push(el('small','late',p.draft));const top=box.scrollTop;box.replaceChildren(...L);box.hidden=false;box.scrollTop=top}
const out_=()=>{$('out').lastChild.textContent=came?came.part?'Back to the '+came.part.toLowerCase():'Back to the wall':mode=='room'?'All pictures':'All parts'}
const getFile=(n,t)=>onGit(n)?Object.assign(document.createElement('a'),{textContent:t??'Download .step',href:`${GIT}/raw/main/downloads/${fileOf(n)[0]}.zip`,target:'_blank',rel:'noopener'}):cannot?null:button(t??'Download .'+(fileOf(n)?'step':'stl'),b=>take(n,b))
const SHOW_PROMPT=false   /* the Copy prompt button is hidden for now: set true to bring it back */
function acts(){if(here<0)came=null;out_();needs();const box=$('act');if(!S||here<0||mode=='room')return box.replaceChildren();
  const n=ORDER[here],made=MADE[PARTS[n][1]]?.();const more=SHOW_NEEDS&&phone()&&NEEDS[PARTS[n][1]]?[button(made?'What it takes':'Also needed',()=>$('needs').classList.toggle('open'))]:[];box.replaceChildren(...(made?more:[]),...(made?made.map(([,name])=>PARTS.findIndex(p=>p[1]==name)).map(i=>getFile(i,'Download '+PARTS[i][1].toLowerCase().replace('drawer housing','housing'))):[getFile(n)]).filter(Boolean),...(SHOW_PROMPT?[button('Copy prompt',b=>copy(prompt_(n),b))]:[]),...(made?[]:more))}

/* ---------- take a part away: its STEP file (ISO 10303, any CAD program opens it), or words for an agent ---------- */
let MODELS={},saver=null,cannot=false;fetch('models.json').then(r=>r.json()).then(j=>{MODELS=j;acts.k=null;words()}).catch(()=>{});const asked=window.claude?.use?.('downloads').then(d=>{saver=d;cannot=!d;acts()}).catch(()=>{cannot=true;acts()})   // inside Claude a page may only save through this, and not for everyone
/* whether it's a draft comes from the parts list, through models.json: 0 ready, 1 draft, 2 no shop has checked this width */
/* a part's overall size, width x depth x height in cm: the plain view of a part shows this, large, instead of a description */
   const sizeOf=n=>{if(!build.all?.get(n))return'';const{lo,hi}=build.all.get(n),long=PARTS[n][0].some(m=>END[m]),sh=long?PARTS[n][0].map(m=>S.D.shapes[m])[0]:{lo,hi};return[0,1,2].map(a=>+((sh.hi[a]-sh.lo[a])/10).toFixed(1)).join(' × ')+' cm'}
   const SHOW_NEEDS=false   /* the "Also needed" shopping list is hidden for now: set true to bring it back */
   const isDraft=n=>fileOf(n)?fileOf(n)[2]==1:/Draft/.test(PARTS[n][2]),lineOf=n=>PARTS[n][2]+(fileOf(n)?[,' Draft.',' This width is a draft.'][fileOf(n)[2]]??'':''),fileOf=n=>{const m=MODELS[FILED[PARTS[n][1]]??PARTS[n][1]];if(MADE[PARTS[n][1]])return;return m&&(m['']??m[bay]??m[32]??m[24]??m[16])}
/* the housing's files are filed under the whole unit */
const FILED={'Drawer housing':'Drawer unit'}
/* approved parts come from the public parts repo, so anyone can have them; drafts only from here */
const GIT='https://github.com/detroit6/_obiekt',onGit=n=>fileOf(n)&&!isDraft(n)
/* a zip with one file in it is handed over as that file */
async function unzip(buf){const v=new DataView(buf),size=v.getUint32(18,true),at=30+v.getUint16(26,true)+v.getUint16(28,true);return new Response(new Blob([buf.slice(at,at+size)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob()}
/* bought pieces (screws, inserts, slides) have no file of their own: the simplified shape on screen, as STL in mm */
function stl(n){const T=[];for(const e of bits(n)){const o=S.shape(Array.isArray(e)?e[0]:e.m??e);for(const i of o.tri)T.push(o.v[i*3],o.v[i*3+1],o.v[i*3+2])}const c=T.length/9,b=new DataView(new ArrayBuffer(84+c*50));b.setUint32(80,c,true);for(let t=0;t<c;t++){const p=T.slice(t*9,t*9+9),u=[0,1,2].map(a=>p[3+a]-p[a]),w=[0,1,2].map(a=>p[6+a]-p[a]),m=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...m)||1;[...m.map(q=>q/l),...p].forEach((q,j)=>b.setFloat32(84+t*50+j*4,q,true))}return new Blob([b.buffer])}
const flash=(b,t)=>{const was=b.dataset.t??=b.textContent;b.textContent=t;clearTimeout(b.t);b.t=setTimeout(()=>b.textContent=was,2200)}
async function take(n,b){hold();const f=fileOf(n);try{let name,data;if(f){const r=await fetch(`models/${f[0]}.zip`);if(!r.ok)throw Error(r.status);const buf=await r.arrayBuffer();[name,data]=f[1]==1?[f[0]+'.step',await unzip(buf)]:[f[0]+'.zip',new Blob([buf])]}else{name='groma-'+PARTS[n][1].toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.stl';data=stl(n)}
    if(isDraft(n))name=name.replace(/(\.\w+)$/,'-draft$1')
    await asked;if(cannot)return flash(b,'Not available here');if(saver)await saver.save({filename:name,data});else{const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)}flash(b,'Saved')}catch(e){flash(b,e?.code=='declined'?'Not saved':'Download failed')}}
async function copy(t,b){hold();try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();if(!ok)return flash(b,'Copy failed')}flash(b,'Copied')}
function prompt_(n){const[,name,line,k]=PARTS[n],f=fileOf(n),{lo,hi}=build.all.get(n),long=bits(n).some(m=>END[m]),shape=long?bits(n).map(m=>S.D.shapes[m])[0]:{lo,hi},d=[0,1,2].map(a=>shape.hi[a]-shape.lo[a]),cm=v=>(v/10).toFixed(1)
  return`I'm working with a part from _obiekt, an open-source modular shelving system in steel. Help me change it, or design a new part that fits the same system.

Part: ${name}. ${lineOf(n)}
${isDraft(n)?'This part is a draft: not approved or built yet.\n':''}Overall size: ${d.map(v=>v.toFixed(1)).join(' x ')} mm (${d.map(cm).join(' x ')} cm), width x depth x height.
Model: ${MADE[name]?MADE[name]().map(([,m])=>{const i=PARTS.findIndex(p=>p[1]==m),f=fileOf(i);return f?`${m}: ${onGit(i)?`${GIT}/raw/main/downloads/${f[0]}.zip`:f[0]+'.zip'}`:m}).join('. ')+' (STEP, in millimeters). If you can\'t open links, ask me to attach them.':onGit(n)?`${GIT}/raw/main/downloads/${fileOf(n)[0]}.zip (STEP, in millimeters). If you can't open links, ask me to attach it.`:cannot?'I don\'t have the CAD file. Work from the sizes here and ask me for any measurement you need.':f?`I'll attach ${f[1]==1?f[0]+'.step':f[0]+'.zip, which holds '+f[1]+' STEP files'}, in millimeters.`:'a bought piece. I\'ll attach a simplified STL, in millimeters, for fit only.'}

How the system works:
- An upright is two steel plates screwed together: a front 2.4 cm wide and 0.64 cm thick, and a back 1.6 cm wide and 0.48 cm thick. The front overhangs the back by 0.4 cm on each side. They come 122, 61 and 40 cm long.
- The front plate has a slot 0.73 cm wide and 1.3 cm tall every 2.5 cm. Shelves hook into the slots and can be moved without tools.
- Bays are 81, 61 or 40 cm wide. In a bay, the two uprights stand 2.5 cm less than that apart, center to center. Where two bays meet, two uprights stand 0.08 cm apart on one stud, or one double upright 4.8 cm wide takes their place.
- Plain shelves are 0.48 cm A36 steel, laser cut and bent, then blasted and zinc plated. Screws are Torx.
- A level rail is the 120 cm upright on its side. Hooks clip over its top edge, anywhere along it.

Rules:
- ${k<4?'Measure the existing hooks and keep their shape, size and spacing exactly, or the part won\'t fit the uprights.':'Measure whatever touches the slots, the plates or the wall and keep it exactly.'}
- The parts are meant to be made on demand by OSH Cut, SendCutSend or a similar shop. Check their limits for this material and thickness.
- Keep it simple to laser cut and bend, with few parts and visible holes lined up and centered.${1?`
- The approved parts are open hardware under CERN-OHL-S v2 (${GIT}). A changed design that gets passed on has to stay open too.`:''}
- Nothing has been fabricated yet, and nothing has been load tested. Don't state a weight rating.

First ask me what I want to change and which shop or machine I'll use. Then give me a STEP file and a short list of what you changed.`}

if(window.Room)room=Room($('room'),{onpick(i){here=i;hover=null;hold();words();marks();stage.classList.toggle('near',i>=0);wake()},onreach(y){scrollTo({top:topOf('room')+clamp(y,0,long.room),behavior:'instant'})},onhover(i){if(here<0&&i!=hover){hover=i;words();marks();wake()}}})
new IntersectionObserver(e=>{seen=e[0].isIntersecting;wake()}).observe(stage);new ResizeObserver(size).observe(stage)
{const c=K.tone(FIRST[1],FIRST[0]).slice(0,3).map(v=>Math.round(v*255));document.documentElement.style.setProperty('--wait',`rgb(${c})`);}   /* the page waits in the color it opens in; index.html holds the same color for the first moment */
points();words();sun(hour);W=stage.clientWidth;H=stage.clientHeight;paint()
Wall(cv).then(async s=>{try{const h=await s.hero();HERO=h.items;hero_(h);}catch(e){console.error(e)}S=window.S_=s;big=HERO.length&&scrollY-run.offsetTop<(split?innerHeight:H*HS)*(1-SOON)?1:0;stage.classList.toggle('big',!!big);W=0;if(calm)intro=5;else if(big)intro=1.8;requestAnimationFrame(()=>requestAnimationFrame(()=>{stage.classList.add('on');setTimeout(()=>document.documentElement.classList.remove('wait'),600)}));size();wake()}).catch(e=>{console.error(e);stage.classList.add('flat');document.documentElement.classList.remove('wait');style(1,true);sun(9.5);paint()})
window.site_={hour:()=>hour,away(on){covered=on||document.documentElement.classList.contains('b-open');seen=stage.getBoundingClientRect().bottom>0;dirty=true;wake()},go,all:()=>[THINGS,SYS,BOOKS],book:()=>at_thing?.items,zh:()=>ZH,parts:()=>topOf('parts'),find,point,cam:()=>cam,thing:()=>at_thing?.key??at_thing?.name,sun(h){hold();sun(h);wake()},view,at:()=>[mode,here,+hour.toFixed(2),hover,+ex.toFixed(2)],calm(){tour=false;clearTimeout(hold.t);intro=5;rest_=1;if(up()&&!go0)cam=home();for(const i of HERO)i.size=1;for(const i of I){i.grow=1;i.y=0}dirty=true;wake()},still:()=>!running}

}
{
const $=i=>document.getElementById(i),K=Kit,{clamp}=K
/* ---------- the install guide: its pages as pictures, so a new version only means running build/guide.sh ---------- */
{const g=$('guide'),box=$('pages');const show=on=>{g.classList.toggle('open',on);document.body.classList.toggle('lock',on);if(on){if(!box.children.length)for(let i=1;i<=+box.dataset.n;i++){const m=new Image;m.loading='lazy';m.src=`guide/g-${String(i).padStart(2,'0')}.png`;m.alt=`Install guide, page ${i}`;m.width=850;m.height=1100;box.append(m)}$('shut').focus()}};const r=()=>show(false&&location.hash=='#install');   /* the install guide is hidden for now (see index.html): drop `false&&` to bring it back */addEventListener('hashchange',r);$('shut').onclick=()=>{history.replaceState(null,'','#top');show(false)};addEventListener('keydown',e=>{if(e.key=='Escape'&&g.classList.contains('open'))$('shut').click()});r()}

/* on a phone the top one is only its button until it's pressed */
/* the button opens the field and turns into an X that shuts it. Enter, or the button that shows once something is typed, sends it */
for(const f of document.querySelectorAll('.mail')){const i=f.querySelector('input'),x=f.querySelector('.x'),p=f.querySelector('p'),set=on=>{f.classList.toggle('open',on);f.classList.remove('sent');p.textContent='';f.querySelector('.go span').textContent='Sign up';i.removeAttribute('aria-invalid');i.placeholder='Email';x.setAttribute('aria-label',on?'Close':'Stay up to date');if(on)i.focus({preventScroll:true});else x.focus({preventScroll:true})}
  x.onclick=()=>{const on=!f.classList.contains('open');if(!on)i.value='';f.classList.toggle('typed',!!i.value);set(on)};i.oninput=()=>f.classList.toggle('typed',!!i.value);f.onkeydown=e=>{if(e.key=='Escape'&&f.classList.contains('open')){e.stopPropagation();x.click()}}
  f.onsubmit=e=>{e.preventDefault();if(!/^\S+@\S+\.\S+$/.test(i.value)){i.setAttribute('aria-invalid','true');i.value||(i.placeholder='Enter your email');i.focus();return}signup(f)}}
/* sizes, in centimeters */
const SIZES=[['Shelf widths','40, 60, 80'],['Shelf depth','21.2'],['Uprights','120, 60, 40'],['Upright width','2.4'],['Shelves move every','2.5']]
$('sizes').replaceChildren(...SIZES.flatMap(([k,v])=>{const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=k;b.textContent=v+' cm';return[a,b]}))

/* ---------- design your own: the builder (website/builder). Its code, words and extra shapes load when someone opens it ---------- */
let builder;const get_=f=>fetch(f).then(r=>{if(!r.ok)throw Error(f+' '+r.status);return r}),json_=f=>get_(f).then(r=>r.json())
const design=async()=>{if(location.hash!='#your-room'){if(builder)(await builder)?.close();return}
  site_.away(true);const B=await(builder??=(async()=>{const[html]=await Promise.all([get_('builder.html').then(r=>r.text()),new Promise((ok,no)=>{const s=document.createElement('script');s.src='builder.js';s.onload=ok;s.onerror=no;document.head.append(s)})])
    document.body.insertAdjacentHTML('beforeend',html);Builder.fill(Promise.all([json_('hero.json'),json_('objects.json'),MOVES,json_('builder-shapes.json'),json_('books.json'),cover]));return Builder})().catch(e=>{console.error(e);builder=null}))
  if(!B||location.hash!='#your-room')return site_.away(false)
  B.open({hour:site_.hour(),look:K.look,onclose(){if(location.hash=='#your-room')history.replaceState(null,'','#top');site_.away(false)}})}
addEventListener('hashchange',design);design()
}
/* ---------- "Stay up to date": the email goes to a Google script (website/signups), which adds it to a private sheet ---------- */
const SIGNUP='https://script.google.com/macros/s/AKfycbzwfWphQnJqD6Ud3BcM8y_TGnWLv3MNLnqiIHWpXKKoWvWK7UnDVqUMZCJQqZQKTOux/exec' /* the script's address. Empty: nothing is sent and the form says so */
const signup=async f=>{const i=f.querySelector('input'),b=f.querySelector('button:not([type=button])'),label=b.querySelector('span')
  const done=t=>{f.querySelector('p').textContent=t;f.classList.add('sent');f.querySelector('.x').focus({preventScroll:true})}
  if(!SIGNUP)return done('Draft site. Your email was not saved.')
  if(b.disabled)return;b.setAttribute('aria-live','polite');i.removeAttribute('aria-invalid');i.readOnly=b.disabled=true;label.textContent='Saving'
  let r={};const stop=new AbortController,t=setTimeout(()=>stop.abort(),25000)
  /* plain text on purpose: Google's scripts can't answer the check a browser makes before sending JSON */
  try{r=await fetch(SIGNUP,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({email:i.value.trim()}),signal:stop.signal}).then(r=>r.json())}catch{}
  clearTimeout(t);i.readOnly=b.disabled=false
  if(r.ok)return done("Thanks. You're on the list.")
  if(r.why=='email')i.setAttribute('aria-invalid','true')
  label.textContent=r.why=='email'?'Check email':'Not saved, try again';i.focus({preventScroll:true})}
