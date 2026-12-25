// Persistent campus simulation. Only the first completion sets a visitor's history.
const Park = (() => {
 const pitches=[
 ['Two schools want the homework app before term starts. Teachers still spend an hour setting up each class.','one class of volunteers','a district launch','Teachers cut setup to ten minutes.','A second school signed up, but teachers keep calling for help.','a teacher trainer','a school licensing deal'],
 ['Our robot stops at every uneven curb. A supermarket wants deliveries next month.','a closed test route','a supervised supermarket trial','The engineers mapped every difficult curb.','The shop likes the robot, but a driver still has to follow it.','a field engineer','a delivery partnership'],
 ['We revised our studio plan. A publisher wants a playable level in three weeks.','one polished level','a three-level preview','Players finished the level and asked for another.','The trailer drew a crowd, but the last level still crashes.','a game tester','a publishing deal'],
 ['A hotel chain wants our booking tool. Independent hosts also want a voice.','a host workshop','a hotel demonstration','Hosts caught a double-booking bug.','The chain wants a quote and dedicated support.','a booking specialist','a hotel partnership'],
 ['Our clinic prototype is ready with fictional records. Nurses want to test the handover screen.','a simulation with nurses','a trade show demo','The night shift spotted a missing handover field.','Three clinics asked for demos on the same day.','a clinical designer','a clinic pilot'],
 ['Tutors keep losing their place after a connection drops.','a low-bandwidth test','a live open lesson','Lessons now resume at the right question.','The lesson drew new tutors and a backlog of support tickets.','a network engineer','a tutoring partnership'],
 ['Bookkeepers spend Fridays correcting imports from spreadsheets.','a sample import','a public beta','The team caught a date-format error.','The beta brought twenty incompatible templates.','an integration engineer','an accounting partnership'],
 ['Drivers want a clearer breakdown of fares.','a driver focus group','a fleet presentation','Drivers helped simplify the receipt.','The fleet requested a custom dashboard.','a product designer','a fleet contract'],
 ['Our newest designer wants to test a shared workspace.','a small design sprint','an agency preview','The team fixed a conflict between edits.','Agencies want onboarding in several languages.','a collaboration specialist','an agency licence'],
 ['Our regional support desk is getting calls in three languages.','a bilingual trial shift','a new customer hotline','The team found a gap in shift coverage.','Call volume doubled overnight.','a shift supervisor','a support contract'],
 ['An investor wants to see how children use our learning game.','a supervised playtest','a publisher showcase','Teachers suggested shorter rounds.','A publisher wants five new lessons.','a curriculum designer','a distribution deal'],
 ['Our student club needs its next project after the hackathon.','a mentoring circle','a city challenge','Mentors helped three teams finish prototypes.','The venue filled and we need more coaches.','a programme lead','a sponsor agreement'],
 ['Prospects from the expo want to see our HR dashboard.','a usability session','a buyer roadshow','Recruiters improved the shortlist view.','Five buyers want custom reports.','a recruitment specialist','an enterprise licence'],
 ['Our visiting engineer has a prototype for the local team.','a paired coding session','a client demonstration','The team can now run the prototype alone.','The client wants local support every day.','a technical lead','a service contract'],
 ['Schools are asking for a timetable tool that works offline.','an offline classroom trial','a regional preview','Teachers checked a full day without internet.','New schools need help setting up their terms.','a school coordinator','a district partnership'],
 ['Our German team needs a local delivery partner.','a shared sprint','a supplier summit','One team passed the integration test.','Several suppliers want individual technical reviews.','a delivery lead','a joint project'],
 ['Our map still directs couriers to the wrong entrance.','a neighbourhood survey','a courier beta','Residents marked the correct gates.','Couriers reported hundreds of missing entrances.','a mapping specialist','a logistics deal'],
 ['We have no sales yet. Players keep leaving before the tutorial ends.','a tutorial test','a launch stream','More players reached level two.','Downloads rose, but support requests piled up.','a gameplay designer','a publisher trial'],
 ['My student app is now a prototype. How do I get feedback?','a campus study group','a university launch','Students simplified the signup form.','A whole faculty wants access next term.','a student mentor','a campus partnership'],
 ['Clients want to know how fast our cloud service recovers.','a recovery drill','a public benchmark','The team restored a test backup.','The benchmark drew requests for custom tests.','a reliability engineer','a hosting contract'],
 ['My internship team built a portfolio site for other students.','a peer review','a recruitment fair','Peers improved the sample projects.','Employers want a shortlist by Friday.','a careers adviser','an employer partnership'],
 ['Customers need a simpler billing dashboard.','a finance team trial','a customer webinar','The team clarified the monthly totals.','Customers requested individual migrations.','a billing specialist','a reseller deal'],
 ['Our chatbot struggles when customers switch languages.','a bilingual test','a support centre demo','The bot learned to hand off unclear questions.','The centre wants three more languages.','a language specialist','a support partnership'],
 ['Our photo app slows down when everyone uploads at once.','a load test','a photography contest','The team found a bottleneck in previews.','New uploads filled the processing queue.','a performance engineer','a gallery partnership'],
 ['Our web studio is trying a new accessibility service.','a keyboard navigation audit','an agency showcase','The team fixed a focus trap.','Agencies want reports on dozens of sites.','an accessibility tester','a studio partnership'],
 ['Cargo updates arrive too late for dispatchers.','a single-route trial','a freight expo','Dispatchers traced a delay to one checkpoint.','Three fleets want live integrations.','a dispatch expert','a freight contract'],
 ['Our remote team needs a better shift handover.','a handover rehearsal','a round-the-clock pilot','Nobody lost a ticket between shifts.','Night coverage is stretched.','a shift lead','a service agreement'],
 ['Overseas shops need faster product page designs.','a template workshop','a marketplace preview','Merchants picked a reusable layout.','Several shops want different seasonal themes.','a design lead','a retail partnership']
 ];
 const pairs=[
  [0,5,'Homework help','Madina wants to add live help to difficult assignments. Umida can spare two tutors after school.','Students now book short sessions directly from a homework question.'],
  [1,16,'Last metre delivery','Timur needs precise gates for his robots. Oybek has a map of courier entrances.','The robots now stop at the correct gates.'],
  [2,17,'First level','Kamola has a studio and Gulnora needs help with her tutorial.','Their new opening level teaches players through play.'],
  [3,7,'Station pickup','Javlon wants travellers to book a car when they reserve a hotel. Bekzod can supply drivers.','Guests can reserve a pickup with the room.'],
  [4,19,'Clinic recovery drill','Sardor needs a recovery drill. Jasur can simulate a server outage using synthetic data.','The team restored a test clinic without touching patient records.'],
  [6,21,'One invoice','Sevara needs a cleaner import file. Sanjar can export invoice totals.','Bookkeepers can reconcile the two systems.'],
  [8,24,'Accessible layouts','Nodira needs accessible design templates. Malika can test them with keyboard users.','The templates now work without a mouse.'],
  [9,22,'After-hours support','Laylo needs help after hours. Elena can route routine questions to a chatbot.','Unresolved questions reach the morning team with context.'],
  [10,14,'Playful lessons','Dina wants classroom feedback. Rustam can connect her game to a school timetable.','Teachers have a short game for the start of each lesson.'],
  [11,20,'First portfolio','Akmal wants students to keep working after the hackathon. Diyora has a portfolio project.','Students now leave the event with a published project.'],
  [12,26,'Remote recruitment','Farida needs a remote team to try her hiring tool. Kamron has openings.','Candidates can now book interviews across shifts.'],
  [13,15,'Shared delivery','Anna needs local engineering support. David has a team looking for delivery partners.','The two teams now share a release calendar.'],
  [18,23,'Campus gallery','Zarina wants students to post project photos. Nigora can handle the uploads.','The student app now has a project gallery.'],
  [25,27,'Tracking pages','Shahzod needs simpler tracking pages. Lola can design them for overseas shops.','Buyers now see delivery updates inside the shop.']
 ];
 function portrait(i){
  const second=i>=28,n=second?i-28:i,cols=second?8:7,row=Math.floor(n/cols);
  const y=second?[1,27,52,76,99][row]:row*100/3;
  return `<i aria-hidden="true" class="portrait ${second?'contact':''}" style="background-position:${(n%cols)*100/(cols-1)}% ${y}%"></i>`;
 }
 const hires=[['Saida','Mentor','Reduces founder pilot costs by 30'],['Otabek','Producer','Adds 50 credits to event proceeds'],['Rano','Trade adviser','Reduces the cost of new offices by 80']];
 const sites=[['Samarkand','Regional branch',300,12,'Silk Route Studio'],['Fergana','Regional branch',350,14,'Valley Labs'],['Berlin','Europe desk',600,22,'Spree Systems'],['Seoul','Asia desk',650,24,'Han River Games'],['Dubai','Middle East desk',700,27,'Palm Cloud']];
 const events=[['Startup competition','Founders want customer feedback. The sponsors want a winner on stage.','Run customer panels','Award a jury prize'],['Hackathon','The prototype works on one laptop. The team has an hour left.','Test on other devices','Rehearse a live demo'],['Investor meeting','Investors want evidence of demand before they talk about funding.','Show pilot feedback','Pitch a bigger market']];
 const problems=[
 ['Urgent complaint','A founder has been sent to two desks. The launch is tomorrow.','Send a case manager','Call back personally'],
 ['Inspection','An inspection team arrives while the records room is being reorganised.','Bring in records support','Pause meetings to help'],
 ['Network outage','The presentation room just lost its internet connection.','Rent a backup link','Move sessions offline'],
 ['Double booking','A pitch meeting and a workshop need the same room.','Book a nearby room','Split the session']
 ];
 const ranks=[['Intern',0],['Adviser',3],['Team lead',9],['Department head',18],['CEO',32]];
 const state=()=> S.park??={people:{},contacts:[],team:{},sites:[],events:[0,0,0],clients:[],xp:0,news:[],issues:0,next:S.day+3};
 const entries=()=>Object.values(state().people);
 const ready=()=>entries().filter(x=>x.step<3&&x.due<=S.day);
 const active=i=>state().team[i]?.mood>=40;
 const bonus=()=>5*(ranks.filter(r=>state().xp>=r[1]).length-1)+Object.keys(state().pairs||{}).length*10+state().sites.reduce((n,i)=>n+sites[i][3],0)+state().clients.length*8+entries().reduce((n,x)=>n+(x.rent||0),0)+Object.values(state().team).reduce((n,t)=>n+(t.mood>=40?6*t.level:0)-4,0);
 function note(msg){const p=state();p.news.unshift('Day '+S.day+' · '+msg);p.news.length=Math.min(20,p.news.length)}
 function record(i,legacy=false){
  const p=state(),s=S.story;
  if(i>=pitches.length){
   if(!p.contacts.includes(i)){p.contacts.push(i);p.xp++;note(SIT[i].b+' contact joined your network.')}
   return;
  }
  if(p.people[i])return;
  const delay=legacy?s.stars[i]<3:s.trail.length>0;
  const trust=legacy?s.stars[i]:Math.max(1,2+Number(s.asked.length===2)-Number(delay)-Number(s.miss.length>0));
  const intro=legacy?'Previous case imported.':(delay?'We lost time on “'+SIT[i].a[s.trail[0]].t+'”.':'You found the right team first time.')+(s.asked.length===2?' You heard the whole story.':'');
  p.people[i]={i,step:0,trust,due:S.day+(delay?3:1),log:[intro],intro};p.xp++;
  note(SIT[i].n+' requested a follow-up.');
 }
 function init(){
  if(!S.park){S.story.stars.forEach((v,i)=>{if(v)record(i,true)});save()}
  state();badge();
 }
 function tick(){
  const p=state();
  if(!p.alert&&S.day>=p.next){
   p.alert=1+(p.issues===0?0:Math.floor(Math.random()*problems.length));
   note(problems[p.alert-1][0]+' needs a decision.');
  }
  if(entries().some(x=>x.due===S.day&&x.step<3)&&!$('campus').open&&!S.intro&&!Day.on())toast(tl('A visitor is back. Open Campus to meet them.'));
  badge();
 }
 function badge(){
  const n=ready().length+Number(!!state().alert);
  $('parkBtn').textContent=tl('Campus')+(n?' · '+n:'');
 }
 function link(i){
  const x=state().people[i];
  if(!x)return '<button class="returnLink" data-park="network">'+tl('Contact unlocked · View network')+' →</button>';
  return '<button class="returnLink" data-park="person" data-id="'+i+'">'+SIT[i].n+' · '+(x.step===3?tl('View outcome'):x.due>S.day?tl('Returns on day {0}',x.due):tl('Ready to meet'))+' →</button>';
 }
 let screen='map',id=0,flash='';
 const D=()=>$('campus');
 const money=n=>Math.floor(n).toLocaleString('en-US');
 const btn=(label,cmd,v=0,cost=0,sub='',blocked=false)=>`<button class="move" data-price="${cost}" data-do="${cmd}" data-v="${v}" ${blocked||cost>S.cash?'disabled':''}><strong>${label}</strong>${cost?'<b>'+money(cost)+' cr</b>':''}${sub?'<span>'+sub+'</span>':''}</button>`;
 const bar=(n,max)=>`<progress value="${n}" max="${max}"></progress>`;
 const title=(t,d='')=>`<h2>${t}</h2><p>${d}</p>`;
 const go=(label,key,sub='')=>btn(label,'nav',key,0,sub);
 // The question of a returning founder and the answers. Used here and on a work day (js/homes.js).
 function offer(x){
  const p=state(),r=pitches[x.i],o=(label,cost,sub,blocked=false)=>({label,cost,sub,blocked});
  if(!x.step)return {ask:(/imported/.test(x.intro)?'':x.intro+' ')+r[0],options:[o('Try '+r[1],active(0)?30:60,'+2 trust · Results in 2 days'),o('Go ahead with '+r[2],0,'+90 credits · Faster, with support work ahead')]};
  if(x.step===1){
   const ally=entries().find(y=>y.step===3&&y.trust>=4),low=x.trust<3&&!p.events[2];
   return {ask:r[3+x.route]+' '+tl('Can we bring in {0} or should we look for funding?',r[5]),options:[
    o('Recruit '+r[5],ally?40:120,(ally?SIT[ally.i].n+' referred a candidate. ':'')+'+2 trust · Build in-house'),
    o('Arrange an investor pitch',0,low?'Needs 3 trust or an investor meeting':'Gain 180 credits · Staying local later costs 2 reputation',low),
    o('Share a campus specialist',0,'+1 trust · Slower, no hiring cost')]}
  }
  const abroad=p.sites.find(i=>i>=2),regional=p.sites.find(i=>i<2);
  return {ask:x.staffing+' We have a chance at '+r[6]+'. Where should we grow?',options:[
   o('Stay in Tashkent',0,'Steady income · '+(x.funding===0?25:14)+' credits/day'),
   o(regional!=null?'Expand to '+sites[regional][0]:'Regional expansion',80,regional!=null?'Regional jobs · +32 credits/day':'Open a regional branch first',regional==null),
   o(abroad!=null?'Launch through '+sites[abroad][0]:'Export the product',150,'Needs a foreign desk and 4 trust · +48 credits/day',abroad==null||x.trust<4)]}
 }
 function decide(i,k){
  const x=state().people[i],q=x&&x.step<3&&x.due<=S.day&&offer(x).options[k]; // not before the founder is due (BUGS.md B2)
  if(!q||q.blocked||q.cost>S.cash)return '';
  S.cash-=q.cost;const msg=choose(x,k);state().xp++;note(msg);badge();
  return msg.slice(msg.indexOf(' · ')+3)
 }
 function person(x){
  const p=state(),q=SIT[x.i],r=pitches[x.i],delay=x.due-S.day;
  const head=portrait(x.i)+title(q.n+' · '+q.b,'Trust '+x.trust+'/5 · '+(x.step===3?'Partnership review':'Visit '+(x.step+2)+' of 4'))+bar(x.trust,5);
  const pair=pairs.findIndex(([a,b])=>a===x.i||b===x.i);
  const [a,b,subject]=pairs[pair],peer=a===x.i?b:a;
  const joint=p.pairs?.[pair]?'<p>Shared project · '+subject+' · +10/day</p>':p.people[peer]?btn('Join '+SIT[peer].n+' · '+subject,'joint',pair,0,'A shared decision for both visitors'):('<p class="peer">'+tl('Meet {0} in chapter {1} to unlock {2}.',SIT[peer].n,chOf(peer)+1,subject)+'</p>');
  const history=joint+'<details class="diary"><summary>Decision history</summary>'+x.log.map(l=>'<p>'+l+'</p>').join('')+'</details>';
  if(x.step===3)return head+title(x.ending,x.outcome)+history+go('All visitors','people');
  const wait=delay>0?btn('Advance '+delay+' day'+(delay>1?'s':''),'wait',delay,0,'Collect daily income and progress projects'):'';
  if(wait)return head+title('Meeting on day '+x.due,x.log.at(-1))+wait+history+go('All visitors','people');
  const o=offer(x),options=o.options.map((q,k)=>btn(q.label,'choose',k,q.cost,q.sub,q.blocked)).join('')+(x.step===2?go('Open a branch or foreign desk','network'):'');
  return head+'<blockquote>“'+o.ask+'”</blockquote>'+options+history+go('All visitors','people');
 }
 function content(){
  const p=state(),people=entries(),roster=Object.values(p.team),eventsHeld=p.events.reduce((a,b)=>a+b,0);
  switch(screen){
   case 'person':return person(p.people[id]);
   case 'people':return title('Returning visitors','Your first interview sets trust. A wrong referral costs two extra days. Trust unlocks investors, exports and referrals.')+
    (people.length?people.sort((a,b)=>a.step===3&&b.step!==3?1:b.step===3&&a.step!==3?-1:a.due-b.due).map(x=>btn(SIT[x.i].n+' · '+SIT[x.i].b,'person',x.i,0,x.step===3?x.ending:x.due<=S.day?'Ready now · Visit '+(x.step+2):'Returns on day '+x.due)).join(''):btn('Meet your first visitor','story',0,0,'Solve a case in chapters 1–4.'))+
    (p.events[0]?btn('Invite ready visitors to a pitch clinic','clinic',0,50,'+1 trust for each ready visitor who has not attended',!ready().some(x=>!x.clinic)):'');
   case 'joint':{
    const [a,b,subject,brief]=pairs[id],x=p.people[a],y=p.people[b];
    return title(subject,SIT[a].n+' & '+SIT[b].n)+'<blockquote>'+brief+'</blockquote>'+
     btn('Run a joint trial','pair',0,70,'Both gain 1 trust · +10 credits/day')+
     btn('Accept a paid rollout','pair',1,0,'+150 now · +10/day · −20 morale · Needs 3 trust each',Math.min(x.trust,y.trust)<3)+go('Back to visitors','people');
   }
   case 'team':return title('Learning centre','Employees earn 6 credits per level per day and cost 4 in wages. Below 40 morale they stop contributing. Events and emergencies affect morale.')+
    hires.map(([name,role,perk],i)=>{
     const t=p.team[i];
     return '<section>'+portrait(65+i)+'<h3>'+who(name)+' · '+role+'</h3><p>'+perk+'.</p>'+(t?
      '<small>Level '+t.level+' · Morale '+t.mood+'%'+(active(i)?'':' · Rest needed')+'</small>'+bar(t.mood,100)+
      (t.level<3?(t.trained?btn('Promote','promote',i,100,'+1 level · +15 morale'):btn('Train','train',i,60,'Prepare for promotion · +10 morale')):'<p>Senior specialist</p>')+
      (t.mood<100?btn('Give time off','rest',i,25,'+35 morale'):''):btn('Hire '+who(name),'hire',i,160))+'</section>';
    }).join('');
   case 'network':return title('Regional & global offices',p.contacts.length+' contacts from chapters 5–9 · Each saves 5 credits on setup, up to 100. '+(active(2)?'Rano saves another 80.':''))+
    sites.map(([city,region,cost,inc,company],i)=>p.sites.includes(i)?
     '<section><h3>'+city+' · +'+inc+'/day</h3>'+(p.clients.includes(i)?'<p>'+company+' joined · +8/day</p>':btn('Invite '+company,'client',i,50,'+8 credits/day · +2 reputation'))+'</section>':
     btn('Open '+city,'site',i,cost-Math.min(100,p.contacts.length*5)-(active(2)?80:0),region+' · +'+inc+' credits/day')).join('')+
    (p.contacts.length?'<details class="diary"><summary>Contacts</summary>'+p.contacts.map(i=>'<p>'+SIT[i].n+' · '+SIT[i].b+'</p>').join('')+'</details>':'');
   case 'events':{
    if(p.live){
     const e=events[p.live.i];
     return title(e[0],e[1])+bar(p.live.round,2)+(p.live.round===0?
      btn(e[2],'run',0,0,'Build trust with visitors · +3 reputation')+btn(e[3],'run',1,0,'Earn 80 extra credits · More team fatigue'):
      title('One more decision',p.live.fast?'The sponsor wants a second session. The team is tired.':'Guests have asked for time with the presenters.')+
      btn('Keep the room open','wrap',0,0,'+100 credits · −20 morale')+btn('Close on time','wrap',1,0,'+2 reputation · +5 morale'));
    }
    return title('Conference pavilion',eventsHeld+' events held · Each takes two decisions and one day. Base proceeds '+(120+(active(1)?50:0))+' credits.')+
    events.map((e,i)=>btn(e[0],'host',i,100,['Unlock pitch clinics for returning visitors','Complete 40% of a current tower project','Unlock pitches for low-trust founders'][i]+' · Held '+p.events[i]+' times')).join('');
   }
   case 'plaza':return title('Garden plaza','Meet outside the tower. Give the team a break or connect people across the campus.')+
    btn('Host a team picnic','picnic',0,45,'+25 morale for everyone · 1 day',!roster.some(t=>t.mood<100))+
    btn('Hold an open mentoring hour','mentor',0,40,'+1 trust for all ready visitors once per visitor · 1 day',!ready().some(x=>!x.mentored))+
    go('Visit the learning centre','team')+go('Meet visitors','people');
   case 'incident':{
    const e=problems[p.alert-1];
    return e?title(e[0],e[1])+btn(e[2],'fix',0,90,'+3 reputation · Protect the schedule')+btn(e[3],'fix',1,0,'−15 team morale · Meetings delayed one day'):title('All clear','No open issues.');
   }
   case 'career':return title('Career path','Earn 1 XP per case, follow-up, hire, promotion, office, client, event or incident. A completed partnership adds 2 extra XP. Each career promotion adds 5 credits per day.')+ranks.map(([r,n])=>'<p class="rank">'+(p.xp>=n?'✓ ':'')+r+' · '+n+' XP</p>').join('')+title('Campus journal')+p.news.map(n=>'<p class="log">'+n+'</p>').join('');
   default:return title('Campus overview','Choose a building on the map or visit a team below. Campus decisions use the same budget as the tower.')+
    go('Founder desk · '+ready().length+' ready','people',people.length+' visitors · '+people.filter(x=>x.step===3).length+' partnerships')+
    go('Team · '+roster.length+' hired','team','Recruit, train and promote specialists')+
    go('Events · '+eventsHeld+' held','events',p.live?'Continue your event':'Competitions, hackathons and investors')+
    go('Expansion · '+p.sites.length+' offices','network',p.clients.length+' companies recruited')+
    go('Garden plaza','plaza','Mentoring and staff breaks')+go('Career & journal','career',p.news[0]||'Start as an intern')+btn('Return to the tower','story');
  }
 }
 // Reuse the simulation without leaving an in-person 3D meeting.
 let inOffice=null;
 function meeting(key,index,show){
  screen=key;id=index;inOffice=show;render()
 }
 function render(){
  if(inOffice){
   const more=flash?'<p class="notice">'+flash+'</p>':'';
   let html=content();
   if(screen==='team'){
    const temp=document.createElement('div');temp.innerHTML=html;
    html=temp.querySelectorAll('section')[id].outerHTML
   }
   inOffice('Day '+S.day+' · '+money(S.cash)+' credits',more+html);
   flash='';return
  }
  const p=state(),d=D(),rank=ranks.filter(r=>p.xp>=r[1]).at(-1),next=ranks.find(r=>r[1]>p.xp);
  const room={joint:'08',person:'07',people:'01',career:'02',incident:'03'}[screen];
  const pin=(label,k,x,y)=>`<button class="pin" data-do="nav" data-v="${k}" style="left:${x}%;top:${y}%">${label}</button>`;
  d.innerHTML=`<div class="parkTop"><button data-do="nav" data-v="map" class="brand">Campus</button><button data-do="nav" data-v="career">${rank[0]} · ${p.xp} XP</button><span>Day ${S.day} &nbsp; <b>${money(S.cash)} cr</b> &nbsp; ${income()>=0?'+':''}${money(income())}/day</span><button data-do="close" aria-label="Close campus">×</button></div>
  <div class="parkBody"><div class="parkView ${room?'indoor':''}">
  ${room?`<img src="assets/photo-${room}.jpg" alt="IT-Park floor 6"><button class="backMap" data-do="nav" data-v="map">← Campus map</button><span class="location">${tl('Floor {0}',6)} · ${{joint:'Meeting suite',person:'Meeting room',people:'Lift lobby',career:'Glass corridor',incident:'Office entrance'}[screen]}</span>`:
   `<div class="aerial"><img src="assets/towers.webp" alt="Illustrated campus in Tashkent">${pin('Founder desk','people',44,63)+pin('Team','team',27,33)+pin('Events','events',81,62)+pin('Plaza','plaza',46,84)+pin('Offices','network',78,35)}</div>`}
  </div><div class="parkPanel"><div class="parkNav"><button data-do="nav" data-v="map">Overview</button><button data-do="nav" data-v="people">Visitors · ${ready().length}</button><button data-do="wait" data-v="1">Next day →</button></div>
  ${flash?'<p role="status" class="notice">'+flash+'</p>':''}
  ${p.alert&&screen!=='incident'?'<button class="alertPark" data-do="nav" data-v="incident">! '+problems[p.alert-1][0]+' · Respond →</button>':''}
  ${content()}<footer>${next?next[1]-p.xp+' XP to '+next[0]:'CEO · Top rank'} · ${Math.round(S.rep)} reputation</footer></div></div>`;
  flash='';d.querySelector('.parkPanel').scrollTop=0;
 }
 function choose(x,v){
  const p=state(),r=pitches[x.i];
  let msg='',gain=0;
  if(x.step===0){
   x.route=v;gain=v?0:2;x.due=S.day+(v?1:2);
   if(v)S.cash+=90;
   msg='We chose '+r[1+v]+'. '+r[3+v];
  }else if(x.step===1){
   x.funding=v;gain=[2,0,1][v];x.due=S.day+[2,1,3][v];
   msg=['We hired '+r[5]+'. The team can now train others.','The investor backed us and expects a new market.','A shared specialist helped us finish the work.'][v];
   if(v===1)S.cash+=180;
   if(x.route===1&&v===1){gain--;msg+=' The support backlog cost us trust.'}
   x.staffing=msg;
  }else{
   const city=v===0?'Tashkent':sites[p.sites.find(i=>v===1?i<2:i>=2)][0];
   x.rent=[x.funding===0?25:14,32,48][v];x.ending=city+' · +'+x.rent+' credits/day';
   const investor=x.funding===1&&!v;
   S.rep=Math.max(0,S.rep+(investor?-2:5));
   msg='We secured '+r[6]+' in '+city+'. '+(investor?'Our investor expected expansion. You lost 2 reputation.':'Your reputation grew by 5.');
   if(x.trust>=4)msg+=' We will refer candidates to other founders.';
   x.outcome=msg;
   p.xp+=2;
  }
  x.trust=Math.min(5,Math.max(1,x.trust+gain));x.step++;x.log.push(msg);
  return SIT[x.i].n+' · '+msg;
 }
 function action(b){
  const p=state(),cmd=b.dataset.do,k=b.dataset.v,v=Number(k),t=p.team[v];
  if(cmd==='close'||cmd==='story'){
   D().close();
   if(cmd==='story'){
    $('tstory').click();
    if(!entries().length&&S.story.i>=28)$('story').querySelector('[data-story=menu]')?.click();
   }
   return;
  }
  if(cmd==='nav'){screen=k;render();return}
  if(cmd==='person'||cmd==='joint'){screen=cmd;id=v;render();return}
  const cost=Number(b.dataset.price||0);
  if(b.disabled||cost>S.cash)return;
  S.cash-=cost;
  const mood=n=>Object.values(p.team).forEach(t=>t.mood=Math.max(0,Math.min(100,t.mood+n)));
  let xp=1,days=0,msg='';
  switch(cmd){
   case 'pair':{
    const [a,b,subject,,result]=pairs[id];p.pairs??={};
    if(p.pairs[id]){S.cash+=cost;return}
    p.pairs[id]=v?'Rollout':'Trial';
    for(const i of [a,b]){
     const x=p.people[i];if(!v)x.trust=Math.min(5,x.trust+1);
     x.log.push(subject+' · '+p.pairs[id]+'. '+result);
    }
    if(v){S.cash+=150;mood(-20)}
    msg=result+' +10 credits/day.';screen='people';break;
   }
   case 'choose':msg=choose(p.people[id],v);break;
   case 'wait':days=v;xp=0;break;
   case 'hire':p.team[v]={level:1,mood:85};msg=who(hires[v][0])+' joined your team.';break;
   case 'train':t.trained=true;t.mood=Math.min(100,t.mood+10);xp=0;msg=who(hires[v][0])+' is ready for promotion.';break;
   case 'promote':t.level++;t.trained=false;t.mood=Math.min(100,t.mood+15);msg=who(hires[v][0])+' reached level '+t.level+'.';break;
   case 'rest':t.mood=Math.min(100,t.mood+35);xp=0;msg='Morale recovered.';break;
   case 'picnic':mood(25);days=1;xp=0;msg='The team took a break in the garden.';break;
   case 'clinic':case 'mentor':{
    let count=0;
    const key=cmd==='clinic'?'clinic':'mentored';
    for(const x of ready())if(!x[key]){
     x.trust=Math.min(5,x.trust+1);x[key]=true;count++;
     x.log.push(cmd==='clinic'?'We practised our investment pitch.':'A campus mentor reviewed our plan.');
    }
    xp=0;days=1;msg=count+' visitors attended.';break;
   }
   case 'site':p.sites.push(v);msg=sites[v][0]+' office opened.';break;
   case 'client':p.clients.push(v);S.rep+=2;msg=sites[v][4]+' joined your network.';break;
   case 'host':p.live={i:v,round:0};xp=0;msg=events[v][0]+' has started.';break;
   case 'run':p.live.round=1;p.live.fast=v;xp=0;
    if(v){S.cash+=80;mood(-15);msg='Sponsor bonus +80 · Team morale −15.'}
    else{S.rep+=3;ready().forEach(x=>x.trust=Math.min(5,x.trust+1));msg='Ready visitors gained trust · +3 reputation.'}
    break;
   case 'wrap':{
    const i=p.live.i,reward=120+(active(1)?50:0)+(v?0:100);
    p.events[i]++;S.cash+=reward;S.rep+=v*2;mood(v?5:-20);
    if(i===1&&S.job)S.job.done+=Math.ceil(S.job.work*.4);
    msg=events[i][0]+' finished · +'+reward+' credits.';p.live=null;days=1;break;
   }
   case 'fix':
    msg=problems[p.alert-1][0]+' resolved.';
    if(v){mood(-15);entries().filter(x=>x.step<3).forEach(x=>{x.due=Math.max(x.due,S.day)+1;x.log.push('Our meeting moved because of '+problems[p.alert-1][0].toLowerCase()+'.')})}
    else S.rep+=3;
    p.alert=0;p.issues++;p.next=S.day+4+Math.floor(Math.random()*5);screen='map';break;
  }
  p.xp+=xp;
  if(msg)note(msg);
  for(let n=0;n<days;n++)newDay(true);
  flash=msg||(days?'Advanced to day '+S.day+'.':'');
  badge();after();render();
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.park){
   inOffice=null;
   screen=b.dataset.park;id=Number(b.dataset.id||0);
   if(screen==='person'&&!state().people[id])screen='people';
   render();D().showModal();
  }else if(b.dataset.do&&D().contains(b))action(b);
  else if(b.id==='reset')badge();
 });
 return {offer,decide,portrait,init,record,tick,link,bonus,badge,meeting,action,endMeeting(){inOffice=null}};
})();
