/* PUG APOCALYPSE — compact Three.js game runtime */
const $ = s => document.querySelector(s);
const canvas = $('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x718079);
scene.fog = new THREE.FogExp2(0x718079, 0.018);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 150);
camera.position.set(0, 21, 24);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputEncoding = THREE.sRGBEncoding;

const hemi = new THREE.HemisphereLight(0xdde3ca,0x3b493d,1.45); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffedbd,2.1); sun.position.set(-18,28,12); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.camera.left=-28; sun.shadow.camera.right=28; sun.shadow.camera.top=28; sun.shadow.camera.bottom=-28; scene.add(sun);

const mats={lime:new THREE.MeshStandardMaterial({color:0xc8f05a}),dark:new THREE.MeshStandardMaterial({color:0x26302d,roughness:.7}),fur:new THREE.MeshStandardMaterial({color:0xb68d66,roughness:.85}),tan:new THREE.MeshStandardMaterial({color:0xd1aa78,roughness:.85}),black:new THREE.MeshStandardMaterial({color:0x343431}),metal:new THREE.MeshStandardMaterial({color:0x7e9187,metalness:.45,roughness:.5}),alien:new THREE.MeshStandardMaterial({color:0x7455b8,emissive:0x24144a,emissiveIntensity:.4})};

// Ground and ruined city
const ground = new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshStandardMaterial({color:0x69766c,roughness:1}));
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
const roadPts=[new THREE.Vector3(-20,-.02,-1),new THREE.Vector3(-10,-.02,-.7),new THREE.Vector3(-3,-.02,1),new THREE.Vector3(5,-.02,.2),new THREE.Vector3(13,-.02,-1.2),new THREE.Vector3(21,-.02,-.5)];
const curve=new THREE.CatmullRomCurve3(roadPts);
const road=new THREE.Mesh(new THREE.TubeGeometry(curve,100,2.1,8,false),new THREE.MeshStandardMaterial({color:0x4f5952,roughness:.95})); road.position.y=.02; road.receiveShadow=true; scene.add(road);

function box(x,y,z,w,h,d,m){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o}
// ruined skyline
for(let i=0;i<38;i++){const x=-34+(i%12)*6+(i%3)*.7,z=-18-Math.floor(i/12)*5-Math.random()*4;if(Math.abs(x)<7&&z>-10)continue;const h=3+Math.random()*8;box(x,h/2,z,2+Math.random()*3,h,2+Math.random()*2,new THREE.MeshStandardMaterial({color:i%4===0?0x4a5047:0x596158,roughness:.95}));}
// rubble and wrecks
for(let i=0;i<34;i++){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.25+Math.random()*.55,0),new THREE.MeshStandardMaterial({color:0x4e5750,roughness:1}));m.position.set((Math.random()-.5)*48,.25,(Math.random()-.5)*34);m.rotation.set(Math.random(),Math.random(),Math.random());m.castShadow=true;scene.add(m)}

const kennel=new THREE.Group();const baseMat=new THREE.MeshStandardMaterial({color:0x4f6258,metalness:.25,roughness:.6});
const kennelFloor=new THREE.Mesh(new THREE.CylinderGeometry(2.5,2.8,.65,12),baseMat);kennelFloor.position.y=.32;kennel.add(kennelFloor);
for(let i=0;i<4;i++){const wall=new THREE.Mesh(new THREE.BoxGeometry(.25,2,2),baseMat);wall.position.set(Math.cos(i*Math.PI/2)*2.15,1.3,Math.sin(i*Math.PI/2)*2.15);wall.rotation.y=i*Math.PI/2;kennel.add(wall)}
const roof=new THREE.Mesh(new THREE.CylinderGeometry(2.7,2.7,.18,12),mats.dark);roof.position.y=2.45;kennel.add(roof);scene.add(kennel);kennel.position.set(21,0,-.5);

const types=[
{id:'sentinel',name:'SENTINEL',role:'BALANCED',cost:90,color:0xc8f05a,range:5.2,damage:24,rate:.72,bullet:'#c8f05a'},
{id:'sniper',name:'LONG BARK',role:'SCOPE',cost:140,color:0x70c4cf,range:8,damage:62,rate:1.65,bullet:'#78d4dc'},
{id:'flamer',name:'HOT TOAST',role:'AREA',cost:120,color:0xff9e59,range:3.8,damage:12,rate:.24,bullet:'#ff9e59'},
{id:'tesla',name:'TESLA PUG',role:'CHAIN',cost:160,color:0xa88be9,range:5,damage:20,rate:.85,bullet:'#bba2ff'},
{id:'rocket',name:'BOOM DOG',role:'SPLASH',cost:180,color:0xffcf78,range:6.5,damage:48,rate:1.55,bullet:'#ffb264'},
{id:'factory',name:'MECH KENNEL',role:'DEPLOY',cost:220,color:0x8bd6a3,range:0,damage:0,rate:7,bullet:'#c8f05a'}
];

const pads=[[-16,-5],[-12,-6],[-7,-4],[-2,-6],[4,-5],[10,-5],[16,-4],[-15,5],[-9,5],[-3,5],[4,6],[11,5]];
const padMeshes=[];
for(let i=0;i<pads.length;i++){const [x,z]=pads[i];const pad=new THREE.Mesh(new THREE.CylinderGeometry(1.05,1.16,.12,8),new THREE.MeshStandardMaterial({color:0x5e7560,emissive:0x1b2a20,emissiveIntensity:.25,roughness:.7}));pad.position.set(x,.08,z);pad.receiveShadow=true;pad.userData.pad=i;scene.add(pad);padMeshes.push(pad);const ring=new THREE.Mesh(new THREE.RingGeometry(1.12,1.18,8),new THREE.MeshBasicMaterial({color:0xa8c868,transparent:true,opacity:.45,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.16,z);scene.add(ring)}

const state={cash:450,baseHP:100,wave:1,game:'prep',prep:20,paused:false,spawnTimer:0,spawnQueue:[],mode:'campaign',end:false};
let selectedType=null,selectedUnit=null,hoverPad=null,placingPreview=null,rangeRing=null;
let units=[],enemies=[],projectiles=[],effects=[],mechs=[];
const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
const clock=new THREE.Clock();let elapsed=0;

function mat(color,metalness=.1,rough=.7){return new THREE.MeshStandardMaterial({color,metalness,roughness:rough})}
function mesh(g,m){const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;return o}
function makePug(type){const g=new THREE.Group();const furMat=mat(type?.color||0xb68d66,.05,.85);const body=mesh(new THREE.SphereGeometry(.62,14,10),furMat);body.scale.set(1,.75,1.15);body.position.y=.72;g.add(body);const head=mesh(new THREE.SphereGeometry(.46,14,10),mat(type?.color||0xd1aa78,.05,.85));head.position.set(0,1.18,.42);g.add(head);for(const s of [-1,1]){const ear=mesh(new THREE.ConeGeometry(.16,.38,7),mats.dark);ear.position.set(s*.31,1.49,.36);ear.rotation.z=s*.18;g.add(ear);const leg=mesh(new THREE.CylinderGeometry(.12,.14,.48,8),mats.fur||furMat);leg.position.set(s*.34,.25,.38);g.add(leg)}const eyeMat=new THREE.MeshBasicMaterial({color:0x151515});for(const s of [-1,1]){const eye=mesh(new THREE.SphereGeometry(.045,8,6),eyeMat);eye.position.set(s*.16,1.24,.86);g.add(eye)}const snout=mesh(new THREE.SphereGeometry(.16,10,8),mats.tan);snout.position.set(0,1.1,.79);g.add(snout);return g}

function makeEnemy(kind,boss=false){const g=new THREE.Group();const bodyMat=kind==='brute'?mat(0x8d5e45):kind==='phantom'?mat(0x61c4aa):mats.alien;const body=mesh(kind==='brute'?new THREE.SphereGeometry(.75,12,9):new THREE.SphereGeometry(.48,12,9),bodyMat);body.position.y=.65;body.scale.z=1.25;g.add(body);for(const s of [-1,1]){const leg=mesh(new THREE.CylinderGeometry(.09,.12,.48,7),mats.dark);leg.position.set(s*.28,.28,.18);leg.rotation.z=s*.25;g.add(leg);const arm=mesh(new THREE.CylinderGeometry(.07,.11,.7,7),bodyMat);arm.position.set(s*.62,.7,.05);arm.rotation.z=s*.55;g.add(arm)}const eye=mesh(new THREE.BoxGeometry(.36,.08,.08),mats.lime);eye.position.set(0,1.05,.46);g.add(eye);if(boss){g.scale.setScalar(1.65);const horn=mesh(new THREE.ConeGeometry(.18,.55,7),mats.dark);horn.position.set(0,1.55,.15);horn.rotation.x=.35;g.add(horn)}return g}

function makeTower(type){const g=makePug(type);const pack=mesh(new THREE.BoxGeometry(.75,.25,.32),mat(type.color,.2,.5));pack.position.set(0,1.05,-.45);g.add(pack);if(type.id==='sniper'){const gun=mesh(new THREE.CylinderGeometry(.055,.055,.9,8),mats.dark);gun.rotation.x=Math.PI/2;gun.position.set(0,1.22,.95);g.add(gun)}else if(type.id==='flamer'){const nozzle=mesh(new THREE.CylinderGeometry(.11,.16,.55,8),mat(type.color,.4,.4));nozzle.rotation.x=Math.PI/2;nozzle.position.set(0,1.15,.82);g.add(nozzle)}else if(type.id==='tesla'){for(let i=0;i<3;i++){const coil=mesh(new THREE.TorusGeometry(.18+i*.09,.025,6,12),mat(type.color,.5,.3));coil.position.set(0,1.18+i*.18,.25);g.add(coil)}}else if(type.id==='rocket'){const launcher=mesh(new THREE.BoxGeometry(.38,.25,.7),mats.dark);launcher.position.set(0,1.28,.55);g.add(launcher)}else if(type.id==='factory'){const kennel=mesh(new THREE.BoxGeometry(.8,.65,.7),mats.metal);kennel.position.set(0,.9,.2);g.add(kennel)}g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}

function buildCards(){const dock=$('#tower-cards');dock.innerHTML='';types.forEach((t,i)=>{const el=document.createElement('button');el.className='tower-card';el.dataset.id=t.id;el.innerHTML=`<span class="tower-key">${i+1}</span><div class="tower-art" style="--tower:${'#'+t.color.toString(16).padStart(6,'0')}"><i></i></div><span class="tower-name">${t.name}</span><span class="tower-role">${t.role}</span><strong>✦ ${t.cost}</strong>`;el.onclick=()=>chooseTower(t.id);dock.appendChild(el)})}

function chooseTower(id){const t=types.find(x=>x.id===id);if(!t)return;if(state.cash<t.cost){toast('NOT ENOUGH SCRAP');return}selectedType=t;selectedUnit=null;document.querySelectorAll('.tower-card').forEach(c=>c.classList.toggle('selected',c.dataset.id===id));if(placingPreview)scene.remove(placingPreview);placingPreview=makeTower(t);placingPreview.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.45}});scene.add(placingPreview);updateSelection()}

function buildTower(type,idx){if(state.cash<type.cost||units.some(u=>u.padIndex===idx))return;const [x,z]=pads[idx];const g=makeTower(type);g.position.set(x,0,z);g.userData={unit:true};scene.add(g);const u={mesh:g,type,level:1,damage:type.damage,range:type.range,rate:type.rate,cooldown:.3,padIndex:idx};u.mesh.userData.unit=u;units.push(u);state.cash-=type.cost;updateCash();placingPreview&&scene.remove(placingPreview);placingPreview=null;selectedType=null;document.querySelectorAll('.tower-card').forEach(c=>c.classList.remove('selected'));toast(`${type.name} DEPLOYED`);selectUnit(u)}

function selectUnit(u){selectedUnit=u;selectedType=null;document.querySelectorAll('.tower-card').forEach(c=>c.classList.remove('selected'));rangeRing&&scene.remove(rangeRing);if(u.type.range>0){rangeRing=mesh(new THREE.RingGeometry(u.range,u.range+.05,48),new THREE.MeshBasicMaterial({color:u.type.color,transparent:true,opacity:.45,side:THREE.DoubleSide}));rangeRing.rotation.x=-Math.PI/2;rangeRing.position.set(u.mesh.position.x,.2,u.mesh.position.z);scene.add(rangeRing)}updateSelection()}

function updateSelection(){const panel=$('#selection-panel');if(!selectedUnit){panel.classList.add('hidden');return}const u=selectedUnit,cost=60*u.level;panel.classList.remove('hidden');panel.innerHTML=`<div class="sel-title"><div><small>SELECTED UNIT</small><b>${u.type.name}</b></div><button id="close-sel">×</button></div><div class="level-row"><span>LEVEL ${u.level}</span><span>LVL ${u.level}/3</span></div><div class="sel-stats"><span>DAMAGE <b>${u.damage}</b></span><span>RANGE <b>${u.range.toFixed(1)}</b></span><span>RATE <b>${u.rate.toFixed(2)}</b></span></div><button id="upgrade" class="upgrade-btn">UPGRADE <b>✦ ${cost}</b></button><button id="sell" class="sell-btn">SELL <b>+${Math.floor(u.type.cost*.55*u.level)}</b></button>`;$('#close-sel').onclick=()=>{selectedUnit=null;panel.classList.add('hidden');rangeRing&&scene.remove(rangeRing);rangeRing=null};$('#upgrade').onclick=()=>{if(u.level>=3){toast('MAX LEVEL');return}if(state.cash<cost){toast('NOT ENOUGH SCRAP');return}state.cash-=cost;u.level++;u.damage*=1.45;u.range*=1.08;u.rate*=.82;u.mesh.scale.multiplyScalar(1.12);updateCash();updateSelection();toast('UPGRADE COMPLETE')};$('#sell').onclick=()=>{state.cash+=Math.floor(u.type.cost*.55*u.level);units=units.filter(x=>x!==u);scene.remove(u.mesh);rangeRing&&scene.remove(rangeRing);rangeRing=null;selectedUnit=null;panel.classList.add('hidden');updateCash();toast('UNIT RECYCLED')}}

function getPad(e){const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(padMeshes,false)[0]?.object}
canvas.addEventListener('pointermove',e=>{hoverPad=getPad(e);padMeshes.forEach(p=>{const occupied=units.some(u=>u.padIndex===p.userData.pad);p.material.color.setHex(p===hoverPad?(selectedType&&!occupied&&state.cash>=selectedType.cost?0xa4d65d:0xc75c54):(occupied?0x88784c:0x5e7560))});if(placingPreview&&hoverPad){const [x,z]=pads[hoverPad.userData.pad];placingPreview.position.set(x,.04,z)}});
canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;const pad=getPad(e);if(pad&&selectedType){const idx=pad.userData.pad;if(units.some(u=>u.padIndex===idx)){toast('PAD OCCUPIED')}else buildTower(selectedType,idx);return}
const r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(scene.children,true);let u=null;for(const h of hits){let o=h.object;while(o){if(o.userData?.unit){u=o.userData.unit;break}o=o.parent}if(u)break}if(u)selectUnit(u);else if(!e.target.closest?.('.tower-card')){selectedUnit=null;rangeRing&&scene.remove(rangeRing);rangeRing=null;updateSelection()}});

function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(e._timer);e._timer=setTimeout(()=>e.classList.remove('show'),1800)}
function log(t){const f=$('#feed');const p=document.createElement('p');p.innerHTML=`<b>${String(Math.floor(elapsed/60)).padStart(2,'0')}:${String(Math.floor(elapsed%60)).padStart(2,'0')}</b> ${t}`;f.prepend(p);while(f.children.length>5)f.lastChild.remove()}
function updateCash(){ $('#cash').textContent=state.cash;$('#unit-count').textContent=units.length}

function spawnEnemy(kind,boss=false){const g=makeEnemy(kind,boss);const p=curve.getPointAt(0);g.position.set(p.x,0,p.z);scene.add(g);const hp=(boss?1000:kind==='brute'?260:kind==='crawler'?90:kind==='phantom'?130:160)*(1+(state.wave-1)*.13);enemies.push({mesh:g,kind,boss,hp,maxHp:hp,speed:(boss?.055:kind==='crawler'?.13:kind==='brute'?-.08+.09:.08)*(1+state.wave*.008),progress:0,hit:0})}
function queueWave(){state.spawnQueue=[];const count=state.mode==='boss'?8:6+state.wave*2;for(let i=0;i<count;i++){let kind=i%7===6?'brute':i%5===0?'crawler':i%9===8?'phantom':'grunt';const boss=state.mode==='boss'||state.wave%5===0?i===count-1:false;state.spawnQueue.push({kind,boss})}}
function startWave(){if(state.game==='battle'||state.end)return;if(state.game==='prep'&&state.prep>0){state.cash+=25;updateCash();toast('EARLY DEPLOYMENT +25 SCRAP')}state.game='battle';state.spawnQueue=[];queueWave();state.spawnTimer=.2;$('#wave-state').textContent='HOSTILES ENGAGING';$('#start-wave').classList.add('disabled')}

function chooseTarget(u){const alive=enemies.filter(e=>!e.dead&&e.mesh.position.distanceTo(u.mesh.position)<=u.range);if(!alive.length)return null;alive.sort((a,b)=>b.progress-a.progress);return alive[0]}
function damageEnemy(e,d,u){if(e.dead)return;e.hp-=d;e.hit=.08;if(e.hp<=0){e.dead=true;scene.remove(e.mesh);enemies=enemies.filter(x=>x!==e);const bonus=e.boss?180:e.kind==='brute'?32:18;state.cash+=bonus;updateCash();spark(e.mesh.position.x,1,e.mesh.position.z,e.boss?0xffcf78:0xc8f05a,10)}}
function beam(a,b,c){const dir=b.clone().sub(a),len=dir.length();const g=new THREE.CylinderGeometry(.035,.035,len,6);const l=mesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.85}));l.position.copy(a.clone().add(b).multiplyScalar(.5));l.lookAt(b);effects.push({mesh:l,life:.12,max:.12,beam:true});scene.add(l)}
function spark(x,y,z,c,n=6){for(let i=0;i<n;i++){const p=mesh(new THREE.SphereGeometry(.025+Math.random()*.04,5,4),new THREE.MeshBasicMaterial({color:c,transparent:true}));p.position.set(x,y,z);scene.add(p);effects.push({mesh:p,life:.35+Math.random()*.45,max:.8,vel:new THREE.Vector3((Math.random()-.5)*3,Math.random()*2,(Math.random()-.5)*3)})}}
function projectile(a,b,u){const p=mesh(new THREE.SphereGeometry(u.type.id==='rocket'?0.13:.07,8,6),new THREE.MeshBasicMaterial({color:u.type.bullet}));p.position.copy(a);scene.add(p);projectiles.push({mesh:p,target:b,damage:u.damage,speed:u.type.id==='sniper'?18:10,kind:u.type.id==='rocket'? 'rocket':'shot',u})}
function fire(u,e){u.cooldown=u.rate;if(u.type.id==='factory')return;u.mesh.lookAt(e.mesh.position.x,u.mesh.position.y,e.mesh.position.z);const a=new THREE.Vector3(u.mesh.position.x,1.15,u.mesh.position.z);const b=e.mesh.position.clone();b.y=.8;beam(a,b,u.type.bullet&&parseInt(u.type.bullet.slice(1),16)||0xffffff);projectile(a,e,u);if(u.type.id==='tesla'){for(const q of enemies.filter(x=>x!==e&&x.mesh.position.distanceTo(e.mesh.position)<2.5).slice(0,2))damageEnemy(q,u.damage*.6,u)}if(u.type.id==='rocket'&&e.hp<=u.damage){spark(b.x,b.y,b.z,0xffa451,16)}}

function completeWave(){if(state.end)return;state.game='prep';state.prep=Math.max(8,20-state.wave*.5);state.cash+=65+state.wave*5;$('#bonus').textContent=65+state.wave*5;updateCash();state.wave++;$('#wave-number').textContent=String(state.wave).padStart(2,'0');log(`Wave cleared. Scrap recovered.`);if(state.mode==='campaign'&&state.wave>25){endGame(true)}if(state.mode==='boss')state.wave=4}
function endGame(win){state.end=true;state.paused=true;$('#end-screen').classList.remove('hidden');$('#end-title').textContent=win?'VICTORY':'DEFEAT';$('#end-title').style.color=win?'var(--lime)':'#ff785f';$('#end-copy').textContent=win?'The kennel holds. Earth still has a heartbeat.':'The perimeter has fallen. Every good dog gets back up.'}

function update(dt){if(state.paused)return;elapsed+=dt;if(state.game==='prep'){state.prep-=dt;$('#countdown').innerHTML=`INBOUND IN <b>${Math.max(0,Math.ceil(state.prep))}</b>s`;if(state.prep<=0)startWave()}else{$('#countdown').textContent='PERIMETER UNDER ATTACK';if(state.spawnQueue.length){state.spawnTimer-=dt;if(state.spawnTimer<=0){const s=state.spawnQueue.shift();spawnEnemy(s.kind,s.boss);state.spawnTimer=Math.max(.45,1.15-state.wave*.018)}}else if(!enemies.length)completeWave()}
for(const e of [...enemies]){if(e.dead)continue;e.progress+=e.speed*dt;e.progress=Math.min(e.progress,1);const p=curve.getPointAt(e.progress);const p2=curve.getPointAt(Math.min(1,e.progress+.01));e.mesh.position.set(p.x,0,p.z);e.mesh.rotation.y=Math.atan2(p2.x-p.x,p2.z-p.z);e.mesh.position.y=Math.abs(Math.sin(elapsed*(e.kind==='brute'?5:9)))*.04;if(e.hit>0)e.hit-=dt;if(e.progress>=1){enemies=enemies.filter(x=>x!==e);scene.remove(e.mesh);state.baseHP-=e.boss?24:e.kind==='brute'?12:5;state.baseHP=Math.max(0,state.baseHP);$('#base-text').textContent=state.baseHP+'%';$('#base-health').style.width=state.baseHP+'%';$('#base-health').style.background=state.baseHP<35?'#ff785f':'var(--lime)';spark(p.x,.6,p.z,0xff785f,12);if(state.baseHP<=0)endGame(false)}}
for(const u of [...units]){u.cooldown-=dt;if(u.type.id==='factory'){if(u.cooldown<=0){spawnMech(u);u.cooldown=u.rate*(1-(u.level-1)*.08)}continue}const e=chooseTarget(u);if(e&&u.cooldown<=0)fire(u,e)}
for(const m of [...mechs]){m.life-=dt;m.cool-=dt;if(!m.target||m.target.dead)m.target=enemies.sort((a,b)=>b.progress-a.progress)[0];if(m.target){const d=m.target.mesh.position.clone().sub(m.mesh.position);const dist=d.length();m.mesh.rotation.y=Math.atan2(d.x,d.z);if(dist>1.2){m.mesh.position.add(d.normalize().multiplyScalar(dt*1.5));}else if(m.cool<=0){damageEnemy(m.target,35,null);m.cool=.75;spark(m.target.mesh.position.x,.8,m.target.mesh.position.z,0xffcf78,5)}}if(m.life<=0){scene.remove(m.mesh);mechs=mechs.filter(x=>x!==m)}}
for(const p of [...projectiles]){if(p.target.dead){scene.remove(p.mesh);projectiles=projectiles.filter(x=>x!==p);continue}const aim=p.target.mesh.position.clone();aim.y=.8;const d=aim.sub(p.mesh.position),step=p.speed*dt;if(d.length()<step){if(p.kind==='rocket')spark(aim.x,aim.y,aim.z,0xffa451,14);damageEnemy(p.target,p.damage,p.u);scene.remove(p.mesh);projectiles=projectiles.filter(x=>x!==p)}else p.mesh.position.add(d.normalize().multiplyScalar(step))}
for(const e of [...effects]){e.life-=dt;if(e.mesh.isMesh){e.mesh.material.opacity=Math.max(0,e.life/e.max);e.mesh.position.addScaledVector(e.vel||new THREE.Vector3(),dt)}if(e.life<=0){scene.remove(e.mesh);effects=effects.filter(x=>x!==e)}}
const pct=Math.min(100,state.wave*4+enemies.length*2);$('#wave-progress').style.width=pct+'%';$('#enemy-count').textContent=enemies.length+state.spawnQueue.length;$('#threat-text').textContent=state.wave<5?'LOW':state.wave<12?'ELEVATED':'SEVERE';if(rangeRing&&selectedUnit)rangeRing.material.opacity=.38+Math.sin(elapsed*3)*.12}

function spawnMech(u){const g=new THREE.Group();const shell=mesh(new THREE.BoxGeometry(.55,.55,.42),mats.metal);shell.position.y=.75;g.add(shell);const gun=mesh(new THREE.CylinderGeometry(.055,.08,.45,8),mats.dark);gun.rotation.x=Math.PI/2;gun.position.set(.25,.82,.38);g.add(gun);g.position.set(u.mesh.position.x,0,u.mesh.position.z);scene.add(g);mechs.push({mesh:g,target:null,cool:.2,life:18});spark(g.position.x,1,g.position.z,0xc8f05a,10)}

$('#start-wave').onclick=()=>{if(state.game==='prep')startWave();else toast('WAVE ALREADY ACTIVE')};
$('#pause-btn').onclick=()=>{state.paused=true;$('#pause-screen').classList.remove('hidden')};
$('#resume-btn').onclick=()=>{state.paused=false;$('#pause-screen').classList.add('hidden')};
$('#restart-btn').onclick=()=>location.reload();
$('#mode-select').onchange=e=>{state.mode=e.target.value;if(state.mode==='endless'){$('#wave-tag').textContent='/ ∞'}else if(state.mode==='boss'){state.wave=4;state.prep=8;$('#wave-tag').textContent='/ BOSS'}else{$('#wave-tag').textContent='/ 25';state.wave=1}$('#wave-number').textContent=String(state.wave).padStart(2,'0')};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#pause-screen').classList.contains('hidden')){$('#pause-screen').classList.add('hidden');state.paused=false}else{$('#pause-screen').classList.remove('hidden');state.paused=true}}const n=Number(e.key)-1;if(n>=0&&n<types.length)chooseTower(types[n].id)});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))});

buildCards();updateCash();log('Perimeter sensors online.');log('Pug squad standing by.');log('Unknown signatures inbound.');
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);update(dt);if(placingPreview&&hoverPad){placingPreview.visible=!units.some(u=>u.padIndex===hoverPad.userData.pad)}else if(placingPreview)placingPreview.visible=false;renderer.render(scene,camera)}animate();
