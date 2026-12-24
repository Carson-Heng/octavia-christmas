import * as THREE from 'three';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
const REWARDS = [
  ['🎄 Christmas Blessing', 'May your Christmas be filled with love, happiness, and magical moments!', 'blessing'],
  ['⭐ Lucky Star', 'A little Christmas magic is coming your way. May your wishes shine brighter than the stars!', 'star'],
  ['💌 Secret Message', 'May the coming year bring beautiful surprises and unforgettable memories.', 'letter'],
  ['🎅 Santa’s Surprise', 'Ho Ho Ho! Keep spreading joy and kindness. The world needs your light!', 'santa'],
  ['❄️ Winter Magic', 'May every quiet winter moment bring you peace, wonder, and warmth.', 'winter'],
  ['🎁 Mystery Gift', 'A new adventure is waiting just around the corner. Believe in wonderful things!', 'mystery'],
  ['🌟 Golden Gift', 'You discovered a rare golden wish: may your brightest dream find its way to you.', 'gold'],
  ['❤️ Christmas Wish', 'Wishing you a season full of kindness, laughter, and people who feel like home.', 'heart'],
  ['🦌 Reindeer Blessing', 'May good fortune find you wherever your journey takes you.', 'deer'],
  ['✨ Magical Memory', 'The best gifts are the moments we keep in our hearts. Make more beautiful memories.', 'memory'],
];

function makeGift(color, ribbon, scale = 1) {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.28, metalness: 0.28, emissive: new THREE.Color(color).multiplyScalar(0.10), emissiveIntensity: 0.45 });
  const lidMat = bodyMat.clone();
  const ribbonMat = new THREE.MeshStandardMaterial({ color: ribbon, roughness: 0.22, metalness: 0.58, emissive: new THREE.Color(ribbon).multiplyScalar(0.12), emissiveIntensity: 0.4 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xffd77a, metalness: 0.78, roughness: 0.2, emissive: 0x8c5b12, emissiveIntensity: 0.28 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.82 * scale, 0.64 * scale, 0.78 * scale, 2, 2, 2), bodyMat);
  body.position.y = 0.32 * scale; group.add(body);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(0.9 * scale, 0.16 * scale, 0.86 * scale, 2, 1, 2), lidMat);
  lid.position.y = 0.69 * scale; group.add(lid); group.userData.lid = lid;
  const bandA = new THREE.Mesh(new THREE.BoxGeometry(0.13 * scale, 0.66 * scale, 0.795 * scale), ribbonMat);
  bandA.position.y = 0.32 * scale; group.add(bandA);
  const bandB = new THREE.Mesh(new THREE.BoxGeometry(0.835 * scale, 0.66 * scale, 0.13 * scale), ribbonMat);
  bandB.position.y = 0.32 * scale; group.add(bandB);
  const loopGeo = new THREE.TorusGeometry(0.19 * scale, 0.052 * scale, 12, 28);
  const leftLoop = new THREE.Mesh(loopGeo, ribbonMat); leftLoop.position.set(-0.13 * scale, 0.83 * scale, 0); leftLoop.rotation.set(0.18, 0, -0.48); leftLoop.scale.set(1, 0.78, 0.72); group.add(leftLoop);
  const rightLoop = new THREE.Mesh(loopGeo, ribbonMat); rightLoop.position.set(0.13 * scale, 0.83 * scale, 0); rightLoop.rotation.set(-0.18, 0, 0.48); rightLoop.scale.set(1, 0.78, 0.72); group.add(rightLoop);
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09 * scale, 16, 12), goldMat); knot.position.y = 0.84 * scale; group.add(knot);
  for (const side of [-1, 1]) { const tail = new THREE.Mesh(new THREE.BoxGeometry(0.10 * scale, 0.25 * scale, 0.045 * scale), ribbonMat); tail.position.set(side * 0.10 * scale, 0.70 * scale, 0.02 * scale); tail.rotation.z = side * -0.28; group.add(tail); }
  const lidEdge = new THREE.Mesh(new THREE.BoxGeometry(0.92 * scale, 0.035 * scale, 0.88 * scale), goldMat); lidEdge.position.y = 0.615 * scale; group.add(lidEdge);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.82 * scale, 0.018 * scale, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffd77a, transparent: true, opacity: 0.58, blending: THREE.AdditiveBlending, depthWrite: false }));
  halo.rotation.x = Math.PI / 2; halo.position.y = 0.12 * scale; group.add(halo); group.userData.halo = halo;
  const burstPositions = [];
  for (let i = 0; i < 18; i++) { const a = Math.random() * Math.PI * 2, y = (Math.random() - 0.5) * 1.6, r = 0.6 + Math.random() * 0.8; burstPositions.push(Math.cos(a) * r, y, Math.sin(a) * r); }
  const burstGeo = new THREE.BufferGeometry(); burstGeo.setAttribute('position', new THREE.Float32BufferAttribute(burstPositions, 3));
  const burst = new THREE.Points(burstGeo, new THREE.PointsMaterial({ color: 0xfff0bd, size: 0.045, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  group.add(burst); group.userData.burst = burst; group.userData.isGalaxyGift = true; group.userData.opened = false;
  return group;
}

function makeOrbitTrack(rx, ry, z, tilt, color = 0xffc86e, radius = 0.018, opacity = 0.78) {
  const points = [];
  const segments = 180;
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
    points.push(new THREE.Vector3(x, y * Math.cos(tilt) - z * Math.sin(tilt), y * Math.sin(tilt) + z * Math.cos(tilt)));
  }
  const curve = new THREE.CatmullRomCurve3(points, true, 'centripetal');
  const geometry = new THREE.TubeGeometry(curve, segments, radius, 6, true);
  const material = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false });
  return new THREE.Mesh(geometry, material);
}

export class GiftGalaxyScene {
  constructor(scene, onState = () => {}) {
    this.scene = scene; this.onState = onState; this.group = new THREE.Group(); scene.add(this.group);
    this.state = 'TREE'; this.group.visible = false; this.elapsed = 0; this.transition = 0; this.selected = -1; this.opened = new Set();
    this.yaw = 0; this.pitch = 0.04; this.distance = 18; this.targetYaw = 0; this.targetPitch = 0.04; this.targetDistance = 18;
    this.gifts = []; this.cameraHome = null; this.busy = false;
    try { this.opened = new Set(JSON.parse(sessionStorage.getItem('octavia-gifts-opened') || '[]')); } catch (_) {}
    // Dedicated lighting is essential because the tree scene is hidden while the galaxy is active.
    this.group.add(new THREE.AmbientLight(0xffffff, 2.2));
    const galaxyKey = new THREE.PointLight(0xffe2ad, 140, 48, 1.4); galaxyKey.position.set(2, 8, 10); this.group.add(galaxyKey);
    const galaxyFill = new THREE.PointLight(0x8bdfff, 100, 46, 1.5); galaxyFill.position.set(-10, -2, -6); this.group.add(galaxyFill);
    const starPos = []; const starColors = [];
    for (let i=0;i<520;i++) { const r=12+Math.random()*24, a=Math.random()*Math.PI*2, y=(Math.random()-0.5)*22; starPos.push(Math.cos(a)*r,y,Math.sin(a)*r); const c=new THREE.Color().setHSL(0.55+Math.random()*0.16,0.45,0.55+Math.random()*0.4); starColors.push(c.r,c.g,c.b); }
    const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3)); starGeo.setAttribute('color',new THREE.Float32BufferAttribute(starColors,3));
    this.stars = new THREE.Points(starGeo,new THREE.PointsMaterial({size:0.055,vertexColors:true,transparent:true,opacity:0.66,depthWrite:false})); this.group.add(this.stars);
    const nebula = new THREE.Mesh(new THREE.SphereGeometry(34,32,24),new THREE.MeshBasicMaterial({color:0x111a48,side:THREE.BackSide,transparent:true,opacity:0.22})); this.group.add(nebula);
    this.finaleCount=1100; this.finaleStart=new Float32Array(this.finaleCount*3); this.finaleTarget=new Float32Array(this.finaleCount*3); const finalePos=new Float32Array(this.finaleCount*3);
    for(let i=0;i<this.finaleCount;i++){const y=Math.random()*9.5;const a=Math.random()*Math.PI*2;const r=(1-y/10)*2.7+0.12;const k=i*3;this.finaleStart[k]=(Math.random()-.5)*24;this.finaleStart[k+1]=(Math.random()-.5)*18;this.finaleStart[k+2]=(Math.random()-.5)*24;this.finaleTarget[k]=Math.cos(a)*r;this.finaleTarget[k+1]=y-4.5;this.finaleTarget[k+2]=Math.sin(a)*r;finalePos[k]=this.finaleStart[k];finalePos[k+1]=this.finaleStart[k+1];finalePos[k+2]=this.finaleStart[k+2];}
    const finaleGeo=new THREE.BufferGeometry();finaleGeo.setAttribute('position',new THREE.BufferAttribute(finalePos,3));this.finaleMaterial=new THREE.PointsMaterial({color:0xffd987,size:0.085,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});this.finaleTree=new THREE.Points(finaleGeo,this.finaleMaterial);this.finaleTree.visible=false;this.group.add(this.finaleTree);this.finaleProgress=0;this.grandFinale=false;
    const colors = [[0x9d1736,0xffd982],[0x1455a5,0xffe5ad],[0x6f2b9b,0xffd982],[0x087b61,0xffe5ad],[0xb45b16,0xffffff],[0x9e294c,0x9feaff],[0x51409b,0xffe56e],[0x087d91,0xffd9e8]];
    // Three separated orbital lanes. Every gift occupies its own node on a visible golden path.
    const orbits = [
      { rx: 7.25, ry: 2.55, z: -0.65, tilt: 0.10, count: 7, offset: 0.10 },
      { rx: 5.75, ry: 4.10, z: 0.35, tilt: -0.16, count: 7, offset: 0.52 },
      { rx: 3.95, ry: 5.35, z: 1.05, tilt: 0.12, count: 6, offset: 0.18 },
    ];
    const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xffd88a, toneMapped: false });
    let giftIndex = 0;
    for (let ringIndex = 0; ringIndex < orbits.length; ringIndex++) {
      const ring = orbits[ringIndex];
      const track = makeOrbitTrack(ring.rx, ring.ry, ring.z, ring.tilt, ringIndex === 1 ? 0xffe2a0 : 0xffb94f);
      this.group.add(track);
      const glowTrack = makeOrbitTrack(ring.rx, ring.ry, ring.z, ring.tilt, 0xffd98b, 0.075, 0.15);
      this.group.add(glowTrack);
      for (let j = 0; j < ring.count; j++, giftIndex++) {
        const a = (j / ring.count) * Math.PI * 2 + ring.offset;
        const x = Math.cos(a) * ring.rx;
        const rawY = Math.sin(a) * ring.ry;
        const y = rawY * Math.cos(ring.tilt) - ring.z * Math.sin(ring.tilt);
        const z = rawY * Math.sin(ring.tilt) + ring.z * Math.cos(ring.tilt);
        const palette = colors[giftIndex % colors.length];
        const gift = makeGift(palette[0], palette[1], 1.16 + (giftIndex % 3) * 0.035);
        gift.position.set(x, y, z);
        gift.userData.orbit = { x, y, z, phase: Math.random() * Math.PI * 2, ring: ringIndex };
        gift.userData.index = giftIndex;
        gift.scale.setScalar(1.12);
        this.group.add(gift);
        gift.userData.opened = this.opened.has(giftIndex);
        this.gifts.push(gift);
        const node = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), nodeMaterial);
        node.position.set(x, y + 0.94, z);
        this.group.add(node);
      }
    }
    this._buildUI();
  }
  _buildUI(){
    this.ui=document.createElement('section'); this.ui.className='gift-galaxy-ui'; this.ui.setAttribute?.('aria-label','Christmas Gift Galaxy'); this.ui.innerHTML=`<div class="gift-galaxy-top"><span class="gift-galaxy-kicker">OCTAVIA PRESENTS</span><strong>CHRISTMAS GIFT GALAXY</strong><small>Choose a star, discover a surprise</small></div><div class="gift-galaxy-actions"><button data-galaxy="prev">← Previous</button><button data-galaxy="open" class="primary">Open Gift ✨</button><button data-galaxy="next">Next →</button><button data-galaxy="collection">My Memories <span class="gift-count">0/20</span></button><button data-galaxy="back">Back to Tree</button></div><div class="gift-galaxy-reward" aria-live="polite"><div class="reward-card"><span class="reward-eyebrow">A LITTLE MAGIC FOR YOU</span><h2></h2><p></p><button data-galaxy="continue">Explore More Gifts</button></div></div><div class="gift-galaxy-hint">Drag to explore · Tap a gift to select · Double-tap to open</div>`;
    document.body?.append?.(this.ui);
    this.ui.addEventListener?.('click',(e)=>{const b=e.target.closest('[data-galaxy]');if(!b)return;const a=b.dataset.galaxy;if(a==='back')this.returnToTree();else if(a==='open')this.openSelected();else if(a==='next')this.selectNext(1);else if(a==='prev')this.selectNext(-1);else if(a==='continue'){if(this.grandFinale)this.returnToTree();else this.continueExploring();}else if(a==='collection')this.showCollection();});
  }
  enter(index=0){ if(this.state!=='TREE'||this.busy)return; if(!this._camera){this.onState('GALAXY_CAMERA_NOT_READY');return;} this.busy=true;this.state='TRANSITION_IN';this.elapsed=0;this.transition=0;this.selected=Number.isInteger(index)&&index>=0?index%this.gifts.length:0;this.cameraHome={position:this._camera.position.clone(),quaternion:this._camera.quaternion.clone()};this.group.visible=true;document.body.classList.add('gift-galaxy-active');this.ui.classList.add('visible');this.ui.classList.remove('show-reward');this.onState('GALAXY_TRANSITION'); }
  bindCamera(camera){this._camera=camera;}
  enterFromTreeGift(index=0){this.enter(Number.isInteger(index)&&index>=0?index%this.gifts.length:0);}
  handleTap(ndc,camera,raycaster){ if(this.state==='TREE'){raycaster.setFromCamera(ndc,camera);const hits=raycaster.intersectObjects(this.gifts,true);if(hits.length){let root=hits[0].object;while(root.parent&&!root.userData.isGalaxyGift)root=root.parent;this.enter(root.userData.index);return true;}return false;} if(this.state==='GALAXY'||this.state==='SELECTED'){raycaster.setFromCamera(ndc,camera);const hits=raycaster.intersectObjects(this.gifts,true);if(hits.length){let root=hits[0].object;while(root.parent&&!root.userData.isGalaxyGift)root=root.parent;this.select(root.userData.index);return true;}return false;}return this.state!=='TREE'; }
  orbit(dx,dy){if(this.state!=='GALAXY'&&this.state!=='SELECTED')return;this.targetYaw+=dx*0.006;this.targetPitch=clamp(this.targetPitch+dy*0.004,-0.9,0.9);}
  zoom(delta){if(this.state==='GALAXY'||this.state==='SELECTED')this.targetDistance=clamp(this.targetDistance+delta*0.012,12,26);}
  select(index){if(this.state!=='GALAXY'&&this.state!=='SELECTED')return;this.selected=(index+this.gifts.length)%this.gifts.length;this.state='SELECTED';this.gifts.forEach((g,i)=>{g.userData.halo.material.opacity=i===this.selected?1.0:0.2;});this.ui.classList.remove('show-reward');}
  selectNext(dir){if(this.selected<0)this.selected=0;this.select((this.selected+dir+this.gifts.length)%this.gifts.length);}
  openSelected(){if(!['GALAXY','SELECTED'].includes(this.state)||this.busy||this.selected<0)return;const gift=this.gifts[this.selected];if(gift.userData.opened||this.opened.has(this.selected)){this.showReward();return;}this.busy=true;this.state='OPENING';this.elapsed=0;gift.userData.opened=true;gift.userData.lid.rotation.z=-1.18;gift.userData.halo.material.opacity=1;gift.userData.burst.material.opacity=0.95;gift.userData.burst.scale.setScalar(0.1);this.onState('GIFT_OPENING');}
  showReward(){const reward=REWARDS[this.selected%REWARDS.length];this.opened.add(this.selected);try{sessionStorage.setItem('octavia-gifts-opened',JSON.stringify([...this.opened]));}catch(_){}this.state='REWARD';this.busy=false;this.ui.classList.add('show-reward');this.ui.querySelector('.reward-card h2').textContent=reward[0];this.ui.querySelector('.reward-card p').textContent=reward[1];this.ui.querySelector('.gift-count').textContent=`${this.opened.size}/20`;this.onState('REWARD_REVEAL');if(this.opened.size>=20)this.triggerGrandFinale();}
  triggerGrandFinale(){this.grandFinale=true;this.finaleProgress=0;this.finaleTree.visible=true;this.ui.querySelector('.reward-eyebrow').textContent='OCTAVIA · GRAND FINALE';this.ui.querySelector('.reward-card h2').textContent='Merry Christmas & Happy New Year!';this.ui.querySelector('.reward-card p').textContent='All 20 gifts discovered. May your world be filled with light, love, and magical moments. A special wish from Octavia.';this.ui.querySelector('[data-galaxy=continue]').textContent='Return to Christmas Tree';}
  continueExploring(){if(this.state==='REWARD'){this.state='GALAXY';this.ui.classList.remove('show-reward');this.busy=false;}}
  showCollection(){const names=[...this.opened].map(i=>REWARDS[i%REWARDS.length][0]);const card=this.ui.querySelector('.reward-card');card.querySelector('h2').textContent=`Christmas Memories · ${this.opened.size}/20`;card.querySelector('p').textContent=names.length?names.join('  ·  '):'Your Christmas memories will appear here as you open gifts.';this.state='REWARD';this.ui.classList.add('show-reward');}
  returnToTree(){if(this.state==='TREE'||this.busy&&this.state==='OPENING')return;this.state='TRANSITION_OUT';this.elapsed=0;this.busy=true;this.ui.classList.remove('visible','show-reward');this.onState('TREE_INTERACTIVE');}
  update(dt,camera){this.bindCamera(camera);if(this.state==='TREE'){this.elapsed += dt; return;}this.elapsed+=dt;if(this.grandFinale&&this.finaleTree.visible){this.finaleProgress=Math.min(1,this.finaleProgress+dt/3.2);const p=smooth(this.finaleProgress);const attr=this.finaleTree.geometry.attributes.position;for(let i=0;i<this.finaleCount;i++){const k=i*3;attr.array[k]=THREE.MathUtils.lerp(this.finaleStart[k],this.finaleTarget[k],p);attr.array[k+1]=THREE.MathUtils.lerp(this.finaleStart[k+1],this.finaleTarget[k+1],p);attr.array[k+2]=THREE.MathUtils.lerp(this.finaleStart[k+2],this.finaleTarget[k+2],p);}attr.needsUpdate=true;this.finaleMaterial.opacity=0.95*p;this.finaleTree.rotation.y+=dt*0.08;}this.gifts.forEach((g,i)=>{const o=g.userData.orbit;g.position.set(o.x,o.y,o.z);g.scale.setScalar(1.12);g.rotation.y=0;g.rotation.z=0;if(this.state==='OPENING'&&this.selected===i){g.userData.halo.material.opacity=0.8+0.2*Math.sin(this.elapsed*12);g.userData.burst.scale.setScalar(0.2+this.elapsed*1.35);g.userData.burst.rotation.y+=dt*1.8;g.userData.burst.material.opacity=Math.max(0,1-this.elapsed*0.32);if(this.elapsed>1.85){this.showReward();}}});
    if(this.state==='TRANSITION_IN'&&this.elapsed>1.35){this.state='GALAXY';this.busy=false;this.gifts.forEach((g,i)=>{g.userData.halo.material.opacity=i===this.selected?0.72:0.16;});}
    if(this.state==='TRANSITION_OUT'&&this.elapsed>1.55){this.state='TREE';this.busy=false;this.group.visible=false;document.body.classList.remove('gift-galaxy-active');this.onState('TREE_INTERACTIVE');}
    const active=['TRANSITION_IN','GALAXY','SELECTED','OPENING','REWARD'].includes(this.state);if(active){this.yaw+=(this.targetYaw-this.yaw)*(1-Math.exp(-dt*3));this.pitch+=(this.targetPitch-this.pitch)*(1-Math.exp(-dt*3));this.distance+=(this.targetDistance-this.distance)*(1-Math.exp(-dt*3));const target=new THREE.Vector3(Math.sin(this.yaw)*this.distance,this.pitch*7,Math.cos(this.yaw)*this.distance);if(this.state==='TRANSITION_IN'){const k=smooth(this.elapsed/2);camera.position.lerpVectors(this.cameraHome?.position||camera.position,target,k);camera.lookAt(0,0,0);}else{camera.position.lerp(target,1-Math.exp(-dt*2.8));camera.lookAt(0,0,0);}}
    if(this.state==='TRANSITION_OUT'&&this.cameraHome){camera.position.lerp(this.cameraHome.position,1-Math.exp(-dt*2.4));camera.quaternion.slerp(this.cameraHome.quaternion,1-Math.exp(-dt*2.4));}
  }
  dispose(){document.body.classList.remove('gift-galaxy-active');this.ui?.remove();this.group.traverse(o=>{o.geometry?.dispose?.();if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose?.();});this.scene.remove(this.group);}
}
