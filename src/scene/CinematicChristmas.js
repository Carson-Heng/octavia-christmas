import * as THREE from 'three';

const ease = (t) => { t = THREE.MathUtils.clamp(t, 0, 1); return t * t * (3 - 2 * t); };

function gift(color, ribbon, size = 0.72) {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(size, size * 0.72, size), new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.18 }));
  box.position.y = size * 0.36; g.add(box);
  const bandMat = new THREE.MeshStandardMaterial({ color: ribbon, metalness: 0.55, roughness: 0.24, emissive: ribbon, emissiveIntensity: 0.12 });
  const band1 = new THREE.Mesh(new THREE.BoxGeometry(size * 0.16, size * 0.74, size * 1.012), bandMat); band1.position.y = size * 0.37; g.add(band1);
  const band2 = new THREE.Mesh(new THREE.BoxGeometry(size * 1.012, size * 0.74, size * 0.16), bandMat); band2.position.y = size * 0.37; g.add(band2);
  const lid = new THREE.Mesh(new THREE.BoxGeometry(size * 1.07, size * 0.15, size * 1.07), new THREE.MeshStandardMaterial({color, roughness:0.28, metalness:0.2}));
  lid.position.y = size * 0.76; g.add(lid); g.userData.lid = lid; g.userData.lidBaseY = lid.position.y;
  const bow1 = new THREE.Mesh(new THREE.TorusGeometry(size * 0.16, size * 0.045, 8, 18, Math.PI * 1.7), bandMat); bow1.position.set(-size * 0.11, size * 0.78, 0); bow1.rotation.z = 0.5; g.add(bow1);
  const bow2 = bow1.clone(); bow2.position.x = size * 0.11; bow2.rotation.z = Math.PI - 0.5; g.add(bow2);
  const burstPositions = [];
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2;
    const r = size * (0.34 + (i % 5) * 0.075);
    burstPositions.push(Math.cos(a) * r, size * (0.8 + (i % 4) * 0.16), Math.sin(a) * r);
  }
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.Float32BufferAttribute(burstPositions, 3));
  const burst = new THREE.Points(burstGeo, new THREE.PointsMaterial({ color: 0xffe3a1, size: 0.095, transparent: true, opacity: 0.98, blending: THREE.AdditiveBlending, depthWrite: false }));
  burst.visible = false;
  g.add(burst);
  g.userData.burst = burst;
  g.userData.opened = false;
  g.userData.isGift = true;
  return g;
}

function makeReindeer(material) {
  const g = new THREE.Group();
  const sphere = (x,y,z,sx,sy,sz,mat=material) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), mat); m.position.set(x,y,z); m.scale.set(sx,sy,sz); g.add(m); return m; };
  sphere(0,0,0,0.64,0.36,0.28); sphere(0.48,0.35,0.02,0.22,0.42,0.22).rotation.z=-0.38;
  sphere(0.62,0.66,0.02,0.28,0.24,0.23); sphere(0.85,0.59,0.03,0.15,0.13,0.15);
  const legMat = material;
  for (const x of [-0.38,0.36]) for (const z of [-0.16,0.16]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.06,0.55,8),legMat); leg.position.set(x,-0.38,z); leg.rotation.z=(x<0?-0.12:0.12); g.add(leg); }
  const antlerMat = new THREE.MeshStandardMaterial({color:0xd8b47b,roughness:0.65});
  for (const side of [-1,1]) { const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.045,0.48,7),antlerMat); stem.position.set(0.55,0.98,side*0.13); stem.rotation.z=-0.2; g.add(stem); const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.018,0.028,0.25,7),antlerMat); fork.position.set(0.46,1.12,side*0.14); fork.rotation.z=0.55; g.add(fork); }
  return g;
}

export class CinematicChristmas {
  constructor() {
    this.group = new THREE.Group();
    this.group.add(new THREE.HemisphereLight(0xc8e7ff, 0x25334a, 1.45));
    const keyLight = new THREE.DirectionalLight(0xffe4bd, 2.1); keyLight.position.set(-5, 12, 8); this.group.add(keyLight);
    const fillLight = new THREE.PointLight(0x62caff, 34, 28, 2); fillLight.position.set(0, 5, 1); this.group.add(fillLight);
    this.gifts = [];
    this.sparkles = [];
    const snow = new THREE.Mesh(new THREE.CircleGeometry(9.2, 64), new THREE.MeshStandardMaterial({color:0xc9e3f4, roughness:0.92, metalness:0.02}));
    snow.rotation.x=-Math.PI/2; snow.position.y=0.12; this.group.add(snow);
    const groundGlow = new THREE.Mesh(new THREE.RingGeometry(2.1, 5.8, 96), new THREE.MeshBasicMaterial({color:0x8bdfff,transparent:true,opacity:0.12,side:THREE.DoubleSide}));
    groundGlow.rotation.x=-Math.PI/2; groundGlow.position.y=0.14; this.group.add(groundGlow); this.groundGlow=groundGlow;
    const forest = new THREE.Group();
    const forestMat = new THREE.MeshStandardMaterial({color:0x102b3b,roughness:1});
    const trunkMat = new THREE.MeshStandardMaterial({color:0x3b2c2b,roughness:1});
    for(let i=0;i<16;i++){const a=i/16*Math.PI*2+0.08;const r=9.2+(i%3)*1.25;const h=3.1+(i%4)*0.72;const tree=new THREE.Group();const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.2,h*0.22,7),trunkMat);trunk.position.y=h*0.11;tree.add(trunk);for(let tier=0;tier<3;tier++){const cone=new THREE.Mesh(new THREE.ConeGeometry(h*(0.27-tier*0.045),h*0.48,9),forestMat);cone.position.y=h*(0.32+tier*0.22);tree.add(cone);}tree.position.set(Math.cos(a)*r,0.13,Math.sin(a)*r);tree.rotation.y=-a;forest.add(tree);}
    this.group.add(forest);
    const snowPositions=[];for(let i=0;i<520;i++)snowPositions.push((Math.random()-0.5)*26,Math.random()*15+0.5,(Math.random()-0.5)*26);
    this.snowGeometry=new THREE.BufferGeometry();this.snowGeometry.setAttribute('position',new THREE.Float32BufferAttribute(snowPositions,3));
    this.snowPoints=new THREE.Points(this.snowGeometry,new THREE.PointsMaterial({color:0xe6f5ff,size:0.075,transparent:true,opacity:0.78,depthWrite:false}));this.group.add(this.snowPoints);
    const palette = [[0xc92f48,0xf2c66d],[0x174e80,0x8be5ff],[0x8c3c86,0xffd8a0],[0x1c765e,0xffdf9c],[0xc17b36,0xfff0cf],[0x813d49,0xd8eaff],[0x543b9b,0xffd76d],[0x226e9a,0xffc7dc]];
    // Gifts follow one continuous ascending helix around the tree: no ground scatter
    // and no independent orbiting props. The radius tightens toward the crown.
    for (let i=0;i<20;i++) {
      const p=palette[i%palette.length];
      const g=gift(p[0],p[1], i%4===0?0.70:0.58);
      const u=i/19;
      const a=-Math.PI*0.5 + u*Math.PI*8.0;
      const h=0.72 + u*8.55;
      const r=3.05 - u*2.12;
      g.position.set(Math.cos(a)*r,h,Math.sin(a)*r);
      g.rotation.y=-a;
      g.scale.setScalar(0.001);
      this.group.add(g);
      this.gifts.push({mesh:g,delay:10.8+i*0.19,land:12.2+i*0.19,helix:{a,r,h,phase:i*0.7}});
    }
    this.sleigh = new THREE.Group();
    const red = new THREE.MeshStandardMaterial({color:0x9d172b,roughness:0.3,metalness:0.25});
    const gold = new THREE.MeshStandardMaterial({color:0xe8bd65,metalness:0.72,roughness:0.22});
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.9,0.62,0.9),red); body.position.y=0.15; this.sleigh.add(body);
    const front = new THREE.Mesh(new THREE.SphereGeometry(0.52,16,12,0,Math.PI*2,0,Math.PI/2),red); front.position.set(0.82,0.25,0); front.rotation.z=-0.3; this.sleigh.add(front);
    for (const z of [-0.38,0.38]) { const runner = new THREE.Mesh(new THREE.TorusGeometry(0.58,0.055,8,28,Math.PI),gold); runner.rotation.z=Math.PI; runner.rotation.x=Math.PI/2; runner.position.set(-0.1,-0.28,z); this.sleigh.add(runner); const rail=new THREE.Mesh(new THREE.CylinderGeometry(0.045,0.045,1.65,8),gold); rail.rotation.z=Math.PI/2; rail.position.set(-0.12,-0.22,z); this.sleigh.add(rail); }
    const santa = new THREE.Group();
    const coat = new THREE.Mesh(new THREE.SphereGeometry(0.48,16,12),new THREE.MeshStandardMaterial({color:0xb91e2d,roughness:0.72})); coat.scale.set(1,1.2,0.85); coat.position.y=0.62; santa.add(coat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.29,16,12),new THREE.MeshStandardMaterial({color:0xf0c6a4,roughness:0.85})); head.position.set(0.1,1.18,0); santa.add(head);
    const beard = new THREE.Mesh(new THREE.SphereGeometry(0.23,12,10),new THREE.MeshStandardMaterial({color:0xf4eee2,roughness:1})); beard.scale.set(1,0.85,0.9); beard.position.set(0.15,0.99,0); santa.add(beard);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.25,0.58,12),new THREE.MeshStandardMaterial({color:0xc32635,roughness:0.7})); hat.position.set(0.08,1.55,0); hat.rotation.z=-0.28; santa.add(hat);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.09,10,8),new THREE.MeshStandardMaterial({color:0xffffff})); pom.position.set(-0.05,1.83,0); santa.add(pom);
    santa.position.set(-0.3,0.12,0); this.sleigh.add(santa);
    const deerMat=new THREE.MeshStandardMaterial({color:0x93613e,roughness:0.8});
    this.deer=[];
    for(let i=0;i<3;i++){const d=makeReindeer(deerMat); d.position.set(2.2+i*1.05,0.22,(i-1)*0.62); d.scale.setScalar(0.72); this.sleigh.add(d); this.deer.push(d);}
    const harness=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,2.5,6),gold); harness.rotation.z=Math.PI/2; harness.position.set(3.45,0.25,0); this.sleigh.add(harness);
    this.sleigh.scale.setScalar(0.92); this.group.add(this.sleigh);
    const starGeo=new THREE.BufferGeometry(); const pts=[]; for(let i=0;i<220;i++){const a=Math.random()*Math.PI*2,r=2+Math.random()*5;pts.push(Math.cos(a)*r,Math.random()*10+0.3,Math.sin(a)*r);} starGeo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    const stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xb9eaff,size:0.055,transparent:true,opacity:0.65,depthWrite:false})); this.group.add(stars); this.stars=stars;
    this.sleigh.visible=false;
    // A warm, continuous magical trail follows Santa's spiral ascent.
    this.magicTrailCount = 260;
    this.magicTrailGeometry = new THREE.BufferGeometry();
    this.magicTrailPositions = new Float32Array(this.magicTrailCount * 3);
    this.magicTrailGeometry.setAttribute('position', new THREE.BufferAttribute(this.magicTrailPositions, 3));
    this.magicTrailMaterial = new THREE.PointsMaterial({ color: 0xffd98a, size: 0.105, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
    this.magicTrail = new THREE.Points(this.magicTrailGeometry, this.magicTrailMaterial);
    this.group.add(this.magicTrail);
    this.magicTrail.visible = false;
    this.santaSpot = new THREE.PointLight(0xffc66e, 0, 9, 2);
    this.group.add(this.santaSpot);
  }
  openGift(root) {
    if (root.userData.opened) { root.userData.opened = false; root.scale.setScalar(1); if (root.userData.lid) { root.userData.lid.position.y = root.userData.lidBaseY; root.userData.lid.rotation.z = 0; } if (root.userData.burst) root.userData.burst.visible = false; root.traverse((o) => { if (o.isMesh && o.material?.emissive) o.material.emissiveIntensity = 0.12; }); return; }
    root.userData.opened = true;
    root.scale.setScalar(1.28);
    if (root.userData.burst) { root.userData.burst.visible = true; root.userData.burst.scale.setScalar(1.35); }
    if (root.userData.lid) { root.userData.lid.position.y += 0.22; root.userData.lid.rotation.z = -1.12; }
    root.traverse((o) => { if (o.isMesh && o.material?.emissive) { o.material.emissive.set(0xffc85c); o.material.emissiveIntensity = 0.75; } });
    root.rotation.x = -0.18;
  }
  update(time, introProgress) {
    const t = time;
    this.groundGlow.material.opacity = 0.075 + 0.075 * Math.sin(t * 1.35);
    // Each gift settles onto its fixed point on the ascending spiral.
    // Only a tiny breathing motion remains after landing, keeping the helix readable.
    for (const item of this.gifts) {
      const p = ease((t - item.delay) / 1.15);
      item.mesh.scale.setScalar(0.001 + p * 0.92);
      const h = item.helix;
      item.mesh.position.set(Math.cos(h.a)*h.r, h.h + Math.sin(t*0.75+h.phase)*0.035, Math.sin(h.a)*h.r);
      item.mesh.rotation.y = -h.a + Math.sin(t*0.4+h.phase)*0.025;
    }

    // Santa makes a clear, close spiral climb around the forming tree.
    const flightP = ease((t - 1.05) / 15.8);
    const flightOut = 1 - ease((t - 17.0) / 1.25);
    const visibility = flightP * flightOut;
    this.sleigh.visible = visibility > 0.005;
    this.magicTrail.visible = visibility > 0.005;
    const climb = THREE.MathUtils.clamp((t - 1.05) / 15.8, 0, 1);
    const angle = -Math.PI * 0.55 + climb * Math.PI * 5.1;
    const height = 0.95 + ease(climb) * 9.05;
    const radius = 4.65 - ease(climb) * 3.45;
    const orbitX = Math.cos(angle) * radius;
    const orbitZ = Math.sin(angle) * radius;
    this.sleigh.position.set(orbitX, height + Math.sin(t * 3.2) * 0.10, orbitZ);
    this.sleigh.rotation.y = -angle + Math.PI * 0.5;
    this.sleigh.rotation.z = 0.035 + Math.sin(t * 2.6) * 0.035;
    this.sleigh.rotation.x = Math.sin(t * 1.8) * 0.025;
    this.sleigh.scale.setScalar(1.12 + 0.08 * Math.sin(t * 2.2));
    this.santaSpot.position.copy(this.sleigh.position);
    this.santaSpot.intensity = 24 * visibility;

    // Animated legs make the reindeer read as flying/running rather than static props.
    this.deer.forEach((deer, i) => {
      deer.position.y = 0.22 + Math.sin(t * 9.5 + i * 0.7) * 0.045;
      deer.rotation.z = Math.sin(t * 7.5 + i * 0.6) * 0.055;
      deer.children.forEach((part) => {
        if (part.geometry?.type === 'CylinderGeometry' && part.position.y < -0.1) {
          part.rotation.z = Math.sin(t * 10.5 + part.position.x * 4 + part.position.z * 3 + i) * 0.48;
        }
      });
    });

    // Golden particles are laid along the same helix, so the trail visually explains tree growth.
    for (let i = 0; i < this.magicTrailCount; i++) {
      const age = i / (this.magicTrailCount - 1);
      const sample = Math.max(0, climb - age * 0.34);
      const a = -Math.PI * 0.55 + sample * Math.PI * 5.1;
      const h = 0.95 + ease(sample) * 9.05;
      const r = 4.65 - ease(sample) * 3.45;
      const fade = 0.5 + 0.5 * Math.sin(i * 12.989 + t * 4.2);
      const idx = i * 3;
      this.magicTrailPositions[idx] = Math.cos(a) * r + Math.sin(t * 2 + i) * 0.10;
      this.magicTrailPositions[idx + 1] = h + (fade - 0.5) * 0.7;
      this.magicTrailPositions[idx + 2] = Math.sin(a) * r + Math.cos(t * 1.7 + i) * 0.10;
    }
    this.magicTrailGeometry.attributes.position.needsUpdate = true;
    this.magicTrailMaterial.opacity = 0.88 * visibility;
    this.magicTrail.rotation.y = t * 0.025;

    this.stars.rotation.y = t * 0.012;
    const positions = this.snowGeometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      let y = positions.getY(i) - 0.022;
      if (y < 0.2) y = 15;
      positions.setY(i, y);
      positions.setX(i, positions.getX(i) + Math.sin(t * 0.5 + i) * 0.0015);
    }
    positions.needsUpdate = true;
    this.snowPoints.rotation.y = Math.sin(t * 0.08) * 0.06;
  }

  dispose(){this.group.traverse(o=>{o.geometry?.dispose?.(); if(Array.isArray(o.material))o.material.forEach(m=>m.dispose());else o.material?.dispose?.();});}
}
