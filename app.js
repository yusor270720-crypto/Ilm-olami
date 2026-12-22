const $ = id => document.getElementById(id);
const STORAGE = 'ilm-olami-v2';
let data;
try { data = JSON.parse(localStorage.getItem(STORAGE) || '{"profiles":[],"active":null}'); } catch { data={profiles:[],active:null}; }
if (!data || !Array.isArray(data.profiles)) data={profiles:[],active:null};
if (!Number.isInteger(data.active) || data.active < 0 || data.active >= data.profiles.length) data.active = data.profiles.length ? 0 : null;
let dailyTasks=[], taskIndex=0, answered=false, currentTask=null, mode='daily';
const bank = [
 {cat:'letters',title:'Harflar',icon:'🔤',q:'A harfini top',opts:['A','B','D','O'],a:'A',say:'A harfini top.'},
 {cat:'letters',title:'Harflar',icon:'🔤',q:'B harfini top',opts:['D','B','A','M'],a:'B',say:'B harfini top.'},
 {cat:'letters',title:'Harflar',icon:'🔤',q:'O harfini top',opts:['U','O','A','E'],a:'O',say:'O harfini top.'},
 {cat:'letters',title:'Harflar',icon:'🔤',q:'M harfini top',opts:['N','M','S','L'],a:'M',say:'M harfini top.'},
 {cat:'letters',title:'Harflar',icon:'🔤',q:'Qaysi biri unli harf?',opts:['A','B','M','S'],a:'A',say:'Unli harfni tanla.'},
 {cat:'math',title:'Matematika',icon:'🔢',q:'1 + 1 nechchi?',opts:['1','2','3','4'],a:'2',say:'Birga birni qo‘shsak, nechchi bo‘ladi?'},
 {cat:'math',title:'Matematika',icon:'🔢',q:'2 + 1 nechchi?',opts:['2','3','4','5'],a:'3',say:'Ikki ustiga bir qo‘sh.'},
 {cat:'math',title:'Matematika',icon:'🔢',q:'5 dan oldin qaysi son keladi?',opts:['3','4','6','7'],a:'4',say:'Beshdan oldingi sonni top.'},
 {cat:'math',title:'Matematika',icon:'🔢',q:'Qaysi son kattaroq?',opts:['2','5','1','3'],a:'5',say:'Eng katta sonni top.'},
 {cat:'math',title:'Matematika',icon:'🔢',q:'3 ta olma bor edi, yana 1 ta qo‘shildi. Jami nechta?',opts:['3','4','5','2'],a:'4',say:'Uchta olmaga yana bitta qo‘shilsa, nechta bo‘ladi?'},
 {cat:'islam',title:'Islom odobi',icon:'🌙',q:'Salom berganda nima deymiz?',opts:['Assalomu alaykum','Xayr','Jim turamiz','Alvido'],a:'Assalomu alaykum',say:'Salom berganda nima deymiz?'},
 {cat:'islam',title:'Islom odobi',icon:'🌙',q:'Ovqatni boshlashdan oldin nima deymiz?',opts:['Bismillah','Xayr','Alvido','Marhamat'],a:'Bismillah',say:'Ovqatni boshlashdan oldin Bismillah deymiz.'},
 {cat:'islam',title:'Islom odobi',icon:'🌙',q:'Kimdir yordam bersa nima deymiz?',opts:['Rahmat','Xayr','Yo‘q','Jim'],a:'Rahmat',say:'Kimdir yordam bersa, rahmat aytamiz.'},
 {cat:'islam',title:'Islom odobi',icon:'🌙',q:'Musulmonlar bir-biriga qanday munosabatda bo‘lishi kerak?',opts:['Mehribon','Qo‘pol','Befarq','Jahldor'],a:'Mehribon',say:'Mehribon bo‘lish yaxshi odobdir.'},
 {cat:'world',title:'Atrofimizdagi olam',icon:'🌍',q:'Qaysi hayvon miyovlaydi?',opts:['Mushuk','It','Sigir','Ot'],a:'Mushuk',say:'Qaysi hayvon miyovlaydi?'},
 {cat:'world',title:'Atrofimizdagi olam',icon:'🌍',q:'Qaysi biri qush?',opts:['Kapalak','Chumchuq','Baliq','Mushuk'],a:'Chumchuq',say:'Qushni tanla.'},
 {cat:'world',title:'Atrofimizdagi olam',icon:'🌍',q:'Daraxtning barglari qaysi faslda ko‘pincha sarg‘ayadi?',opts:['Kuzda','Bahorda','Yozda','Qishda'],a:'Kuzda',say:'Barglar qaysi faslda sarg‘ayadi?'},
 {cat:'art',title:'Ijod',icon:'🎨',q:'Quyosh odatda qaysi rangda?',opts:['Sariq','Ko‘k','Yashil','Binafsha'],a:'Sariq',say:'Quyosh rangini tanla.'},
 {cat:'art',title:'Ijod',icon:'🎨',q:'Qizil va sariq rang aralashsa qaysi rang hosil bo‘ladi?',opts:['To‘q sariq','Ko‘k','Yashil','Oq'],a:'To‘q sariq',say:'Qizil va sariq rang aralashganda hosil bo‘ladigan rangni tanla.'},
 {cat:'art',title:'Ijod',icon:'🎨',q:'Uchburchakning nechta burchagi bor?',opts:['2','3','4','5'],a:'3',say:'Uchburchakning burchaklarini sanab ko‘r.'},
 {cat:'memory',title:'Xotira va diqqat',icon:'🧩',q:'Qaysi biri boshqalardan farq qiladi?',opts:['🍎','🍎','🚗','🍎'],a:'🚗',say:'Boshqalardan farq qiladigan rasmni top.'},
 {cat:'memory',title:'Xotira va diqqat',icon:'🧩',q:'Qaysi shakl dumaloq?',opts:['⬜','🔺','⚪','⭐'],a:'⚪',say:'Dumaloq shaklni tanla.'},
 {cat:'memory',title:'Xotira va diqqat',icon:'🧩',q:'Ketma-ketlikni davom ettir: 🔴 🔵 🔴 🔵 ...',opts:['🔴','🟢','🟡','⬛'],a:'🔴',say:'Ketma-ketlikdagi keyingi belgini top.'},
 {cat:'math',title:'Matematika',icon:'🔢',q:'4 dan keyin qaysi son keladi?',opts:['3','5','6','2'],a:'5',say:'To‘rtdan keyingi sonni top.'}
];
function save(){localStorage.setItem(STORAGE,JSON.stringify(data));}
function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function seedHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function seededShuffle(arr,seed){let a=arr.slice(),x=seed||1;for(let i=a.length-1;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;let j=x%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function getKid(){return data.profiles[data.active]||null;}
function makeDaily(){const p=getKid();if(!p)return;const key=today();p.daily=p.daily||{};if(!p.daily[key]){const level=p.level||1;const extra=[];for(let n=1;n<=12;n++){const a=n+level,b=level+1;const answer=a+b;extra.push({cat:'math',title:'Matematika · yangi bosqich',icon:'🔢',q:`${a} + ${b} nechchi?`,opts:seededShuffle([String(answer),String(answer+1),String(Math.max(0,answer-1)),String(answer+2)],seedHash(key+n+'opts')),a:String(answer),say:`${a} ga ${b} ni qo‘sh.`,difficulty:level});}const pool=seededShuffle([...bank,...extra],seedHash(key+'-'+p.name+'-'+p.age+'-'+level));p.daily[key]={tasks:pool.slice(0,15),done:[],correct:[],level};save();}dailyTasks=p.daily[key].tasks||p.daily[key].ids?.map(i=>bank[i])||[];if(!p.daily[key].tasks){p.daily[key].tasks=dailyTasks;p.daily[key].correct=[];save();}}
function show(id){['welcome','dashboard','lesson','storyScreen','faithScreen'].forEach(x=>$(x).classList.toggle('hidden',x!==id));}
function avatarMarkup(value){return String(value||'🦊').startsWith('data:image/')?`<img src="${value}" alt="Profil rasmi" style="width:100%;height:100%;object-fit:cover;border-radius:22px">`:String(value||'🦊');}
function renderProfiles(){const list=$('profiles');list.innerHTML='';data.profiles.forEach((p,i)=>{const b=document.createElement('button');b.className='profile';b.innerHTML=`<div class="avatar">${avatarMarkup(p.avatar)}</div><b></b><small>${p.age} yosh</small>`;b.querySelector('b').textContent=p.name;b.onclick=()=>{data.active=i;save();renderDashboard();};list.append(b);});}
function renderDashboard(){const p=getKid();if(!p){show('welcome');return;}makeDaily();$('childName').textContent=p.name;$('childAvatar').innerHTML=avatarMarkup(p.avatar);$('starCount').textContent=`⭐ ${p.stars||0}`;$('progressFill').style.width=`${Math.round((p.daily[today()].done.length/15)*100)}%`;$('dailyCount').textContent=`${p.daily[today()].done.length}/15`;$('dailyLabel').textContent=`Bugungi 15 ta mashq · ${p.daily[today()].done.length===15?'Bajarildi!':'Bosqich '+(p.level||1)}`;show('dashboard');}
function startDaily(){mode='daily';makeDaily();taskIndex=0;while(taskIndex<dailyTasks.length&&getKid().daily[today()].done.includes(taskIndex))taskIndex++;if(taskIndex>=15){$('question').textContent='Bugungi barcha mashqlar bajarildi!';$('instruction').textContent='Barakalla! Xohlasang, eski mashqlarni takrorlashing mumkin.';$('answers').innerHTML='';$('feedback').textContent='⭐ Ajoyib natija!';$('nextBtn').classList.add('hidden');$('lessonEmoji').textContent='🏆';$('lessonCategory').textContent='Kunlik vazifa';show('lesson');return;}renderTask();show('lesson');}
function startReview(){mode='review';dailyTasks=seededShuffle(bank,seedHash('review-'+today()+'-'+getKid().name));taskIndex=0;renderTask();show('lesson');}
function renderTask(){answered=false;currentTask=dailyTasks[taskIndex];$('lessonEmoji').textContent=currentTask.icon;$('lessonCategory').textContent=currentTask.title;$('question').textContent=currentTask.q;$('instruction').textContent='To‘g‘ri javobni tanla.';$('feedback').textContent='';$('nextBtn').classList.add('hidden');$('answers').innerHTML='';currentTask.opts.forEach(opt=>{const b=document.createElement('button');b.className='answer';b.textContent=opt;b.onclick=()=>check(b,opt);$('answers').append(b);});}
function speak(text){$('voiceNote').textContent='Ovozli ko‘rsatma uchun tabiiy o‘zbekcha audio keyingi yangilanishда қўшилади. Ҳозир матнни ўқиб бажариш мумкин.';}
function check(button,opt){if(answered)return;answered=true;const p=getKid();if(opt===currentTask.a){button.classList.add('correct');$('feedback').textContent='Barakalla! Ofarin! ⭐';p.stars=(p.stars||0)+1;}else{button.classList.add('wrong');$('feedback').textContent='Yana bir bor harakat qil! To‘g‘ri javobni eslab qol.';[...$('answers').children].forEach(b=>{if(b.textContent===currentTask.a)b.classList.add('correct');});}if(mode==='daily'){const d=p.daily[today()];if(!d.done.includes(taskIndex))d.done.push(taskIndex);if(opt===currentTask.a){d.correct=d.correct||[];if(!d.correct.includes(taskIndex))d.correct.push(taskIndex);}if(d.done.length===15&&d.correct.length>=12&&!d.levelUp){p.level=Math.min(5,(p.level||1)+1);d.levelUp=true;}}save();$('nextBtn').classList.remove('hidden');}
function next(){if(mode==='daily'){const done=getKid().daily[today()].done;if(done.length>=15){renderDashboard();return;}let nextIndex=taskIndex+1;while(nextIndex<15&&done.includes(nextIndex))nextIndex++;if(nextIndex>=15){renderDashboard();return;}taskIndex=nextIndex;renderTask();}else{taskIndex++;if(taskIndex>=dailyTasks.length){renderDashboard();return;}renderTask();}}
$('addProfile').onclick=()=>{editingProfile=false;customAvatar=null;$('photoInput').value='';$('profileDialogTitle').textContent='Yangi profil';$('nameInput').value='';document.querySelectorAll('.avatar-choice').forEach((x,i)=>x.classList.toggle('selected',i===0));$('profileDialog').showModal();};
let editingProfile=false,customAvatar=null;
$('photoInput').addEventListener('change',e=>{const file=e.target.files&&e.target.files[0];if(!file)return;const reader=new FileReader();reader.onload=()=>{customAvatar=reader.result;document.querySelectorAll('.avatar-choice').forEach(x=>x.classList.remove('selected'));};reader.readAsDataURL(file);});
$('profileForm').addEventListener('submit',e=>{if(e.submitter&&e.submitter.id==='saveProfile'){e.preventDefault();const name=$('nameInput').value.trim();if(!name)return;const avatar=customAvatar||document.querySelector('.avatar-choice.selected').textContent;if(editingProfile){const p=getKid();p.name=name;p.age=$('ageInput').value;p.avatar=avatar;}else{data.profiles.push({name,age:$('ageInput').value,avatar,stars:0,daily:{},level:1});data.active=data.profiles.length-1;}editingProfile=false;customAvatar=null;$('photoInput').value='';save();$('profileDialog').close();$('nameInput').value='';renderProfiles();renderDashboard();}});
document.querySelectorAll('.avatar-choice').forEach(b=>b.onclick=()=>{document.querySelectorAll('.avatar-choice').forEach(x=>x.classList.remove('selected'));b.classList.add('selected');});
document.querySelectorAll('.category').forEach(b=>b.onclick=()=>{const cat=b.dataset.category;mode='review';dailyTasks=bank.filter(x=>x.cat===cat);taskIndex=0;renderTask();show('lesson');});
$('listenBtn').onclick=()=>speak(currentTask?.say||'');$('nextBtn').onclick=next;$('backBtn').onclick=renderDashboard;$('switchProfile').onclick=()=>{renderProfiles();show('welcome');};$('homeBtn').onclick=()=>getKid()?renderDashboard():show('welcome');
$('dailyStart').onclick=startDaily;$('reviewStart').onclick=startReview;

const prophetStories=[
['Odam','🌳',['Bog‘','Kema','Tog‘','Quduq'],'Bog‘','Odam алайҳиссаломнинг яратилиши ҳақида ўрганамиз.'],
['Idris','✍️',['Qalam','Kema','Tuya','Baliq'],'Qalam','Idris алайҳиссалом ҳақидаги маълумотлар.'],
['Nuh','🚢',['Kema','Tuya','Quduq','Asa'],'Kema','Nuh алайҳиссалом қавмига кема ясаган.'],
['Hud','🌬️',['Shamol','Quduq','Baliq','Qalam'],'Shamol','Hud алайҳиссалом ва Od қавми ҳақида.'],
['Solih','🐪',['Tuya','Kema','Baliq','Qilich'],'Tuya','Solih алайҳиссалом қавмига туя мўъжиза қилиб берилган.'],
['Ibrohim','🔥',['Olov','Kema','Quduq','Qayiq'],'Olov','Ibrohim алайҳиссалом ва олов воқеаси.'],
['Lut','🏘️',['Shahar','Kema','Tuya','Qalam'],'Shahar','Lut алайҳиссаломнинг қавми ҳақида.'],
['Ismoil','🕋',['Ka’ba','Quduq','Kema','Baliq'],'Ka’ba','Ismoil алайҳиссалом ва Ka’ba тарихи.'],
['Ishoq','🐑',['Qo‘y','Kema','Qalam','Baliq'],'Qo‘y','Ishoq алайҳиссалом ҳақидаги қисса.'],
['Ya’qub','👨‍👦',['Oila','Kema','Tuya','Olov'],'Oila','Ya’qub алайҳиссаломнинг оиласи ҳақида.'],
['Yusuf','🕳️',['Quduq','Kema','Tuya','Daraxt'],'Quduq','Yusuf алайҳиссалом қиссасида қудуқ муҳим ўрин тутади.'],
['Ayyub','🌿',['Sabr ramzi','Kema','Tuya','Qalam'],'Sabr ramzi','Ayyub алайҳиссалом сабрлари билан ибратдир.'],
['Shu’ayb','⚖️',['Tarozu','Kema','Baliq','Asa'],'Tarozu','Shu’ayb алайҳиссалом ҳалол савдога чақирган.'],
['Muso','🪄',['Asa','Quduq','Kema','Tarozu'],'Asa','Muso алайҳиссалом қиссасида aso бор.'],
['Horun','🗣️',['Nutq','Tuya','Baliq','Quduq'],'Nutq','Horun алайҳиссалом Muso алайҳиссаломга ёрдам берган.'],
['Zul-Kifl','🌱',['Sabr','Kema','Tuya','Baliq'],'Sabr','Zul-Kifl алайҳиссалом номи Қуръонда зикр қилинган.'],
['Dovud','🛡️',['Sovut','Quduq','Kema','Tuya'],'Sovut','Dovud алайҳиссаломга sovut ясаш ўргатилган.'],
['Sulaymon','🐦',['Hudhud qushi','Kema','Tuya','Quduq'],'Hudhud qushi','Sulaymon алайҳиссалом қиссасида ҳудҳуд қуши бор.'],
['Ilyos','⛰️',['Tog‘','Kema','Quduq','Tuya'],'Tog‘','Ilyos алайҳиссалом ҳақидаги қисса.'],
['Alyasa','🌿',['Yashil nihol','Kema','Baliq','Olov'],'Yashil nihol','Alyasa алайҳиссалом номи Қуръонда келган.'],
['Yunus','🐋',['Katta baliq','Tuya','Kema','Tarozu'],'Katta baliq','Yunus алайҳиссалом қиссасида катта балиқ воқеаси бор.'],
['Zakariyo','🌸',['Gul','Kema','Tuya','Qilich'],'Gul','Zakariyo алайҳиссалом Yahyo алайҳиссаломнинг отаси.'],
['Yahyo','📜',['Hikmat','Kema','Tuya','Quduq'],'Hikmat','Yahyo алайҳиссаломга ёшликдан ҳикмат берилган.'],
['Iso','🍼',['Beshik','Kema','Quduq','Tuya'],'Beshik','Iso алайҳиссалом чақалоқликларида гапирган.'],
['Muhammad ﷺ','📖',['Qur’on','Kema','Tuya','Quduq'],'Qur’on','Муҳаммад ﷺ — охирги пайғамбар.']
];
let storyIndex=0,storyKind='prophets';
function showStory(){const item=storyKind==='prophets'?prophetStories[storyIndex]:muhammadFacts[storyIndex];$('storyHeading').textContent=storyKind==='prophets'?'25 payg‘ambar tarixi':'Payg‘ambarimiz Muhammad ﷺ';$('storyEmoji').textContent=item[1];$('storyQuestion').textContent=item[0]==='Muhammad ﷺ'?'Muhammad ﷺ qissasiga mos rasmni tanla':`${item[0]} payg‘ambar deyilganda qaysi rasm mos?`;$('storyHint').textContent=item[4]||'To‘g‘ri javobni tanla.';$('storyAnswers').innerHTML='';$('storyFeedback').textContent='';$('storyNext').classList.add('hidden');item[2].forEach((o)=>{const b=document.createElement('button');b.className='answer story-option';const em=storyIcons[o]||'✨';b.innerHTML=`<span class="picture">${em}</span><b>${o}</b>`;b.onclick=()=>{if(b.dataset.done)return;b.dataset.done='1';if(o===item[3]){b.classList.add('correct');$('storyFeedback').textContent='Barakalla! Ofarin! ⭐';}else{b.classList.add('wrong');$('storyFeedback').textContent=`Yana urinib ko‘r. To‘g‘ri javob: ${item[3]}`;[...$('storyAnswers').children].forEach(x=>{if(x.textContent.includes(item[3]))x.classList.add('correct');});} [...$('storyAnswers').children].forEach(x=>x.disabled=true);$('storyNext').classList.remove('hidden');};$('storyAnswers').append(b);});show('storyScreen');}
const storyIcons={'Bog‘':'🌴','Qalam':'✍️','Kema':'🚢','Shamol':'🌬️','Tuya':'🐪','Olov':'🔥','Shahar':'🏘️','Ka’ba':'🕋','Qo‘y':'🐑','Oila':'👨‍👩‍👦','Quduq':'🕳️','Sabr ramzi':'🌿','Tarozu':'⚖️','Asa':'🪄','Nutq':'🗣️','Sabr':'🌱','Sovut':'🛡️','Hudhud qushi':'🐦','Tog‘':'⛰️','Yashil nihol':'🌱','Katta baliq':'🐋','Gul':'🌸','Hikmat':'📜','Beshik':'🍼','Qur’on':'📖'};
const muhammadFacts=[
['Onalarining ismi','🌷',['Omina','Halima','Xadicha','Oisha'],'Omina','Onalarining исми Омина бинти Ваҳб.'],
['Otalarining ismi','🌿',['Abdulloh','Abu Tolib','Abu Bakr','Umar'],'Abdulloh','Otalarining исми Абдуллоҳ ибн Абдулмутталиб.'],
['Taxminan qaysi yilda tug‘ilganlar?','📅',['570-yil','610-yil','622-yil','632-yil'],'570-yil','Тахминан милодий 570 йил, Фил йилида туғилганлар.'],
['Qaysi yilda vafot etganlar?','🕊️',['632-yil','570-yil','610-yil','622-yil'],'632-yil','632 йилда Madinada вафот этганлар.'],
['Qaysi kitob eng buyuk mo‘jizalari?','📖',['Qur’oni Karim','Tavrot','Zabur','Injil'],'Qur’oni Karim','Қуръони Карим — энг буюк ва доимий мўъжизалари.'],
['Nechta farzandlari bo‘lgan?','👨‍👩‍👧',['7 nafar','3 nafar','5 nafar','9 nafar'],'7 nafar','Уларнинг 3 ўғил ва 4 қиз фарзандлари бўлган.'],
['Qizlaridan birini tanla','🌸',['Fotima','Maryam','Osiyo','Omina'],'Fotima','Қизларининг исмлари: Зайнаб, Руқайя, Умму Кулсум ва Фотима.'],
['O‘g‘illaridan birini tanla','🌱',['Ibrohim','Ali','Umar','Hamza'],'Ibrohim','Ўғилларининг исмлари: Қосим, Абдуллоҳ ва Иброҳим.']
];
$('prophetsBtn').onclick=()=>{storyKind='prophets';storyIndex=0;showStory();};$('muhammadBtn').onclick=()=>{storyKind='muhammad';storyIndex=0;showStory();};$('storyBack').onclick=renderDashboard;$('storyNext').onclick=()=>{storyIndex++;const max=storyKind==='prophets'?prophetStories.length:muhammadFacts.length;if(storyIndex>=max){$('storyFeedback').textContent='Barakalla! Bo‘lim yakunlandi.';$('storyNext').classList.add('hidden');storyIndex=0;return;}showStory();};
$('editProfile').onclick=()=>{const p=getKid();if(!p)return;editingProfile=true;customAvatar=null;$('photoInput').value='';$('profileDialogTitle').textContent='Profilni o‘zgartirish';$('nameInput').value=p.name;$('ageInput').value=String(p.age);document.querySelectorAll('.avatar-choice').forEach(x=>x.classList.toggle('selected',x.textContent===p.avatar));$('profileDialog').showModal();};

renderProfiles();if(data.profiles.length&&data.active!==null)renderDashboard();else show('welcome');
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});


// Islom ruknlari, imon ruknlari va besh vaqt namozni avval kartochkalar, keyin mashq orqali o‘rgatish.
const islamPillars=[
 ['Shahodat','🤲','Alloh yagona, Muhammad ﷺ Uning elchisi ekaniga guvohlik berish.'],
 ['Namoz','🕌','Har kuni besh vaqt namoz o‘qish.'],
 ['Ro‘za','🌙','Ramazon oyida tongdan quyosh botguncha ro‘za tutish.'],
 ['Zakot','🤝','Shartlari to‘lganda molning belgilangan qismini haqdorlarga berish.'],
 ['Haj','🕋','Imkoni yetgan musulmonning umrida bir marta haj qilishi.']
];
const imanPillars=[
 ['Allohga imon','☝️','Alloh bor va yagona ekaniga ishonish.'],
 ['Farishtalarga imon','🪽','Alloh yaratgan farishtalarga ishonish.'],
 ['Kitoblarga imon','📖','Alloh nozil qilgan ilohiy kitoblarga ishonish.'],
 ['Payg‘ambarlarga imon','🌟','Alloh yuborgan payg‘ambarlarga ishonish.'],
 ['Oxirat kuniga imon','🌅','Qiyomat va oxirat borligiga ishonish.'],
 ['Qadarga imon','✨','Yaxshilik va yomonlik Allohning ilmi va irodasi bilan bo‘lishiga ishonish.']
];
const prayerCards=[
 ['Bomdod','🌌','Tong yorishgandan quyosh chiqишидан олдинги вақт.'],
 ['Peshin','☀️','Quyosh zavoldan o‘tgach, kunduzgi vaqt.'],
 ['Asr','🌤️','Kunning ikkinchi yarmidagi vaqt.'],
 ['Shom','🌇','Quyosh botgandan keyingi vaqt.'],
 ['Xufton','🌙','Shafaq yo‘qolgach kiradigan tungi vaqt.']
];
let faithMode='pillars',faithStage='learn',faithQ=0;
function activeFaithCards(){return faithMode==='pillars'?islamPillars:faithMode==='iman'?imanPillars:prayerCards;}
function openFaith(modeName){faithMode=modeName;faithStage='learn';faithQ=0;const titles={pillars:'Islomning besh rukni',iman:'Imonning olti rukni',prayers:'Besh vaqt namoz'};$('faithHeading').textContent=titles[faithMode];$('faithTitle').textContent='Avval o‘rganamiz';$('faithDescription').textContent='Har bir kartochkada rasm, nom va qisqa izoh bor. Ularni ko‘rib chiq.';$('faithCards').classList.remove('hidden');$('faithQuiz').classList.add('hidden');$('faithStartQuiz').classList.remove('hidden');$('faithNext').classList.add('hidden');$('faithCards').innerHTML='';activeFaithCards().forEach(([name,icon,desc])=>{const c=document.createElement('div');c.className='faith-card';c.innerHTML=`<span class="faith-picture">${icon}</span><b>${name}</b><small>${desc}</small>`;$('faithCards').append(c);});show('faithScreen');}
function startFaithQuiz(){faithStage='quiz';faithQ=0;$('faithCards').classList.add('hidden');$('faithStartQuiz').classList.add('hidden');$('faithQuiz').classList.remove('hidden');renderFaithQuestion();}
function renderFaithQuestion(){const cards=activeFaithCards();const item=cards[faithQ];$('faithQuestion').textContent=faithMode==='prayers'?`Qaysi namoz ${item[2].toLowerCase()}`:`“${item[0]}” qaysi rasm va tushunchaga mos?`;$('faithFeedback').textContent='';$('faithNext').classList.add('hidden');$('faithAnswers').innerHTML='';seededShuffle(cards,seedHash(faithMode+'-'+faithQ)).forEach(opt=>{const b=document.createElement('button');b.className='answer story-option';b.innerHTML=`<span class="picture">${opt[1]}</span><b>${opt[0]}</b>`;b.onclick=()=>{[...$('faithAnswers').children].forEach(x=>x.disabled=true);if(opt===item){b.classList.add('correct');$('faithFeedback').textContent='Barakalla! Ofarin! ⭐';}else{b.classList.add('wrong');$('faithFeedback').textContent=`To‘g‘ri javob: ${item[0]}`;[...$('faithAnswers').children].forEach(x=>{if(x.textContent.includes(item[0]))x.classList.add('correct');});}$('faithNext').classList.remove('hidden');};$('faithAnswers').append(b);});}
$('faithBtn').onclick=()=>openFaith('pillars');$('imanBtn').onclick=()=>openFaith('iman');$('prayerBtn').onclick=()=>openFaith('prayers');$('faithBack').onclick=renderDashboard;$('faithStartQuiz').onclick=startFaithQuiz;$('faithNext').onclick=()=>{faithQ++;if(faithQ>=activeFaithCards().length){$('faithFeedback').textContent='Ajoyib! Bo‘lim tugadi. ⭐';$('faithNext').classList.add('hidden');$('faithCards').classList.remove('hidden');$('faithQuiz').classList.add('hidden');$('faithStartQuiz').textContent='Yana mashq qilish';$('faithStartQuiz').classList.remove('hidden');$('faithStartQuiz').onclick=startFaithQuiz;return;}renderFaithQuestion();};
