// Source index, room, visitor, topic, opening, context, action, duty, evidence
{
 const cases = [["16", "5.0", "Laylo", "Application queue", "Our company applied last week. Who can trace our request?", "We are waiting for our first resident decision.", "Track the application", "Registration handles applications for resident status.", "Submission receipt"],
 ["17", "5.2", "Akmal", "Customs query", "Our bookkeeper needs help understanding resident benefits. Who can explain them?", "We already have status and want advice about equipment imports.", "Request a benefits consultation", "Resident monitoring advises residents on tax and customs benefits.", "Equipment description"],
 ["15", "5.3", "Lola", "Repeat requests", "Founders keep entering details twice. Who could improve this process?", "It happens across several resident teams.", "Review the resident workflow", "Resident Affairs develops improvements to the way it works with residents.", "Examples of duplicate requests"],
 ["34", "5.9", "Aziza", "Service review", "Two callers got very different service. Who could compare it with our standard?", "Both calls went through our BPO service.", "Meet BPO monitoring", "BPO monitoring evaluates service quality against standards.", "Call quality scores"],
 ["9", "5.8", "Bek", "Conflicting interests", "A supplier offered a gift before a decision. Who can assess the risk?", "We want to prevent improper influence on our team.", "Raise a corruption concern", "Compliance works to detect and prevent corruption.", "Record of the offer"],
 ["26", "6.7", "Nora", "Draft policy", "A proposed internal rule seems to contradict an existing one. Who can review it?", "The text is still a draft.", "Review the draft rules", "Legal contributes to drafting and reviewing regulatory documents.", "Marked clauses"],
 ["18", "6.4", "Anvar", "Missing letter", "An incoming letter has no tracking entry. Where can we trace it?", "It was delivered to the Directorate.", "Trace the correspondence", "Ijro Intizom organises document handling in the Directorate.", "Delivery record"],
 ["27", "5.10", "Mira", "New appointment", "Our team has picked a supervisor. Who helps with the appointment?", "It is an internal position.", "Discuss a staff appointment", "HR helps coordinate personnel appointments.", "Role description"],
 ["14", "10.7", "Sami", "Demo night", "Ten teams have prototypes. Who can turn our idea into a live showcase?", "We need a format for an evening of product demos.", "Plan the event format", "Events develops concepts and objectives for large events.", "Showcase agenda"],
 ["12", "10.5", "Zebo", "Festival identity", "Our festival needs a visual identity. Who can sketch it?", "We need a logo and web graphics.", "Meet a visiting designer", "The design team develops logos and graphics for digital and promotional use.", "Visual brief"],
 ["13", "10.4", "Rustam", "News desk", "A local newspaper wants to cover our launch. Who coordinates the response?", "The reporter wants an interview.", "Coordinate press contact", "PR and marketing maintains relations with local media.", "Reporter questions"],
 ["29", "10.2", "Dina", "University exchange", "A university abroad suggested an exchange. Who can research the partnership?", "We need background on the institution first.", "Explore an international partnership", "International relations gathers information on potential partners.", "University profile"],
 ["0", "10.11", "Aliya", "First freelance job", "Women in our district want to try freelance IT work. Who can help us understand the barriers?", "Many participants have trouble accessing online work.", "Discuss inclusive participation", "The inclusion team studies barriers for women, young people and freelancers entering IT.", "Participant feedback"],
 ["25", "5.9", "Umar", "After school", "Our district wants to start an IT class for teenagers. Who can discuss teaching?", "Students want to learn programming.", "Meet a training centre tutor", "Training centres teach IT to young people in districts.", "Class roster"],
 ["7", "5.4", "Malika", "Branch workshop", "Local firms in our region need help reaching foreign customers. Where do we start?", "We want a programme at the local branch.", "Plan a branch workshop", "Regional branches develop tools to improve local export potential.", "Local company survey"],
 ["31", "5.4", "Temur", "Regional hub", "Our region is preparing a new branch. Who works on setting it up?", "We need a permanent regional presence.", "Discuss branch development", "Regional infrastructure work includes setting up regional branches.", "Regional coverage map"],
 ["3", "6.11", "Ella", "Toronto support desk", "Our Toronto team wants to serve clients from Uzbekistan. Who can we meet?", "We provide remote support from Canada.", "Connect with North America", "The North America team attracts export service companies from that region.", "Canadian company profile"],
 ["4", "6.12", "Leo", "Berlin studio", "Our Berlin studio is exploring a delivery team in Tashkent. Who handles our region?", "Our parent company is in Germany.", "Connect with Europe", "The Europe team attracts export service firms from Europe.", "German studio overview"],
 ["5", "6.11", "Salma", "Cairo design lab", "We want to open an export services team in Uzbekistan. Who covers Cairo?", "Our design lab is based in Egypt.", "Connect with the Middle East and North Africa", "The Middle East and North Africa team attracts export service companies from those markets.", "Egyptian lab profile"],
 ["11", "6.12", "Deniz", "Istanbul platform", "Our Istanbul company wants a second engineering centre. Which desk covers us?", "Our headquarters will stay in Türkiye.", "Connect with the CIS and Türkiye", "The CIS and Türkiye team attracts export service firms from these markets.", "Istanbul expansion plan"],
 ["22", "6.11", "Yuna", "Seoul games team", "We are looking at Uzbekistan for our next support office. Who covers our market?", "We are based in South Korea.", "Connect with Asia", "The Asia team attracts export service companies from Asian markets.", "Seoul team proposal"],
 ["23", "6.12", "Nilufar", "Local software", "Our Uzbek product has its first overseas enquiries. Who helps us reach new markets?", "We are an existing local IT-Park resident.", "Discuss local IT exports", "The local IT companies team supports exports of resident services and products.", "Overseas enquiries"],
 ["21", "6.14", "Max", "Three markets", "Three regional export teams have overlapping outreach plans. Who coordinates them?", "The plans span Europe, Asia and North America.", "Coordinate export teams", "Export management coordinates the regional export divisions.", "Combined outreach lists"],
 ["8", "6.8", "Kamila", "New leads", "Where should we look for foreign service companies to invite to Uzbekistan?", "We need new sources of leads across markets.", "Meet the prospective projects office", "The prospective projects office looks for sources of foreign export service companies.", "Industry network shortlist"],
 ["2", "6.5", "Adil", "New laptops", "Our asset list is out of date. Who records the new laptops?", "The Directorate owns the equipment.", "Record fixed assets", "Accounting keeps records of fixed assets and inventory.", "Delivery slip"],
 ["24", "6.5", "Sara", "Running costs", "We need to understand how much the building costs to run. Where do we go?", "We are comparing maintenance and utility expenses.", "Review building expenses", "Finance works on recovering building operating costs.", "Utility bills"],
 ["35", "6.5", "Kamil", "Future spending", "Our directors need a longer view of spending. Who can prepare projections?", "We are planning across several years.", "Prepare a financial plan", "Economy and finance develops medium and long term financial plans.", "Projected cash flows"],
 ["6", "6.8", "Vera", "Budget review", "A spending pattern looks unusual. Who can independently review budget discipline?", "We are looking at public budget controls.", "Meet internal audit", "Internal audit works to strengthen budget discipline and prevent violations.", "Budget variance report"],
 ["30", "5.9", "Abror", "Office upkeep", "Shared areas need a new cleaning schedule. Who manages this work?", "Several spaces at headquarters are missed each week.", "Meet office administration", "Administration oversees housekeeping and cleanliness at headquarters.", "Cleaning log"],
 ["10", "5.12", "Nadia", "Site selection", "A public construction project needs a plot. Who helps with the land process?", "The building is part of a government decision.", "Discuss land allocation", "The construction projects team participates in land allocation for government construction projects.", "Candidate site plans"],
 ["28", "5.12", "Olim", "Site inspection", "New partitions look different from our drawings. Who oversees installation?", "The building work is still underway.", "Review construction progress", "Infrastructure development monitors construction and installation work.", "Site photos"],
 ["20", "6.9", "Zara", "Impact report", "Our charts disagree on how well residents are doing. Who can define common measures?", "Teams use different indicators.", "Design performance indicators", "Analytical research develops indicators and reporting systems for resident activity.", "Metric definitions"],
 ["19", "11.2", "Farid", "Digital roadmap", "Our research teams need a shared direction for digital technology. Who can shape it?", "We want a strategy across projects.", "Develop a digital strategy", "Strategy management develops analytical research and digital technology strategy.", "Research priorities"],
 ["1", "11.0", "Sofia", "Investor network", "Local and foreign investors want a joint introduction. Who builds those links?", "The investors want ongoing cooperation.", "Meet the investor relations team", "The investment team develops cooperation with local and foreign investors.", "Investor interest list"],
 ["32", "9.6", "Amir", "Venture deal", "A fund and a founder are ready to discuss a deal. Who can bring them together?", "The project needs venture financing.", "Meet the venture investment team", "Investment attraction supports venture deals between investors and startups.", "Investment proposal"],
 ["36", "11.8", "Rita", "Founder community", "New founders in our city want a support programme. Who could develop one?", "We want to support a whole group.", "Plan startup support", "Startup management organises measures to develop and support the startup ecosystem.", "Founder needs survey"],
 ["37", "11.9", "Jasur", "Project registry", "Our prototype is ready to be listed among promising projects. Who maintains the list?", "We want our startup to be discoverable.", "Discuss the startup registry", "The startup ecosystem section maintains a register of promising startup projects.", "Prototype summary"]];
 // Related briefs, indexed by source ID. Each choice leads to a different room.
 const alternatives={
   16:[17,18],17:[16,26],15:[16,20],34:[20,15],9:[6,26],26:[9,18],18:[26,16],27:[18,26],
   14:[13,29],12:[13,14],13:[14,29],29:[1,13],0:[25,7],25:[0,7],7:[23,25],31:[10,30],
   3:[4,21],4:[3,21],5:[11,21],11:[5,21],22:[4,21],23:[21,8],21:[3,4],8:[21,23],
   2:[30,6],24:[30,28],35:[19,6],6:[35,9],30:[28,24],10:[31,24],28:[30,31],
   20:[19,15],19:[20,35],1:[32,29],32:[1,37],36:[37,32],37:[36,16]
 };
 const isGuest=id=>[34,12,25,8,6,30,1,32].includes(+id);
 cases.forEach(([id,room,n,b,q,context,action,duty,item],j)=>{
   const h=SIT.length, [f,to]=room.split('.').map(Number);
   const guest=isGuest(id);
   const other=alternatives[id].map(key=>cases.find(row=>+row[0]===key));
   const choices=other.slice();
   const pos=[1,2,0,2,1,0,0,2,1,1,0,2,0][j%13];
   choices.splice(pos,0,cases[j]);
   const a=choices.map((row,k)=>{
     const [floor,index]=row[1].split('.').map(Number);
     if(k===pos)return {t:action,guest,f,to,st:3,cr:180,rep:3,h:b+' solved',r:duty};
     REF[h+'.'+k]=row[7]+' Try this instead: '+action+'.';
     return {t:row[6],guest:isGuest(row[0]),f:floor,to:index,st:1,cr:-20,rep:0,h:'A different brief',r:REF[h+'.'+k]};
   });
   SIT.push({h,n,b,short:b,q,a,niz:duty+(guest?' This guest meeting is fictional.':'')});
   FEEL.push(a.map((_,k)=>k===pos?'h|Now I know where to take my notes!':'u|Does that cover my situation?'));
   CLUE.push([['What is the background?',context],['What did you bring?',item+'.']]);
   STEPS.push([['Identify the need',context],['Review the evidence',item+'.'],[action,duty]]);
   LX.push([]);
   CHK.push(['Which item belongs in this case file?',item,other[0][8],other[1][8],context+' '+duty]);
 });
}
