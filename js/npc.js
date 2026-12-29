// ---- NPC BEHAVIOUR. The people of the 3D floors are employees with a working day.
// Each has a profile (name, unit from the nizom data in Work.UNITS, post, workstation, duty, pace, sociability,
// energy) and a schedule for the day (arrive, work, meetings, coffee, lunch, leave). A two-level state machine:
// the schedule and events give the goal (work, meeting, coffee, lunch, help a visitor, an errand, leave); a goal
// is a plan of steps (walk, queue, sit, stand up, lift, activity). Walking follows the grid routes of walk.js with
// keep-right avoidance, personal space and checks against walls, furniture and people.
// walk.js gives the world (W below) and plays the movement (js/animator.js). No document or window use here.
// Invented for the game, see SOURCES.md: the names, the times of the day, the team meetings, the pace and energy.
const NPC=(()=>{
 const F=['Dilnoza','Malika','Shahnoza','Kamola','Sevara','Munisa','Iroda','Zilola','Nigora','Mohira','Dildora','Hulkar','Sabina','Laylo'];
 const M=['Jasur','Rustam','Bekzod','Javlon','Ulugbek','Sardor','Timur','Davron','Shavkat','Islom','Azamat','Elyor','Botir','Kamron'];
 // the invented colleagues who write to the player in js/workos.js keep their names here
 const NAMED={u6:['Bahrom',false],u22:['Dilshod',false],u24:['Gulchehra',true],u7:['Sherali',false]};
 const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 const hash=str=>{let h=7;for(const c of String(str))h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
 const hm=m=>{m=Math.round(m);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
 const T=(s,...v)=>typeof wt==='function'?wt(s,...v):String(s).replace(/\{(\d)\}/g,(_,k)=>v[k]);
 const L=row=>typeof byLang==='function'?byLang(row):row[0];
 const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

 // ---- the clock: the game's own (career or founder work day). It only moves when the player acts, so while
 // the player stands still the floor runs on a little (one minute every 3 s, at most 20 minutes ahead).
 const DRIFT=20;
 let override=null,base=null,drift=0,dayN=null,ambient=565,now=565,simT=0,closeAt=1080,dayChanged=false;
 function clockTick(dt){
  let b=null,d=1;closeAt=1080;
  if(typeof Career!=='undefined'&&Career.on()&&S.career){b=S.career.clock.min;d=S.career.clock.day}
  else if(typeof Day!=='undefined'&&Day.on()&&S.shift){b=540+S.shift.t;d=S.shift.n;closeAt=S.shift.sp==='night'?1200:1020}
  else d=S?.day||1;
  if(b==null){ambient=Math.min(1020,ambient+dt/3);now=ambient;closeAt=1440}   // free walk: a working day that does not end
  else{if(b!==base){base=b;drift=0}drift=Math.min(DRIFT,drift+dt/3);now=base+drift}
  if(override!=null)now=override;
  if(d!==dayN){dayChanged=dayN!=null;dayN=d}
 }

 // ---- profiles
 const units=(level,room)=>typeof Work!=='undefined'?Work.UNITS.filter(u=>u.floor===level&&u.room===room):[];
 function postName(p){if(!p)return '';return typeof WorkOS!=='undefined'?WorkOS.posName(p):L(p.name)}
 function profile({level,room,k,kind,used,id,name,female,job,unitId}){
  const us=units(level,room?.i),u=unitId?Work.unit(unitId):us.length?us[k%us.length]:null,R=rnd(hash([level,room?.i,k,kind,id].join('/')));
  if(!name){
   const named=u&&NAMED[u.id];
   if(named&&k===1&&!used.has(named[0]))[name,female]=named;
   else{female=R()<.5;const pool=female?F:M;let j=Math.floor(R()*pool.length);for(let n=0;n<pool.length&&used.has(pool[j]);n++)j=(j+1)%pool.length;name=pool[j]}
  }
  used.add(name);
  const posts=u?.pos?[...u.pos].sort((a,b)=>b.rank-a.rank):null,post=posts?posts[Math.min(posts.length-1,k===0?0:k)]:null;
  const duty=u&&typeof WorkOS!=='undefined'?(WorkOS.duty(u).sum||''):'';
  return {id:id??(3000+level*100+(room?.i??0)*5+k),name,female:!!female,kind,k,room:room?.i??null,roomName:room?.name||'',
   unit:u?.id||null,unitName:u?L(u.name):(room?.name||'IT-Park'),deep:u?.deep||null,post:job||postName(post)||T('Specialist'),duty,
   social:R(),pace:1.02+R()*.26,e0:76+R()*18,seat:null,spot:null}
 }

 // ---- the schedule of a day: arrive, work, meetings, coffee, lunch, leave (minutes since midnight)
 function schedule(p,day,meetings,hasCafe){
  const R=rnd(p.id*131+day*977+7),s={};
  s.arrive=515+R()*40;                                   // 08:35-09:15
  s.leave=(closeAt>=1440?1440:closeAt-8+R()*26);
  const c1=618+R()*50;s.coffee=[c1,c1+9+R()*7];         // about 10:20-11:10
  const lu=752+R()*50,out=!hasCafe||R()<.4;s.lunch=[lu,lu+38+R()*12,out];
  const c2=905+R()*60;s.coffee2=p.social>.45||p.e0<84?[c2,c2+8+R()*6]:null;
  s.meetings=meetings.filter(m=>m.who.includes(p.id));
  return s
 }
 function blockAt(s,t){
  if(t<s.arrive)return {kind:'away',until:s.arrive};
  if(t>=s.leave)return {kind:'leave'};
  const m=s.meetings.find(m=>t>=m.from&&t<m.to);if(m)return {kind:'meeting',m,until:m.to};
  if(t>=s.lunch[0]&&t<s.lunch[1])return {kind:'lunch',out:s.lunch[2],until:s.lunch[1]};
  for(const c of [s.coffee,s.coffee2])if(c&&t>=c[0]&&t<c[1])return {kind:'coffee',until:c[1]};
  return {kind:'work'}
 }
 function energyAt(p,s,t){
  let e=p.e0-Math.max(0,Math.min(t,s.leave)-s.arrive)/60*5.5;
  if(t>s.coffee[1])e+=14;if(t>s.lunch[1])e+=20;if(s.coffee2&&t>s.coffee2[1])e+=9;
  return Math.round(clamp(e,8,100))
 }
 // team meetings of the units on this floor, one each, in the floor's meeting rooms; the career calendar adds its own
 function meetingsOf(staff,rooms,day){
  if(!rooms.length)return [];
  const SLOTS=[600,660,690,840,870,930,960],busy=new Set(),out=[],byUnit=new Map();
  for(const p of staff)if(p.unit){if(!byUnit.has(p.unit))byUnit.set(p.unit,[]);byUnit.get(p.unit).push(p)}
  const c=typeof Career!=='undefined'&&Career.on()&&S.career;
  if(c)for(const e of c.cal)if(e.day===c.clock.day&&e.room==='meet'&&byUnit.has(c.dept)){
   const who=byUnit.get(c.dept);out.push({from:e.min,to:e.min+15,room:rooms[0],unit:c.dept,what:e.what,who:who.map(p=>p.id),lead:who[0].id,player:true});busy.add(e.min+'/'+rooms[0].i)
  }
  for(const [u,who] of [...byUnit].sort()){
   if(who.length<2)continue;
   const R=rnd(hash(u)+day*31);let n=Math.floor(R()*SLOTS.length);
   for(let tries=0;tries<SLOTS.length*rooms.length;tries++,n++){
    const from=SLOTS[n%SLOTS.length],room=rooms[Math.floor(n/SLOTS.length)%rooms.length];
    if(busy.has(from+'/'+room.i)||out.some(m=>m.unit===u&&Math.abs(m.from-from)<60))continue;
    busy.add(from+'/'+room.i);out.push({from,to:from+30,room,unit:u,what:'team',who:who.map(p=>p.id),lead:who[0].id});break
   }
  }
  return out
 }

 // ---- shared places: stations with queues (coffee, water, fridge, printer, lifts) and claimed seats
 let stations={},claims=new Map(),routeBudget=2,list=[],meetings=[],W=null;
 function station(key,machine,face){
  if(stations[key])return stations[key];
  const c=W.cell(machine[0],machine[1]);if(!c)return null;
  const yaw=face??Math.atan2(machine[0]-c[0],machine[1]-c[1]),spots=[c];let last=c,dir=Math.atan2(c[0]-machine[0],c[1]-machine[1]);
  for(let i=1;i<5;i++){
   let p=null;
   for(const turn of [0,.7,-.7,1.4,-1.4]){const a=dir+turn,q=[last[0]+Math.sin(a)*.8,last[1]+Math.cos(a)*.8];if(W.clear(q[0],q[1],.24)){p=q;dir=a;break}}
   if(!p)break;spots.push(p);last=p
  }
  return stations[key]={key,machine,yaw,spots,line:[]}
 }
 function liftStation(l){
  const key='lift'+l.x+'/'+l.z;if(stations[key])return stations[key];
  const yaw=Math.atan2(l.s,0),spots=[];
  for(const [a,b] of [[.62,.5],[.62,-.5],[1.12,0],[1.12,.85],[1.12,-.85]]){const x=l.x-l.s*a,z=l.z+b;if(W.clear(x,z,.2))spots.push([x,z])}
  return stations[key]={key,machine:[l.x,l.z],yaw,spots,line:[],lift:l}
 }
 const join=(st,o)=>{if(!st.line.includes(o))st.line.push(o)};
 const quit=(st,o)=>{const i=st.line.indexOf(o);if(i>=0)st.line.splice(i,1)};
 function seatsIn(r){return W.anchors().map((a,i)=>({a,i})).filter(({a})=>a.name==='seat'&&W.inside(r,a.at.x,a.at.z)).map(({a,i})=>({i,x:a.at.x,z:a.at.z,yaw:Math.atan2(a.dir[0],a.dir[1])}))}
 function claimSeat(r,o){
  const free=seatsIn(r).filter(s=>(!claims.has(s.i)||claims.get(s.i)===o)&&(approach(s),s.out>.25));
  const s=free.sort((a,b)=>Math.hypot(a.x-o.root.position.x,a.z-o.root.position.z)-Math.hypot(b.x-o.root.position.x,b.z-o.root.position.z))[0];
  if(s)claims.set(s.i,o);return s||null
 }
 const release=o=>{for(const [k,v] of claims)if(v===o&&k!==o.npc.p.seat?.i)claims.delete(k)};
 function approach(s){
  if(s.out==null){s.out=.48;for(const d of [.44,.38,.32,.26,.2]){if(W.clear(s.x+Math.sin(s.yaw)*d,s.z+Math.cos(s.yaw)*d,.04)){s.out=d+.04;break}if(d===.2)s.out=.24}}
  const d=s.out-.04;return [s.x+Math.sin(s.yaw)*d,s.z+Math.cos(s.yaw)*d]
 }
 // a free standing place in a room, away from the others standing there
 function spotIn(r,o,near){
  const [a,b,w,d]=r.rects[0],R=rnd(o.npc.p.id+simT*1000|0);let best=null,score=-1e9;
  for(let n=0;n<14;n++){
   const c=W.cell(a+.4+R()*(w-.8),b+.4+R()*(d-.8),(x,z)=>W.inside(r,x,z));if(!c)continue;
   let sc=0;for(const q of list)if(q!==o&&q.npc.spot){const dd=Math.hypot(q.npc.spot[0]-c[0],q.npc.spot[1]-c[1]);if(dd<.85)sc-=10;else if(near&&dd<1.7)sc+=2}
   if(sc>score){score=sc;best=c}
  }
  return best
 }
 const cyc=(acts,period)=>n=>acts[Math.floor((simT+n.phase)/period)%acts.length];

 // ---- goals
 function desire(o,t){
  const n=o.npc,p=n.p,s=n.sched;
  if(n.forced)return n.forced;
  const b=blockAt(s,t);
  if(b.kind!=='work')return b;
  // the unit the story needs stays at its desk; a visitor in the room is helped by the host
  if(p.kind==='desk'&&p.k===0){
   if(W.goalRoom()===p.room)return {kind:'work'};
   const vis=W.people().find(q=>q.kind==='return'&&q.room?.i===p.room);
   if(vis)return {kind:'help',who:vis}
  }
  if(n.errand)return n.errand;
  return b
 }
 const same=(a,b)=>a&&b&&a.kind===b.kind&&a.m===b.m&&a.who===b.who&&a.sub===b.sub&&a.out===b.out;

 function plan(o,g){
  const n=o.npc,p=n.p,steps=[];
  release(o);n.spot=null;
  if(n.hidden&&g.kind!=='away'&&g.kind!=='leave'&&!(g.kind==='lunch'&&g.out))steps.push({t:'liftIn'});
  if(o.seat)steps.push({t:'stand'});
  const sitAt=(seat,act)=>{const [x,z]=approach(seat);steps.push({t:'go',x,z},{t:'glide',x,z,yaw:seat.yaw},{t:'sit',seat,act})};
  switch(g.kind){
   case 'away':case 'leave':if(!n.hidden)steps.push({t:'liftOut'});break;
   case 'work':
    if(p.seat)sitAt(p.seat,'type');
    else if(p.spot)steps.push({t:'go',x:p.spot[0],z:p.spot[1]},{t:'do',act:cyc(['idle','phone','idle','documentsCheck'],14),dur:Infinity,yaw:p.spotYaw});
    break;
   case 'meeting':{
    const m=g.m,r=m.room;
    if(m.lead===p.id&&!m.player){
     const c=W.cell(r.x+r.dx*.2,r.z+r.dz*.2,(x,z)=>W.inside(r,x,z))||[r.x,r.z];
     steps.push({t:'go',x:c[0],z:c[1]},{t:'do',act:cyc(['present','moderate','talk'],9),dur:Infinity,face:()=>[r.x+r.dx*1.4,r.z+r.dz*1.4]})
    }else{
     const seat=claimSeat(r,o);
     if(seat)sitAt(seat,'sit');
     else{const c=spotIn(r,o)||[r.x,r.z];steps.push({t:'go',x:c[0],z:c[1]},{t:'do',act:'listen',dur:Infinity,face:()=>[r.x+r.dx*.2,r.z+r.dz*.2]})}
    }
    break}
   case 'coffee':case 'lunch':{
    const cafe=W.cafe();
    if(!cafe||g.kind==='lunch'&&g.out){if(!n.hidden)steps.push({t:'liftOut'});break}
    if(g.kind==='coffee'){const st=W.coffee()&&station('coffee',W.coffee());if(st)steps.push({t:'queue',st,use:7,act:'drinkIdle'})}
    else{const fr=W.anchors().find(a=>a.name==='fridge'&&W.inside(cafe,a.at.x,a.at.z));const st=fr&&station('fridge',[fr.at.x,fr.at.z]);if(st)steps.push({t:'queue',st,use:4,act:'door'})}
    const seat=g.kind==='lunch'&&claimSeat(cafe,o);
    if(seat)sitAt(seat,'sit');
    else steps.push({t:'chat',room:cafe});
    break}
   case 'help':{
    const v=g.who.root.position,r=g.who.room;
    const c=W.cell(v.x+(r?.dx??0)*.9,v.z+(r?.dz??0)*.9,(x,z)=>{const d=Math.hypot(x-v.x,z-v.z);return d>.7&&d<1.3})||[v.x+.9,v.z];
    steps.push({t:'go',x:c[0],z:c[1]},{t:'do',act:cyc(['talk','listen','documentsCheck','talk'],7),dur:Infinity,face:()=>[v.x,v.z]});
    g.who.faceTo=o;break}
   case 'errand':{
    if(g.sub==='colleague'){
     const c=g.with,v=c.root.position;
     const spot=W.cell(v.x,v.z,(x,z)=>{const d=Math.hypot(x-v.x,z-v.z);return d>.8&&d<1.4})||[v.x+1,v.z];
     steps.push({t:'go',x:spot[0],z:spot[1]},{t:'do',act:cyc(['talk','listen'],5),dur:16+p.social*16,face:()=>[v.x,v.z],start:()=>{c.npc.chat=o},end:()=>{if(c.npc.chat===o)c.npc.chat=null}})
    }else if(g.st)steps.push({t:'queue',st:g.st,use:g.sub==='printer'?7:5,act:g.sub==='printer'?'documentsCheck':'drinkIdle'});
    steps.push({t:'end'});
    break}
  }
  n.goal=g;n.steps=steps;n.si=0
 }

 // ---- moving
 function others(o){
  const out=[],pl=W.player();out.push({x:pl.x,z:pl.z,r:.55,player:true});
  for(const q of W.people())if(q!==o&&!q.npc?.hidden){const v=q.root.position;out.push({x:v.x,z:v.z,r:q.seat?.4:.5,q})}
  return out
 }
 // a step to (x, z) may not end inside a wall or closer to a person than personal space (moving away is allowed)
 function free(o,x,z,near){
  const v=o.root.position;
  if(!W.clear(x,z,.13)&&W.clear(v.x,v.z,.13))return false;   // from inside a margin (a chair) any step out is allowed
  for(const a of near){const d1=Math.hypot(a.x-x,a.z-z);if(d1<a.r&&d1<Math.hypot(a.x-v.x,a.z-v.z)-.002)return false}
  return true
 }
 function turnTo(o,yaw,dt){
  const e=wrap(yaw-o.root.rotation.y),rate=(1.6+3.4*Math.min(1,Math.abs(e)))*dt;
  o.root.rotation.y+=Math.sign(e)*Math.min(Math.abs(e),rate);return Math.abs(e)<.07
 }
 function follow(o,s,dt){
  const n=o.npc,v=o.root.position;
  let [tx,tz]=s.path[s.wi],dx=tx-v.x,dz=tz-v.z,d=Math.hypot(dx,dz);
  const last=s.wi===s.path.length-1;
  if(d<(last?.09:.32)){s.wi++;if(s.wi>=s.path.length){n.speed=0;return true}[tx,tz]=s.path[s.wi];dx=tx-v.x;dz=tz-v.z;d=Math.hypot(dx,dz)}
  const want=Math.atan2(dx,dz),fx=Math.sin(want),fz=Math.cos(want),near=others(o);
  let lat=0,slow=1;
  for(const a of near){
   const ox=a.x-v.x,oz=a.z-v.z,od=Math.hypot(ox,oz);if(od>1.6||od<1e-3)continue;
   const ahead=(ox*fx+oz*fz)/od;if(ahead<.2)continue;
   const side=ox*fz-oz*fx,str=(1.6-od)/1.6*ahead;   // side > 0: on my left
   lat+=(side<-.15*od?1:-1)*str;                     // keep right; pass what is on the right on its left
   if(od<.85&&ahead>.55&&!(a.q?.npc&&a.q.npc.speed>.3&&s.blocked<1))slow=Math.min(slow,clamp((od-.58)/.27,0,1))
  }
  // the sideways push is smoothed, so a crowd does not make people swing from side to side on the spot
  n.lat=(n.lat||0)+(clamp(lat,-.85,.85)-(n.lat||0))*Math.min(1,dt*2.5);
  const head=want+n.lat;
  turnTo(o,head,dt);
  const align=Math.cos(wrap(head-o.root.rotation.y));
  const target=n.p.pace*slow*Math.max(align>.35?align:0,slow>.05?.18:0)*(last&&d<.7?Math.max(.3,d/.7):1);
  n.speed+=clamp(target-n.speed,-dt*3.5,dt*2.2);
  const step=n.speed*dt,y=o.root.rotation.y;
  let nx=v.x+Math.sin(y)*step,nz=v.z+Math.cos(y)*step;
  if(step>0&&!free(o,nx,nz,near)){nx=v.x+fx*step;nz=v.z+fz*step;if(!free(o,nx,nz,near)){nx=v.x;nz=v.z;n.speed*=.5}}
  const moved=Math.hypot(nx-v.x,nz-v.z);v.x=nx;v.z=nz;
  if(moved<dt*.08)s.blocked+=dt;else s.blocked=Math.max(0,s.blocked-dt*1.5);
  // stuck: first a step aside to the right, then a new route, then a step back to let the other pass
  if(s.blocked>2.2&&!s.aside){
   s.aside=1;const ry=want-Math.PI/2,ax=v.x+Math.sin(ry)*.5,az=v.z+Math.cos(ry)*.5;
   if(W.clear(ax,az,.2))s.path.splice(s.wi,0,[ax,az])
  }
  if(s.blocked>5.5&&s.aside===1){s.aside=2;s.path=null;return false}
  if(s.blocked>9){s.blocked=0;s.aside=0;const bx=v.x-fx*.45,bz=v.z-fz*.45;if(W.clear(bx,bz,.2))s.path=[[bx,bz],...(s.path||[]).slice(s.wi)];s.wi=0;n.pause=2+Math.random()*2}
  return false
 }
 function glide(o,s,dt){
  const n=o.npc,v=o.root.position,dx=s.x-v.x,dz=s.z-v.z,d=Math.hypot(dx,dz);
  if(d>.03){const k=Math.min(d,dt*.55);v.x+=dx/d*k;v.z+=dz/d*k;n.speed=.5;if(d>.15)turnTo(o,Math.atan2(dx,dz),dt);return false}
  n.speed=0;return s.yaw==null||turnTo(o,s.yaw,dt)
 }

 // ---- running a step: returns true when it is finished
 function run(o,s,dt){
  const n=o.npc,v=o.root.position;n.activity='idle';
  switch(s.t){
   case 'go':
    if(Math.hypot(s.x-v.x,s.z-v.z)<.12){n.speed=0;return true}
    if(!s.path){
     if(routeBudget<=0){n.speed=0;return false}
     routeBudget--;const r=W.route(v.x,v.z,s.x,s.z);
     s.path=r.length?r:[[s.x,s.z]];s.wi=0;s.blocked=s.blocked||0;
     const e=s.path[s.path.length-1];if(Math.hypot(e[0]-s.x,e[1]-s.z)>.05&&W.clear(s.x,s.z,.1))s.path.push([s.x,s.z])
    }
    return follow(o,s,dt);
   case 'glide':return glide(o,s,dt);
   case 'stand':
    n.speed=0;
    if(n.far&&o.anim){o.anim.state.seated=false;o.seat=null;o.seatK=0;const [x,z]=approach(o.npc.lastSeat||{x:v.x,z:v.z,yaw:0,out:.04});v.x=x;v.z=z;return true}
    if(!o.anim||!o.anim.state.seated&&o.anim.current!=='sitDown'&&o.anim.current!=='standUp'&&(o.seatK??0)<.05){o.seat=null;return true}
    return false;
   case 'sit':
    n.speed=0;if(o.seat!==s.seat){o.seat=s.seat;o.seatK=0;n.lastSeat=s.seat}
    if(n.far&&o.anim&&!o.anim.state.seated){o.anim.sitNow(s.act==='type'?'type':'sitIdle');o.seatK=1;v.x=s.seat.x-Math.sin(s.seat.yaw)*.04;v.z=s.seat.z-Math.cos(s.seat.yaw)*.04;o.root.rotation.y=s.seat.yaw}
    n.activity=n.chat?'sit':s.act;return false;
   case 'do':
    n.speed=0;if(!s.on){s.on=1;s.left=s.dur;s.start&&s.start()}
    if(s.face){const [fx,fz]=s.face();if(Math.hypot(fx-v.x,fz-v.z)>.2)turnTo(o,Math.atan2(fx-v.x,fz-v.z),dt)}else if(s.yaw!=null)turnTo(o,s.yaw,dt);
    n.activity=typeof s.act==='function'?s.act(n):s.act;
    if((s.left-=dt)<=0){s.end&&s.end();return true}return false;
   case 'queue':{
    const st=s.st;join(st,o);
    const i=st.line.indexOf(o),sp=st.spots[Math.min(i,st.spots.length-1)];
    if(Math.hypot(sp[0]-v.x,sp[1]-v.z)>.14){
     if(!s.leg||s.leg.x!==sp[0]||s.leg.z!==sp[1])s.leg={t:'go',x:sp[0],z:sp[1]};
     run(o,s.leg,dt);n.activity='idle';return false
    }
    n.speed=0;turnTo(o,i===0?st.yaw:Math.atan2(st.spots[Math.max(0,i-1)][0]-v.x,st.spots[Math.max(0,i-1)][1]-v.z),dt);
    if(i===0){n.activity=s.act;s.use-=dt;if(s.use<=0){quit(st,o);return true}}
    else n.activity=i>1&&n.p.social<.4?'phone':'idle';
    return false}
   case 'chat':{
    if(!n.spot)n.spot=spotIn(s.room,o,n.p.social>.4);
    if(!n.spot)return false;
    if(Math.hypot(n.spot[0]-v.x,n.spot[1]-v.z)>.14){if(!s.leg)s.leg={t:'go',x:n.spot[0],z:n.spot[1]};run(o,s.leg,dt);return false}
    n.speed=0;
    let mate=null,md=1.9;for(const q of list)if(q!==o&&q.npc.spot&&!q.npc.hidden){const d=Math.hypot(q.root.position.x-v.x,q.root.position.z-v.z);if(d<md){md=d;mate=q}}
    if(mate)turnTo(o,Math.atan2(mate.root.position.x-v.x,mate.root.position.z-v.z),dt);
    n.activity=mate?cyc(['drink','talk','listen','drink','listen'],6)(n):cyc(['drink','drinkIdle','phone'],9)(n);
    return false}
   case 'liftOut':{
    if(!s.l){const score=l=>Math.hypot(l.x-v.x,l.z-v.z)+2.2*liftStation(l).line.length;s.l=W.lifts().filter(l=>l!==W.playerCab()).sort((a,b)=>score(a)-score(b))[0];s.st=liftStation(s.l);s.phase='go'}
    const l=s.l,st=s.st;
    if(s.phase==='go'){
     join(st,o);const qi=st.line.indexOf(o),sp=st.spots[Math.min(qi,st.spots.length-1)]||[l.x-l.s*.9,l.z];
     // near the lift and unable to get closer: wait here, the doors are in sight
     const close=Math.hypot(l.x-l.s*.7-v.x,l.z-v.z)<(qi>=st.spots.length?3.2:2.2)&&(s.leg?.blocked||0)>.6;
     if(!close&&Math.hypot(sp[0]-v.x,sp[1]-v.z)>.14){if(!s.leg||s.leg.x!==sp[0]||s.leg.z!==sp[1])s.leg={t:'go',x:sp[0],z:sp[1]};run(o,s.leg,dt);return false}
     s.phase=l.npcCall>simT?'wait':'press';s.time=0
    }
    n.speed=0;s.time+=dt;
    if(s.phase==='press'){n.activity='press';n.pressAt=[l.x-l.s*.083,1.24,l.z+1.07];turnTo(o,Math.atan2(-l.s*.083+l.x-v.x,l.z+1.07-v.z),dt);
     if(s.time>1.6){l.npcCall=simT+4+Math.random()*4;s.phase='wait'}return false}
    if(s.phase==='wait'){turnTo(o,st.yaw,dt);n.activity=n.p.social<.5?'phone':'idle';
     if(simT>=l.npcCall){l.npcOpen=simT+6;if(W.liftDoor(l)>.85){
      // a place in the cab away from the others going in
      const taken=list.filter(q=>q!==o&&q.npc.steps[q.npc.si]?.l===l&&q.npc.steps[q.npc.si]?.cab).map(q=>q.npc.steps[q.npc.si].cab);
      for(let k=0;k<12&&!s.cab;k++){const c=[l.x+l.s*(.95+Math.random()*.7),l.z+(Math.random()-.5)*1.5];if(taken.every(t=>Math.hypot(t[0]-c[0],t[1]-c[1])>.5))s.cab=c}
      if(s.cab)s.phase='enter'}}return false}
    if(s.phase==='enter'){l.npcOpen=Math.max(l.npcOpen||0,simT+1.5);if(glide(o,{x:s.cab[0],z:s.cab[1],yaw:-Math.atan2(l.s,0)},dt*2.2)){s.phase='in';s.time=0}return false}
    if(s.phase==='in'&&s.time>1){quit(st,o);n.hidden=true;o.seat=null;return true}
    return false}
   case 'liftIn':{
    if(!s.l){
     s.l=W.lifts().filter(l=>l!==W.playerCab())[Math.floor(Math.random()*4)%W.lifts().length]||W.lifts()[0];const l=s.l;
     v.x=l.x+l.s*(1.1+Math.random()*.4);v.z=l.z+(Math.random()-.5)*.8;o.root.rotation.y=Math.atan2(-l.s,0);
     if(!(l.npcArrive>simT))l.npcArrive=simT+1+Math.random()*3;s.phase='wait'
    }
    const l=s.l;n.speed=0;
    if(s.phase==='wait'){if(simT>=l.npcArrive)l.npcOpen=Math.max(l.npcOpen||0,simT+3);
     if(W.liftDoor(l)>.8){
      let best=null;for(let k=0;k<10;k++){const c=[l.x-l.s*(.7+Math.random()*.6),l.z+(Math.random()-.5)*1.2];if(others(o).every(a=>Math.hypot(a.x-c[0],a.z-c[1])>.7)){best=c;break}}
      if(!best){l.npcArrive=simT+1.5;return false}
      n.hidden=false;s.phase='out';s.to=best}return false}
    l.npcOpen=Math.max(l.npcOpen||0,simT+1);
    return glide(o,{x:s.to[0],z:s.to[1]},dt*2.2)}
   case 'end':n.errand=null;n.goal=null;return true
  }
  return true
 }

 // ---- thinking: the goal now; a new goal makes a new plan
 function think(o,t){
  const n=o.npc,g=desire(o,t);
  if(same(g,n.goal))return;
  plan(o,g)
 }
 // errands: now and then a purposeful walk while working (a colleague, the printer, water when tired)
 function errands(o,t,dt){
  const n=o.npc,p=n.p;
  if(n.goal?.kind!=='work'||!o.seat||n.errand||(n.workFor=(n.workFor||0)+dt)<n.nextErrand)return;
  n.workFor=0;n.nextErrand=70+Math.random()*170;
  if(list.filter(q=>q.npc.errand).length>=Math.max(1,list.length/6))return;
  const e=energyAt(p,n.sched,t),r=Math.random(),cafe=W.cafe();
  if(e<55&&cafe&&W.water()){const st=station('water',W.water());if(st)return n.errand={kind:'errand',sub:'water',st}}
  if(r<p.social){
   const mates=list.filter(q=>q!==o&&q.npc.p.unit&&q.npc.p.unit===p.unit&&q.npc.goal?.kind==='work'&&q.seat&&!q.npc.chat);
   if(mates.length)return n.errand={kind:'errand',sub:'colleague',with:mates[Math.floor(Math.random()*mates.length)]}
  }
  const pr=W.anchors().find(a=>a.name==='printer-output');
  if(pr&&r>.6){const st=station('printer',[pr.at.x,pr.at.z]);if(st)n.errand={kind:'errand',sub:'printer',st}}
 }

 // ---- setting up a floor: profiles in, schedules made, everyone placed where the time of day puts them
 function setup(world,people){
  W=world;stations={};claims=new Map();list=people.filter(o=>o.npc);
  for(const o of list)if(o.npc.p.seat)claims.set(o.npc.p.seat.i,o);
  meetings=meetingsOf(list.map(o=>o.npc.p),W.places().filter(r=>r.type==='meet'),dayN??1);
  const t=now,hasCafe=!!W.cafe();
  for(const o of list){
   const n=o.npc;n.sched=schedule(n.p,dayN??1,meetings,hasCafe);n.phase=Math.random()*20;n.nextErrand=15+Math.random()*120;n.speed=0;
   const g=desire(o,t);plan(o,g);settle(o)
  }
 }
 // jump to the end of the current plan at once (when a floor is built, nobody is seen walking in from nowhere)
 function settle(o){
  const n=o.npc,v=o.root.position;n.hidden=false;
  for(const s of n.steps){
   if(s.t==='go'||s.t==='glide'){v.x=s.x;v.z=s.z;if(s.yaw!=null)o.root.rotation.y=s.yaw}
   else if(s.t==='liftOut'){n.hidden=true;o.seat=null;const l=W.lifts()[0];v.x=l.x+l.s*1.3;v.z=l.z}
   else if(s.t==='sit'){o.seat=s.seat;o.seatK=1;n.lastSeat=s.seat;v.x=s.seat.x-Math.sin(s.seat.yaw)*.04;v.z=s.seat.z-Math.cos(s.seat.yaw)*.04;o.root.rotation.y=s.seat.yaw;o.anim?.sitNow(s.act==='type'?'type':'sitIdle')}
   else if(s.t==='chat'){const c=spotIn(s.room,o,true);if(c){n.spot=c;v.x=c[0];v.z=c[1]}}
   else if(s.t==='queue'){n.steps=n.steps.filter(x=>x!==s);continue}
  }
  n.steps=n.steps.filter(s=>!['go','glide','liftIn','liftOut','stand','queue'].includes(s.t));n.si=0;
  if(!n.steps.length&&n.goal?.kind!=='away'&&n.goal?.kind!=='leave')n.steps=[{t:'do',act:'idle',dur:Infinity}]
 }

 // ---- every frame: the clock, then each person; far people (not drawn) think and move 4 times a second
 function update(dt,world){
  W=world;simT+=dt;clockTick(dt);routeBudget=2;
  if(dayChanged){dayChanged=false;setup(W,W.people());return}
  const pl=W.player();
  for(const o of list){
   const n=o.npc,v=o.root.position,far=Math.hypot(v.x-pl.x,v.z-pl.z)>18;
   n.acc=(n.acc||0)+dt;if(far&&n.acc<.25)continue;
   const step=Math.min(n.acc,.3);n.acc=0;n.far=far;
   if(n.pause>0){n.pause-=step;n.speed=0;continue}
   if(W.active()===o||o.hold){n.speed=0;continue}    // in a conversation with the player (or held by a test)
   if((n.thinkT=(n.thinkT||0)-step)<=0){n.thinkT=.5;think(o,now);errands(o,now,.5)}
   if(n.si<n.steps.length&&run(o,n.steps[n.si],step))n.si++;
   if(n.si>=n.steps.length&&n.goal?.kind==='errand')n.errand=null;
   if(n.si>=n.steps.length)n.speed=0;
   // standing about with nothing to do: face a player who comes near
   if(!n.speed&&!o.seat&&n.steps[n.si]?.t!=='do'&&n.steps[n.si]?.t!=='queue'&&Math.hypot(v.x-pl.x,v.z-pl.z)<2.4)turnTo(o,Math.atan2(pl.x-v.x,pl.z-v.z),step)
  }
 }

 // ---- what the game shows: the current task, where someone is, the day
 const DEEP={reg:'Checking applications for resident status',monit:'Reviewing reports of residents',recruit:'Reviewing candidates for vacancies',data:'Preparing analytics'};
 function task(o){
  const n=o.npc,p=n.p,g=n.goal||{},t=now;
  if(n.hidden)return t<n.sched.arrive?T('Not in yet. Arrives at {0}.',hm(n.sched.arrive)):g.kind==='leave'?T('Gone home'):T('Out for lunch, back at {0}',hm(n.sched.lunch[1]));
  if(W.active()===o)return T('Talking to you');
  switch(g.kind){
   case 'meeting':return g.m.player?T('Meeting of your unit: {0}, until {1}',g.m.what==='standup'?T('stand-up'):T('team meeting'),hm(g.m.to)):T('Team meeting in {0}, until {1}',g.m.room.name,hm(g.m.to));
   case 'coffee':return T('Coffee break');
   case 'lunch':return T('Lunch');
   case 'help':return T('Advising a visitor: {0}',g.who.name);
   case 'leave':return T('Going home');
   case 'errand':return g.sub==='colleague'?T('Discussing work with {0}',g.with.name):g.sub==='printer'?T('Collecting printed documents'):T('Getting water');
  }
  const c=typeof Career!=='undefined'&&Career.on()&&S.career;
  if(c&&p.unit===c.dept){const fs=Object.values(c.firms||{});if(fs.length){const f=fs[(p.id+Math.floor(t/45))%fs.length];return T('Working on the file of {0}',f.name)}}
  if(p.deep&&DEEP[p.deep])return T(DEEP[p.deep]);
  if(p.duty)return String(p.duty).split(/(?<=\.)\s/)[0];
  if(p.kind==='employee')return T(['Helping founders test their ideas','Organising the next live event','Preparing regional and foreign offices'][p.k]||'Desk work');
  return p.kind==='developer'?T('Writing code for IT-Park Tycoon'):p.roomName?T('Work of {0}',p.roomName):T('Desk work');
 }
 function where(o){
  const n=o.npc,g=n.goal||{};
  if(n.hidden)return task(o);
  if(g.kind==='work'&&o.seat)return T('At the desk');
  const r=W.roomAt(o.root.position.x,o.root.position.z);
  return (r?r.name:T('Corridor'))+' · '+task(o)
 }
 function day(o){
  const s=o.npc.sched,parts=[[s.arrive,T('arrives')],[s.coffee[0],T('coffee')],[s.lunch[0],s.lunch[2]?T('lunch out'):T('lunch in the kitchen')]];
  if(s.coffee2)parts.push([s.coffee2[0],T('coffee')]);
  for(const m of s.meetings)parts.push([m.from,m.what==='standup'?T('stand-up'):T('team meeting')]);
  if(s.leave<1440)parts.push([s.leave,T('leaves')]);
  return parts.sort((a,b)=>a[0]-b[0]).map(([m,w])=>hm(m)+' '+w).join(' · ')
 }
 function card(o){
  const n=o.npc,p=n.p,e=energyAt(p,n.sched,now);
  return {name:p.name,unit:p.unitName,post:p.post,duty:p.duty,task:task(o),where:where(o),energy:e,day:day(o),
   next:n.sched.meetings.find(m=>m.from>now)}
 }
 // what another client would need to show the same person (multiplayer is not built yet, MULTIPLAYER.md)
 const snapshot=o=>({id:o.npc.p.id,x:+o.root.position.x.toFixed(2),z:+o.root.position.z.toFixed(2),yaw:+o.root.rotation.y.toFixed(2),
  goal:o.npc.goal?.kind||null,hidden:!!o.npc.hidden,anim:o.anim?.snapshot()||null});

 return {profile,schedule,blockAt,energyAt,meetingsOf,setup,update,task,where,day,card,snapshot,hm,
  attach:(o,p)=>{o.npc={p,steps:[],si:0,speed:0,activity:'idle'};return o},
  time:()=>simT,get now(){return now},set clock(m){override=m;if(m!=null)now=m},get clock(){return override},get meetings(){return meetings},get list(){return list},stations:()=>stations}
})();
