import * as THREE from 'three';

const mount=document.querySelector('#threeMount'), stage=document.querySelector('#avatarStage');
const audio=document.querySelector('#audio'), picker=document.querySelector('#filePicker'), list=document.querySelector('#trackList');
const title=document.querySelector('#trackTitle'), artist=document.querySelector('#trackArtist');
const playBtn=document.querySelector('#playBtn'), seek=document.querySelector('#seek');
const currentTime=document.querySelector('#currentTime'), duration=document.querySelector('#duration');
let tracks=[], current=-1, shuffle=false, repeat=false;
let scene,camera,renderer,avatar,head,leftArm,rightArm,leftLeg,rightLeg,torso;
let dragging=false,lastX=0,rotationTarget=0,characterAction='idle',actionUntil=0;
const clock=new THREE.Clock();

function material(color,roughness=.78){return new THREE.MeshStandardMaterial({color,roughness});}
function cube(parent,name,size,color,pos,mat=null){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(...size),mat||material(color));
 mesh.name=name;mesh.position.set(...pos);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function buildCharacter(){
 avatar=new THREE.Group();scene.add(avatar);
 const skin=material('#eab58a'),shirt=material('#3476d2'),pants=material('#263d70'),hair=material('#38251f');
 cube(avatar,'torso',[1.12,1.12,.58],0,[0,1.45,0],shirt);
 cube(avatar,'neck',[.28,.2,.28],0,[0,2.08,0],skin);
 head=new THREE.Group();head.position.set(0,2.55,0);avatar.add(head);
 cube(head,'head',[.9,.9,.82],0,[0,0,0],skin);
 cube(head,'hair',[.94,.2,.86],0,[0,.48,-.01],hair);
 cube(head,'hair fringe',[.34,.22,.12],0,[-.24,.34,.43],hair);
 const eyeMat=material('#172238');
 for(const x of [-.2,.2])cube(head,'eye',[.09,.12,.035],0,[x,.03,.421],eyeMat);
 cube(head,'smile',[.18,.035,.025],0,[0,-.2,.426],material('#9b5f52'));
 torso=avatar.children.find(o=>o.name==='torso');
 leftArm=new THREE.Group();leftArm.position.set(-.69,1.9,0);avatar.add(leftArm);
 cube(leftArm,'left arm',[.34,.88,.38],0,[0,-.39,0],skin);
 rightArm=new THREE.Group();rightArm.position.set(.69,1.9,0);avatar.add(rightArm);
 cube(rightArm,'right arm',[.34,.88,.38],0,[0,-.39,0],skin);
 leftLeg=new THREE.Group();leftLeg.position.set(-.29,.9,0);avatar.add(leftLeg);
 cube(leftLeg,'left leg',[.45,.9,.5],0,[0,-.43,0],pants);
 rightLeg=new THREE.Group();rightLeg.position.set(.29,.9,0);avatar.add(rightLeg);
 cube(rightLeg,'right leg',[.45,.9,.5],0,[0,-.43,0],pants);
 // Simple blocky shoes
 cube(leftLeg,'shoe',[.48,.2,.62],0,[0,-.85,.06],material('#18243d'));
 cube(rightLeg,'shoe',[.48,.2,.62],0,[0,-.85,.06],material('#18243d'));
}
function init3D(){
 scene=new THREE.Scene();scene.background=new THREE.Color('#172541');
 camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(4.6,3.5,7.2);camera.lookAt(0,1.55,0);
 renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.outputColorSpace=THREE.SRGBColorSpace;mount.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xcbdcff,0x26304a,2));
 const key=new THREE.DirectionalLight(0xffffff,3.2);key.position.set(3,7,5);key.castShadow=true;scene.add(key);
 const rim=new THREE.PointLight(0x8d7cff,25,12);rim.position.set(-3,3,-2);scene.add(rim);
 const floor=new THREE.Mesh(new THREE.CircleGeometry(4,64),material('#253657'));floor.rotation.x=-Math.PI/2;floor.position.y=-.03;floor.receiveShadow=true;scene.add(floor);
 const grid=new THREE.GridHelper(8,24,0x6376a5,0x34476b);grid.position.y=-.02;scene.add(grid);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(1.55,.018,8,100),new THREE.MeshBasicMaterial({color:0x8276ff,transparent:true,opacity:.65}));ring.rotation.x=Math.PI/2;ring.position.y=.02;scene.add(ring);
 buildCharacter();resize();
 const observer=new ResizeObserver(resize);observer.observe(stage);
 renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;renderer.domElement.setPointerCapture(e.pointerId)});
 renderer.domElement.addEventListener('pointermove',e=>{if(!dragging)return;rotationTarget+=(e.clientX-lastX)*.012;lastX=e.clientX});
 renderer.domElement.addEventListener('pointerup',()=>dragging=false);renderer.domElement.addEventListener('pointercancel',()=>dragging=false);
 renderer.domElement.addEventListener('click',()=>{if(characterAction!=='wave')wave()});
 document.querySelector('#loading').style.display='none';
 animate();
}
function resize(){if(!renderer)return;const w=stage.clientWidth,h=stage.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
function wave(){characterAction='wave';actionUntil=performance.now()+1700;document.querySelector('#mood')?.replaceChildren();}
function dance(){characterAction='dance';actionUntil=performance.now()+5000;}
function animate(){
 requestAnimationFrame(animate);const t=clock.getElapsedTime(),now=performance.now();
 avatar.rotation.y+=(rotationTarget-avatar.rotation.y)*.08;
 avatar.position.y=.06+Math.sin(t*2.1)*.055;
 head.rotation.y=Math.sin(t*.7)*.06;
 leftArm.rotation.z=0;rightArm.rotation.z=0;leftLeg.rotation.x=0;rightLeg.rotation.x=0;torso.rotation.z=0;
 if(characterAction==='wave'&&now<actionUntil){rightArm.rotation.z=-Math.PI*.78+Math.sin(t*13)*.18;leftArm.rotation.z=.08;}
 else if(characterAction==='dance'&&now<actionUntil){
  const beat=Math.sin(t*8);leftArm.rotation.z=-.8+beat*.55;rightArm.rotation.z=.8-beat*.55;
  leftLeg.rotation.x=beat*.32;rightLeg.rotation.x=-beat*.32;torso.rotation.z=beat*.12;
 }else if(characterAction!=='idle'){characterAction='idle';}
 if(!audio.paused&&characterAction==='idle'){
  leftArm.rotation.z=.08+Math.sin(t*5)*.12;rightArm.rotation.z=-.08-Math.sin(t*5)*.12;
  leftLeg.rotation.x=Math.sin(t*5)*.08;rightLeg.rotation.x=-Math.sin(t*5)*.08;
 }
 renderer.render(scene,camera);
}
try{init3D()}catch(err){document.querySelector('#loading').textContent='3D tidak dapat dimuat. Coba browser terbaru.';console.error(err)}
document.querySelector('#danceBtn').addEventListener('click',dance);
document.querySelector('#waveBtn').addEventListener('click',wave);
document.querySelector('#resetBtn').addEventListener('click',()=>{rotationTarget=0;camera.position.set(4.6,3.5,7.2);camera.lookAt(0,1.55,0)});
const fmt=s=>Number.isFinite(s)?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'0:00';
function render(){if(!tracks.length){list.innerHTML='<div class="empty">Belum ada lagu.<br>Tambahkan file audio dari perangkatmu.</div>';return}list.innerHTML='';tracks.forEach((t,i)=>{const row=document.createElement('button');row.className='track'+(i===current?' current':'');row.innerHTML=`<span class="track-no">${i===current&&!audio.paused?'♫':String(i+1).padStart(2,'0')}</span><span class="track-name"><b></b><small>File lokal</small></span><span class="track-duration">${fmt(t.duration)}</span>`;row.querySelector('b').textContent=t.name;row.onclick=()=>load(i,true);list.appendChild(row)})}
function addFiles(files){[...files].filter(f=>f.type.startsWith('audio/')).forEach(f=>tracks.push({name:f.name.replace(/\.[^.]+$/,''),url:URL.createObjectURL(f),duration:0}));render();if(current<0&&tracks.length)load(0,false)}
function load(i,autoplay){if(!tracks.length)return;current=(i+tracks.length)%tracks.length;audio.src=tracks[current].url;title.textContent=tracks[current].name;artist.textContent='File dari perangkatmu';render();if(autoplay)audio.play().catch(()=>{});updatePlay()}
function updatePlay(){playBtn.textContent=audio.paused?'▶':'Ⅱ';stage.classList.toggle('playing',!audio.paused);if(!audio.paused&&characterAction==='idle'){}}
function next(){if(!tracks.length)return;let n=current+1;if(shuffle&&tracks.length>1){do{n=Math.floor(Math.random()*tracks.length)}while(n===current)}if(n>=tracks.length)n=repeat?0:-1;if(n<0){audio.pause();audio.currentTime=0;return}load(n,true)}
picker.onchange=e=>{addFiles(e.target.files);picker.value=''};
playBtn.onclick=()=>{if(current<0){if(tracks.length)load(0,true);return}audio.paused?audio.play().catch(()=>{}):audio.pause()};
document.querySelector('#nextBtn').onclick=next;document.querySelector('#prevBtn').onclick=()=>{if(audio.currentTime>3){audio.currentTime=0;return}load(current-1,true)};
document.querySelector('#shuffleBtn').onclick=e=>{shuffle=!shuffle;e.currentTarget.classList.toggle('active',shuffle)};
document.querySelector('#repeatBtn').onclick=e=>{repeat=!repeat;e.currentTarget.classList.toggle('active',repeat);audio.loop=repeat};
audio.onplay=updatePlay;audio.onpause=updatePlay;audio.onended=()=>{if(!repeat)next()};
audio.onloadedmetadata=()=>{duration.textContent=fmt(audio.duration);if(current>=0){tracks[current].duration=audio.duration;render()}};
audio.ontimeupdate=()=>{if(Number.isFinite(audio.duration)){seek.value=audio.currentTime/audio.duration*1000;currentTime.textContent=fmt(audio.currentTime)}};
seek.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=seek.value/1000*audio.duration};
document.querySelector('#volume').oninput=e=>audio.volume=Number(e.target.value);
document.querySelector('#likeBtn').onclick=e=>{e.currentTarget.classList.toggle('liked');e.currentTarget.textContent=e.currentTarget.classList.contains('liked')?'♥':'♡'};
const drop=document.querySelector('#dropzone');drop.onclick=()=>picker.click();
['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('drag')}));
['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('drag')}));
drop.addEventListener('drop',e=>addFiles(e.dataTransfer.files));audio.volume=.8;render();
window.addEventListener('beforeunload',()=>tracks.forEach(t=>URL.revokeObjectURL(t.url)));
