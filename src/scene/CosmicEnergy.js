import * as THREE from 'three';

/** Procedural orbital energy field: visible 3D accents around the tree. */
export class CosmicEnergy {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'V3.2 Cosmic Energy Field';
    this.rings = [];
    const ringSpecs = [
      { radius: 3.35, y: 2.05, tube: 0.018, color: 0x53dfff, opacity: 0.48, tilt: 0.24 },
      { radius: 2.72, y: 4.15, tube: 0.014, color: 0x9d8cff, opacity: 0.42, tilt: -0.42 },
      { radius: 1.92, y: 6.25, tube: 0.012, color: 0x7df6e4, opacity: 0.50, tilt: 0.58 },
      { radius: 3.82, y: 1.05, tube: 0.009, color: 0xffd78a, opacity: 0.34, tilt: -0.12 },
    ];
    for (const spec of ringSpecs) {
      const geometry = new THREE.TorusGeometry(spec.radius, spec.tube, 6, 220);
      const material = new THREE.MeshBasicMaterial({
        color: spec.color, transparent: true, opacity: spec.opacity,
        blending: THREE.AdditiveBlending, depthWrite: false,
      });
      const ring = new THREE.Mesh(geometry, material);
      ring.position.y = spec.y;
      ring.rotation.x = Math.PI / 2 + spec.tilt;
      ring.rotation.z = spec.tilt * 0.7;
      ring.userData = { baseY: spec.y, speed: 0.08 + spec.radius * 0.018, phase: spec.tilt * 3 };
      this.group.add(ring);
      this.rings.push(ring);
    }

    const count = 1250;
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    const radii = new Float32Array(count);
    const heights = new Float32Array(count);
    let seed = 20261225;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (let i = 0; i < count; i++) {
      phases[i] = random() * Math.PI * 2;
      radii[i] = 4.2 + random() * 5.4;
      heights[i] = 0.2 + random() * 10.8;
      positions[i * 3] = Math.cos(phases[i]) * radii[i];
      positions[i * 3 + 1] = heights[i];
      positions[i * 3 + 2] = Math.sin(phases[i]) * radii[i];
    }
    this.phases = phases;
    this.radii = radii;
    this.heights = heights;
    this.pointsGeometry = new THREE.BufferGeometry();
    this.pointsGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const mix = random();
      const c = new THREE.Color().setHSL(0.48 + mix * 0.22, 0.86, 0.58 + random() * 0.22);
      colors.set([c.r, c.g, c.b], i * 3);
    }
    this.pointsGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.pointsMaterial = new THREE.PointsMaterial({
      size: 0.045, vertexColors: true, transparent: true, opacity: 0.72,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    this.points = new THREE.Points(this.pointsGeometry, this.pointsMaterial);
    this.group.add(this.points);
  }

  update(time, scatter = 0, intro = 1) {
    const energy = 1 - Math.min(0.45, scatter * 0.45);
    this.group.visible = intro > 0.12;
    this.group.scale.setScalar(0.82 + Math.min(1, intro) * 0.18);
    for (const ring of this.rings) {
      ring.rotation.z += ring.userData.speed * 0.016;
      ring.rotation.y = Math.sin(time * 0.22 + ring.userData.phase) * 0.16;
      ring.position.y = ring.userData.baseY + Math.sin(time * 0.65 + ring.userData.phase) * 0.12;
      ring.material.opacity = (0.28 + 0.18 * (0.5 + 0.5 * Math.sin(time * 1.7 + ring.userData.phase))) * energy * Math.min(1, intro * 2);
    }
    const attr = this.pointsGeometry.attributes.position;
    for (let i = 0; i < this.phases.length; i++) {
      const a = this.phases[i] + time * (0.035 + (i % 7) * 0.003);
      const r = this.radii[i] + Math.sin(time * 0.8 + this.phases[i]) * 0.12;
      attr.array[i * 3] = Math.cos(a) * r;
      attr.array[i * 3 + 1] = this.heights[i] + Math.sin(time * 0.45 + this.phases[i]) * 0.16;
      attr.array[i * 3 + 2] = Math.sin(a) * r;
    }
    attr.needsUpdate = true;
    this.pointsMaterial.opacity = 0.56 * energy * Math.min(1, intro * 2);
  }

  dispose() {
    this.pointsGeometry.dispose();
    this.pointsMaterial.dispose();
    for (const ring of this.rings) { ring.geometry.dispose(); ring.material.dispose(); }
  }
}
