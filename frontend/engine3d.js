/**
 * engine3d.js - Pure zero-dependency WebGL 3D Rocket Launch Visualizer.
 * Works 100% offline (even via file://) with hardware-accelerated Phong lighting,
 * procedural 3D rocket + translucent fuel cutaway tank, dynamic exhaust plume & particles,
 * 3D launchpad tower, clouds, receding curved Earth, Kármán line, starry space,
 * toggleable 3D force/velocity vectors, and smooth interactive Orbit camera.
 */
(function (global) {
  "use strict";

  // --- Minimal 4x4 Matrix & Vector Math ---
  const Mat4 = {
    identity() {
      const m = new Float32Array(16);
      m[0] = m[5] = m[10] = m[15] = 1;
      return m;
    },
    perspective(fovRad, aspect, near, far) {
      const f = 1.0 / Math.tan(fovRad / 2);
      const nf = 1 / (near - far);
      const m = new Float32Array(16);
      m[0] = f / aspect;
      m[5] = f;
      m[10] = (far + near) * nf;
      m[11] = -1;
      m[14] = 2 * far * near * nf;
      return m;
    },
    lookAt(eye, target, up) {
      let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
      let len = Math.hypot(zx, zy, zz) || 1;
      zx /= len; zy /= len; zz /= len;

      let xx = up[1] * zz - up[2] * zy;
      let xy = up[2] * zx - up[0] * zz;
      let xz = up[0] * zy - up[1] * zx;
      len = Math.hypot(xx, xy, xz) || 1;
      xx /= len; xy /= len; xz /= len;

      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;

      const m = new Float32Array(16);
      m[0] = xx; m[1] = yx; m[2] = zx; m[3] = 0;
      m[4] = xy; m[5] = yy; m[6] = zy; m[7] = 0;
      m[8] = xz; m[9] = yz; m[10] = zz; m[11] = 0;
      m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
      m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
      m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
      m[15] = 1;
      return m;
    },
    multiply(a, b) {
      const out = new Float32Array(16);
      for (let c = 0; c < 4; c++) {
        for (let r = 0; r < 4; r++) {
          out[c * 4 + r] =
            a[0 * 4 + r] * b[c * 4 + 0] +
            a[1 * 4 + r] * b[c * 4 + 1] +
            a[2 * 4 + r] * b[c * 4 + 2] +
            a[3 * 4 + r] * b[c * 4 + 3];
        }
      }
      return out;
    },
    translate(x, y, z) {
      const m = Mat4.identity();
      m[12] = x; m[13] = y; m[14] = z;
      return m;
    },
    scale(x, y, z) {
      const m = Mat4.identity();
      m[0] = x; m[5] = y; m[10] = z;
      return m;
    },
    rotateY(rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      const m = Mat4.identity();
      m[0] = c; m[2] = -s; m[8] = s; m[10] = c;
      return m;
    },
    rotateX(rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      const m = Mat4.identity();
      m[5] = c; m[6] = s; m[9] = -s; m[10] = c;
      return m;
    },
    rotateZ(rad) {
      const c = Math.cos(rad), s = Math.sin(rad);
      const m = Mat4.identity();
      m[0] = c; m[1] = s; m[4] = -s; m[5] = c;
      return m;
    },
    projectPoint(vpMat, p, width, height) {
      const x = vpMat[0] * p[0] + vpMat[4] * p[1] + vpMat[8] * p[2] + vpMat[12];
      const y = vpMat[1] * p[0] + vpMat[5] * p[1] + vpMat[9] * p[2] + vpMat[13];
      const z = vpMat[2] * p[0] + vpMat[6] * p[1] + vpMat[10] * p[2] + vpMat[14];
      const w = vpMat[3] * p[0] + vpMat[7] * p[1] + vpMat[11] * p[2] + vpMat[15];
      if (w <= 0.001) return null;
      return {
        x: (x / w * 0.5 + 0.5) * width,
        y: (1.0 - (y / w * 0.5 + 0.5)) * height,
        z: z / w,
      };
    },
  };

  // --- Procedural 3D Geometry Builders ---
  function createCylinder(rBot, rTop, height, segs = 28, yOffset = 0, closed = true) {
    const pos = [], norm = [], idx = [];
    const slope = (rBot - rTop) / height;
    const ny = slope / Math.hypot(1, slope);
    const nr = 1 / Math.hypot(1, slope);

    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a), sa = Math.sin(a);
      pos.push(rBot * ca, yOffset, rBot * sa);
      norm.push(nr * ca, ny, nr * sa);
      pos.push(rTop * ca, yOffset + height, rTop * sa);
      norm.push(nr * ca, ny, nr * sa);
    }
    for (let i = 0; i < segs; i++) {
      const b = i * 2;
      idx.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    }

    if (closed) {
      if (rBot > 0.0001) {
        const cIdx = pos.length / 3;
        pos.push(0, yOffset, 0);
        norm.push(0, -1, 0);
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          pos.push(rBot * Math.cos(a), yOffset, rBot * Math.sin(a));
          norm.push(0, -1, 0);
        }
        for (let i = 0; i < segs; i++) {
          idx.push(cIdx, cIdx + 1 + i, cIdx + 2 + i);
        }
      }
      if (rTop > 0.0001) {
        const cIdx = pos.length / 3;
        pos.push(0, yOffset + height, 0);
        norm.push(0, 1, 0);
        for (let i = 0; i <= segs; i++) {
          const a = (i / segs) * Math.PI * 2;
          pos.push(rTop * Math.cos(a), yOffset + height, rTop * Math.sin(a));
          norm.push(0, 1, 0);
        }
        for (let i = 0; i < segs; i++) {
          idx.push(cIdx, cIdx + 2 + i, cIdx + 1 + i);
        }
      }
    }
    return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
  }

  function createOgiveCone(radius, height, segs = 28, rings = 12, yOffset = 0) {
    const pos = [], norm = [], idx = [];
    for (let r = 0; r <= rings; r++) {
      const t = r / rings;
      const y = yOffset + t * height;
      // Smooth tangent ogive profile
      const rad = radius * Math.pow(Math.max(0, 1 - t * t), 0.72);
      const drdt = -radius * 0.72 * Math.pow(Math.max(0.001, 1 - t * t), -0.28) * 2 * t;
      const ny = -drdt / height;
      const nl = Math.hypot(1, ny) || 1;
      for (let i = 0; i <= segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const ca = Math.cos(a), sa = Math.sin(a);
        pos.push(rad * ca, y, rad * sa);
        norm.push((1 / nl) * ca, ny / nl, (1 / nl) * sa);
      }
    }
    const stride = segs + 1;
    for (let r = 0; r < rings; r++) {
      for (let i = 0; i < segs; i++) {
        const a = r * stride + i;
        const b = a + stride;
        idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    }
    return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
  }

  function createBox(w, h, d, yOffset = 0) {
    const x = w / 2, y0 = yOffset, y1 = yOffset + h, z = d / 2;
    const faces = [
      [[x,y0,z],[x,y1,z],[-x,y1,z],[-x,y0,z], [0,0,1]],
      [[-x,y0,-z],[-x,y1,-z],[x,y1,-z],[x,y0,-z], [0,0,-1]],
      [[x,y0,-z],[x,y1,-z],[x,y1,z],[x,y0,z], [1,0,0]],
      [[-x,y0,z],[-x,y1,z],[-x,y1,-z],[-x,y0,-z], [-1,0,0]],
      [[-x,y1,z],[x,y1,z],[x,y1,-z],[-x,y1,-z], [0,1,0]],
      [[-x,y0,-z],[x,y0,-z],[x,y0,z],[-x,y0,z], [0,-1,0]],
    ];
    const pos = [], norm = [], idx = [];
    faces.forEach((f, fi) => {
      const base = fi * 4;
      for (let i = 0; i < 4; i++) {
        pos.push(...f[i]);
        norm.push(...f[4]);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
  }

  function createSphere(radius, latSegs = 20, lonSegs = 28) {
    const pos = [], norm = [], idx = [];
    for (let lat = 0; lat <= latSegs; lat++) {
      const th = (lat / latSegs) * Math.PI;
      const st = Math.sin(th), ct = Math.cos(th);
      for (let lon = 0; lon <= lonSegs; lon++) {
        const ph = (lon / lonSegs) * Math.PI * 2;
        const cp = Math.cos(ph), sp = Math.sin(ph);
        const nx = cp * st, ny = ct, nz = sp * st;
        pos.push(radius * nx, radius * ny, radius * nz);
        norm.push(nx, ny, nz);
      }
    }
    const stride = lonSegs + 1;
    for (let lat = 0; lat < latSegs; lat++) {
      for (let lon = 0; lon < lonSegs; lon++) {
        const a = lat * stride + lon;
        const b = a + stride;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
  }

  function createFin(rInner, rOuter, hBot, hTop, thick = 0.08) {
    // Swept aerodynamic delta fin aligned along +X axis
    const t = thick / 2;
    const pts = [
      [rInner, hBot, t], [rOuter, hBot - 0.35, t], [rOuter, hBot + 0.55, t], [rInner, hTop, t],
      [rInner, hBot, -t], [rOuter, hBot - 0.35, -t], [rOuter, hBot + 0.55, -t], [rInner, hTop, -t],
    ];
    const quads = [
      [0, 1, 2, 3, [0, 0, 1]],
      [7, 6, 5, 4, [0, 0, -1]],
      [1, 5, 6, 2, [1, 0, 0]],
      [2, 6, 7, 3, [0.4, 0.9, 0]],
      [0, 4, 5, 1, [0.2, -0.98, 0]],
    ];
    const pos = [], norm = [], idx = [];
    quads.forEach((q, qi) => {
      const base = qi * 4;
      for (let i = 0; i < 4; i++) {
        pos.push(...pts[q[i]]);
        norm.push(...q[4]);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    });
    return { pos: new Float32Array(pos), norm: new Float32Array(norm), idx: new Uint16Array(idx) };
  }

  // --- Shaders ---
  const VS_SOLID = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    uniform mat4 uModel;
    uniform mat4 uVP;
    varying vec3 vWorldPos;
    varying vec3 vNorm;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vNorm = normalize(mat3(uModel) * aNorm);
      gl_Position = uVP * wp;
    }
  `;

  const FS_SOLID = `
    precision mediump float;
    varying vec3 vWorldPos;
    varying vec3 vNorm;
    uniform vec4 uColor;
    uniform vec3 uEmissive;
    uniform vec3 uCamPos;
    uniform vec3 uSunDir;
    uniform vec3 uEnginePos;
    uniform float uEnginePower;
    uniform float uSpecPower;
    uniform float uRimStrength;
    void main() {
      vec3 N = normalize(vNorm);
      vec3 V = normalize(uCamPos - vWorldPos);
      vec3 L = normalize(uSunDir);

      float diff = max(dot(N, L), 0.0);
      vec3 H = normalize(L + V);
      float spec = pow(max(dot(N, H), 0.0), uSpecPower) * 0.45;

      // Sky & ground hemisphere ambient
      float hemi = N.y * 0.5 + 0.5;
      vec3 ambient = mix(vec3(0.10, 0.14, 0.22), vec3(0.32, 0.42, 0.58), hemi);

      // Warm point light from rocket exhaust
      vec3 toEng = uEnginePos - vWorldPos;
      float dist = length(toEng);
      float atten = uEnginePower / (1.0 + 0.09 * dist * dist);
      float engDiff = max(dot(N, normalize(toEng)), 0.0);
      vec3 engineLight = vec3(1.0, 0.55, 0.18) * engDiff * atten;

      // Fresnel rim glow
      float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0) * uRimStrength;
      vec3 rimCol = vec3(0.22, 0.72, 1.0) * rim;

      vec3 col = uColor.rgb * (ambient + diff * vec3(1.0, 0.98, 0.94)) + vec3(spec) + engineLight + rimCol + uEmissive;
      gl_FragColor = vec4(col, uColor.a);
    }
  `;

  const VS_PARTICLE = `
    attribute vec3 aPos;
    attribute float aSize;
    attribute vec4 aColor;
    uniform mat4 uVP;
    uniform float uScale;
    varying vec4 vColor;
    void main() {
      vColor = aColor;
      vec4 clip = uVP * vec4(aPos, 1.0);
      gl_Position = clip;
      gl_PointSize = clamp((aSize * uScale) / max(clip.w, 1.0), 1.5, 68.0);
    }
  `;

  const FS_PARTICLE = `
    precision mediump float;
    varying vec4 vColor;
    void main() {
      vec2 c = gl_PointCoord - vec2(0.5);
      float r2 = dot(c, c);
      if (r2 > 0.25) discard;
      float soft = pow(1.0 - r2 * 4.0, 1.8);
      gl_FragColor = vec4(vColor.rgb, vColor.a * soft);
    }
  `;

  function compileProgram(gl, vsSrc, fsSrc) {
    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(sh));
      }
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsSrc));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog));
    }
    return prog;
  }

  class Rocket3DEngine {
    constructor(canvas, labelOverlay) {
      this.canvas = canvas;
      this.labelOverlay = labelOverlay;
      this.gl = canvas.getContext("webgl", { antialias: true, alpha: false, preserveDrawingBuffer: true });
      if (!this.gl) {
        throw new Error("Trình duyệt không hỗ trợ WebGL.");
      }

      // Camera spherical coordinates around focus target
      this.cameraMode = "follow"; // follow | pad | orbital | nozzle
      this.yaw = 0.62;
      this.pitch = 0.22;
      this.distance = 22.0;
      this.showVectors = true;
      this.clock = 0;

      // Current physics state
      this.state = {
        t: 0, m: 5000, fuelRemaining: 4000, a: 10.19, v: 0, y: 0,
        thrust: 100000, weight: 49050, gLoad: 2.04, phase: "burn",
      };
      this.missionMeta = {
        m0: 5000, mFuel: 4000, mDry: 1000, yApogee: 572194, yBurn: 100360,
      };

      this._initGL();
      this._initMeshes();
      this._initParticles();
      this._initStars();
      this._initControls();
      this.resize();
    }

    _initGL() {
      const gl = this.gl;
      this.solidProg = compileProgram(gl, VS_SOLID, FS_SOLID);
      this.solidLoc = {
        aPos: gl.getAttribLocation(this.solidProg, "aPos"),
        aNorm: gl.getAttribLocation(this.solidProg, "aNorm"),
        uModel: gl.getUniformLocation(this.solidProg, "uModel"),
        uVP: gl.getUniformLocation(this.solidProg, "uVP"),
        uColor: gl.getUniformLocation(this.solidProg, "uColor"),
        uEmissive: gl.getUniformLocation(this.solidProg, "uEmissive"),
        uCamPos: gl.getUniformLocation(this.solidProg, "uCamPos"),
        uSunDir: gl.getUniformLocation(this.solidProg, "uSunDir"),
        uEnginePos: gl.getUniformLocation(this.solidProg, "uEnginePos"),
        uEnginePower: gl.getUniformLocation(this.solidProg, "uEnginePower"),
        uSpecPower: gl.getUniformLocation(this.solidProg, "uSpecPower"),
        uRimStrength: gl.getUniformLocation(this.solidProg, "uRimStrength"),
      };

      this.partProg = compileProgram(gl, VS_PARTICLE, FS_PARTICLE);
      this.partLoc = {
        aPos: gl.getAttribLocation(this.partProg, "aPos"),
        aSize: gl.getAttribLocation(this.partProg, "aSize"),
        aColor: gl.getAttribLocation(this.partProg, "aColor"),
        uVP: gl.getUniformLocation(this.partProg, "uVP"),
        uScale: gl.getUniformLocation(this.partProg, "uScale"),
      };
    }

    _uploadMesh(geom) {
      const gl = this.gl;
      const vb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, vb);
      gl.bufferData(gl.ARRAY_BUFFER, geom.pos, gl.STATIC_DRAW);

      const nb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, nb);
      gl.bufferData(gl.ARRAY_BUFFER, geom.norm, gl.STATIC_DRAW);

      const ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geom.idx, gl.STATIC_DRAW);

      return { vb, nb, ib, count: geom.idx.length };
    }

    _initMeshes() {
      this.meshes = {
        // Rocket body parts (total height ~10.8 units; nozzle bottom at y = 0)
        nozzle: this._uploadMesh(createCylinder(0.68, 0.36, 1.05, 28, 0.0, false)),
        nozzleCore: this._uploadMesh(createCylinder(0.58, 0.25, 0.95, 24, 0.04, true)),
        skirt: this._uploadMesh(createCylinder(0.86, 0.86, 1.15, 28, 1.0, true)),
        tankGlass: this._uploadMesh(createCylinder(0.85, 0.85, 4.15, 28, 2.15, false)),
        tankFuel: this._uploadMesh(createCylinder(0.75, 0.75, 1.0, 26, 0.0, true)),
        ring: this._uploadMesh(createCylinder(0.90, 0.90, 0.22, 28, 0.0, true)),
        upperBody: this._uploadMesh(createCylinder(0.86, 0.86, 1.65, 28, 6.3, true)),
        noseCone: this._uploadMesh(createOgiveCone(0.86, 2.65, 28, 14, 7.95)),
        tipPin: this._uploadMesh(createCylinder(0.06, 0.01, 0.55, 12, 10.55, true)),
        fin: this._uploadMesh(createFin(0.82, 2.05, 1.05, 2.75, 0.11)),
        plumeOuter: this._uploadMesh(createCylinder(0.05, 0.62, 1.0, 20, 0.0, false)),
        plumeInner: this._uploadMesh(createCylinder(0.02, 0.34, 1.0, 18, 0.0, false)),

        // Launchpad & environment
        padBase: this._uploadMesh(createCylinder(8.5, 9.5, 1.2, 32, -1.2, true)),
        groundDisc: this._uploadMesh(createCylinder(120, 120, 0.3, 40, -1.5, true)),
        box: this._uploadMesh(createBox(1, 1, 1, 0)),
        sphere: this._uploadMesh(createSphere(1, 22, 32)),
        arrowShaft: this._uploadMesh(createCylinder(0.09, 0.09, 1.0, 12, 0.0, true)),
        arrowHead: this._uploadMesh(createCylinder(0.24, 0.0, 0.55, 14, 0.0, true)),
      };

      // Procedural fluffy clouds positioned around launchpad / lower atmosphere
      this.clouds = [];
      for (let i = 0; i < 28; i++) {
        const ang = (i / 28) * Math.PI * 2 + (i % 3) * 0.3;
        const rad = 28 + (i % 5) * 18;
        const alt = 16 + (i % 7) * 9;
        this.clouds.push({
          x: Math.cos(ang) * rad,
          y: alt,
          z: Math.sin(ang) * rad,
          sx: 7 + (i % 4) * 3.5,
          sy: 2.2 + (i % 3) * 0.9,
          sz: 5 + (i % 3) * 2.5,
        });
      }
    }

    _initParticles() {
      const gl = this.gl;
      this.maxParticles = 240;
      this.particles = [];
      for (let i = 0; i < this.maxParticles; i++) {
        this.particles.push({
          x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0,
          age: 99, life: 1, size: 1, kind: 0,
        });
      }
      this.pPosData = new Float32Array(this.maxParticles * 3);
      this.pSizeData = new Float32Array(this.maxParticles);
      this.pColData = new Float32Array(this.maxParticles * 4);
      this.pPosBuf = gl.createBuffer();
      this.pSizeBuf = gl.createBuffer();
      this.pColBuf = gl.createBuffer();
    }

    _initStars() {
      const gl = this.gl;
      this.numStars = 320;
      const pos = new Float32Array(this.numStars * 3);
      const size = new Float32Array(this.numStars);
      const col = new Float32Array(this.numStars * 4);
      for (let i = 0; i < this.numStars; i++) {
        const u = Math.random() * 2 - 1;
        const th = Math.random() * Math.PI * 2;
        const r = 260;
        const s = Math.sqrt(1 - u * u);
        pos[i * 3] = r * s * Math.cos(th);
        pos[i * 3 + 1] = r * Math.abs(u) + 10; // upper hemisphere + horizon
        pos[i * 3 + 2] = r * s * Math.sin(th);
        size[i] = 1.6 + Math.random() * 2.8;
        const tint = 0.8 + Math.random() * 0.2;
        col[i * 4] = tint;
        col[i * 4 + 1] = tint * (0.94 + Math.random() * 0.06);
        col[i * 4 + 2] = 1.0;
        col[i * 4 + 3] = 1.0;
      }
      this.starPosBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.starPosBuf);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);

      this.starSizeBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.starSizeBuf);
      gl.bufferData(gl.ARRAY_BUFFER, size, gl.STATIC_DRAW);

      this.starColBase = col;
      this.starColDyn = new Float32Array(col.length);
      this.starColBuf = gl.createBuffer();
    }

    _initControls() {
      let dragging = false, lastX = 0, lastY = 0;
      this.canvas.addEventListener("mousedown", (e) => {
        dragging = true;
        lastX = e.clientX;
        lastY = e.clientY;
      });
      window.addEventListener("mouseup", () => { dragging = false; });
      window.addEventListener("mousemove", (e) => {
        if (!dragging) return;
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        this.yaw -= dx * 0.0075;
        this.pitch = Math.max(-0.55, Math.min(1.25, this.pitch + dy * 0.0065));
      });
      this.canvas.addEventListener(
        "wheel",
        (e) => {
          e.preventDefault();
          this.distance = Math.max(9.0, Math.min(65.0, this.distance * (1 + e.deltaY * 0.001)));
        },
        { passive: false }
      );
      // Touch support
      this.canvas.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) {
          dragging = true;
          lastX = e.touches[0].clientX;
          lastY = e.touches[0].clientY;
        }
      });
      window.addEventListener("touchend", () => { dragging = false; });
      window.addEventListener("touchmove", (e) => {
        if (!dragging || e.touches.length !== 1) return;
        const dx = e.touches[0].clientX - lastX;
        const dy = e.touches[0].clientY - lastY;
        lastX = e.touches[0].clientX;
        lastY = e.touches[0].clientY;
        this.yaw -= dx * 0.008;
        this.pitch = Math.max(-0.55, Math.min(1.25, this.pitch + dy * 0.007));
      });
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(200, Math.floor(rect.width * dpr));
      const h = Math.max(200, Math.floor(rect.height * dpr));
      if (this.canvas.width !== w || this.canvas.height !== h) {
        this.canvas.width = w;
        this.canvas.height = h;
      }
      this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }

    setCameraMode(mode) {
      this.cameraMode = mode;
      if (mode === "follow") {
        this.distance = 22; this.pitch = 0.22;
      } else if (mode === "pad") {
        this.distance = 26; this.pitch = 0.14; this.yaw = 0.75;
      } else if (mode === "orbital") {
        this.distance = 44; this.pitch = 0.35;
      } else if (mode === "nozzle") {
        this.distance = 12.5; this.pitch = -0.18;
      }
    }

    setState(state, missionMeta) {
      this.state = state;
      if (missionMeta) this.missionMeta = missionMeta;
    }

    /**
     * Compress physical altitude y (0..600,000 m) into smooth visual world Y
     * so liftoff past the gantry tower (0..500m), clouds (1..15km), and space (100..572km)
     * ALL feel exhilarating and visible!
     */
    _visualAltitude(yMeters) {
      const y = Math.max(0, yMeters);
      // Smooth logarithmic compression: linear near launchpad (1 unit ≈ 10 m), then compresses cleanly
      return 38.0 * Math.log1p(y / 380.0);
    }

    _updateParticles(dt, rocketY, burning, thrustScale) {
      const spawnRate = burning ? Math.floor(8 + thrustScale * 5) : 0;
      let spawned = 0;

      for (let i = 0; i < this.maxParticles; i++) {
        const pt = this.particles[i];
        pt.age += dt;
        if (pt.age >= pt.life) {
          if (spawned < spawnRate) {
            spawned++;
            const ang = Math.random() * Math.PI * 2;
            const spread = 0.18 + Math.random() * 0.35;
            pt.x = Math.cos(ang) * 0.26;
            pt.y = rocketY - 0.15 - Math.random() * 0.4;
            pt.z = Math.sin(ang) * 0.26;
            const speed = 14 + Math.random() * 14 * thrustScale;
            pt.vx = Math.cos(ang) * spread * 3.5;
            pt.vy = -speed;
            pt.vz = Math.sin(ang) * spread * 3.5;
            pt.age = 0;
            pt.life = 0.38 + Math.random() * 0.48;
            pt.size = 1.4 + Math.random() * 1.9;
            pt.kind = Math.random() < 0.55 ? 0 : 1; // 0 = flame, 1 = smoke
          } else {
            pt.y = -9999;
          }
        } else {
          pt.x += pt.vx * dt;
          pt.y += pt.vy * dt;
          pt.z += pt.vz * dt;
          // Deflect exhaust horizontally along concrete blast pad when near y = 0!
          if (pt.y < -0.75) {
            pt.y = -0.75;
            const rad = Math.hypot(pt.x, pt.z) || 0.1;
            pt.vx += (pt.x / rad) * 28 * dt;
            pt.vz += (pt.z / rad) * 28 * dt;
            pt.vy *= -0.1;
            pt.size += 5.5 * dt;
          } else {
            pt.size += 2.2 * dt;
          }
        }
      }
    }

    _drawMesh(mesh, modelMat, color, emissive = [0, 0, 0], specPower = 36, rimStrength = 0.25) {
      const gl = this.gl;
      const loc = this.solidLoc;
      gl.uniformMatrix4fv(loc.uModel, false, modelMat);
      gl.uniform4fv(loc.uColor, color);
      gl.uniform3fv(loc.uEmissive, emissive);
      gl.uniform1f(loc.uSpecPower, specPower);
      gl.uniform1f(loc.uRimStrength, rimStrength);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.vb);
      gl.enableVertexAttribArray(loc.aPos);
      gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, mesh.nb);
      gl.enableVertexAttribArray(loc.aNorm);
      gl.vertexAttribPointer(loc.aNorm, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.ib);
      gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
    }

    _drawArrow(origin, length, dirY, color, emissive) {
      if (length < 0.25) return;
      const shaftLen = Math.max(0.15, length - 0.55);
      if (dirY > 0) {
        const mShaft = Mat4.multiply(Mat4.translate(origin[0], origin[1], origin[2]), Mat4.scale(1, shaftLen, 1));
        this._drawMesh(this.meshes.arrowShaft, mShaft, color, emissive, 20, 0.1);
        const mHead = Mat4.translate(origin[0], origin[1] + shaftLen, origin[2]);
        this._drawMesh(this.meshes.arrowHead, mHead, color, emissive, 20, 0.1);
      } else {
        const mShaft = Mat4.multiply(
          Mat4.translate(origin[0], origin[1] - shaftLen, origin[2]),
          Mat4.scale(1, shaftLen, 1)
        );
        this._drawMesh(this.meshes.arrowShaft, mShaft, color, emissive, 20, 0.1);
        const mHead = Mat4.multiply(
          Mat4.translate(origin[0], origin[1] - shaftLen, origin[2]),
          Mat4.rotateZ(Math.PI)
        );
        this._drawMesh(this.meshes.arrowHead, mHead, color, emissive, 20, 0.1);
      }
    }

    render(dt) {
      this.resize();
      const gl = this.gl;
      this.clock += dt;

      const st = this.state;
      const meta = this.missionMeta;
      const yKm = Math.max(0, st.y / 1000);
      const visY = this._visualAltitude(st.y);
      const burning = st.phase === "burn" && st.thrust > 0;
      const thrustScale = Math.min(2.2, Math.max(0.5, st.thrust / 100000));
      const fuelFrac = meta.mFuel > 0 ? Math.max(0, Math.min(1, st.fuelRemaining / meta.mFuel)) : 0;

      // Subtle engine vibration jitter during liftoff/burn
      const jitter = burning ? 0.025 * Math.min(1.5, thrustScale) : 0;
      const rx = (Math.sin(this.clock * 57) * jitter);
      const rz = (Math.cos(this.clock * 63) * jitter);

      // Atmospheric background color transition: 0 km sky -> 35 km cobalt -> 100 km outer space
      const altT = Math.min(1, yKm / 95);
      const spaceT = Math.min(1, Math.max(0, (yKm - 15) / 80));
      const bgR = 0.12 * (1 - altT) + 0.015 * altT;
      const bgG = 0.34 * (1 - altT) + 0.032 * altT;
      const bgB = 0.62 * (1 - altT) + 0.075 * altT;

      gl.clearColor(bgR, bgG, bgB, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);

      // Camera target & eye calculation
      let target = [0, visY + 4.8, 0];
      let eye;
      if (this.cameraMode === "pad") {
        target = [0, Math.min(visY + 4.5, 45), 0];
        eye = [
          Math.cos(this.yaw) * Math.cos(this.pitch) * this.distance,
          Math.max(2.2, 4.5 + Math.sin(this.pitch) * this.distance * 0.6),
          Math.sin(this.yaw) * Math.cos(this.pitch) * this.distance,
        ];
      } else {
        if (this.cameraMode === "nozzle") {
          target = [0, visY + 1.0, 0];
        }
        const cp = Math.cos(this.pitch);
        eye = [
          target[0] + Math.cos(this.yaw) * cp * this.distance,
          Math.max(-0.2, target[1] + Math.sin(this.pitch) * this.distance),
          target[2] + Math.sin(this.yaw) * cp * this.distance,
        ];
      }

      const aspect = this.canvas.width / this.canvas.height;
      const proj = Mat4.perspective((44 * Math.PI) / 180, aspect, 0.3, 900);
      const view = Mat4.lookAt(eye, target, [0, 1, 0]);
      const vp = Mat4.multiply(proj, view);

      // --- 1. Draw Stars (fading in smoothly as altitude increases) ---
      if (spaceT > 0.02) {
        gl.useProgram(this.partProg);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.depthMask(false);

        for (let i = 0; i < this.numStars; i++) {
          const twinkle = 0.72 + 0.28 * Math.sin(this.clock * 2.4 + i * 1.7);
          this.starColDyn[i * 4] = this.starColBase[i * 4];
          this.starColDyn[i * 4 + 1] = this.starColBase[i * 4 + 1];
          this.starColDyn[i * 4 + 2] = this.starColBase[i * 4 + 2];
          this.starColDyn[i * 4 + 3] = spaceT * twinkle;
        }
        // Keep star dome centered around camera
        const vpStars = Mat4.multiply(vp, Mat4.translate(eye[0], eye[1], eye[2]));
        gl.uniformMatrix4fv(this.partLoc.uVP, false, vpStars);
        gl.uniform1f(this.partLoc.uScale, this.canvas.height * 0.55);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.starPosBuf);
        gl.enableVertexAttribArray(this.partLoc.aPos);
        gl.vertexAttribPointer(this.partLoc.aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.starSizeBuf);
        gl.enableVertexAttribArray(this.partLoc.aSize);
        gl.vertexAttribPointer(this.partLoc.aSize, 1, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.starColBuf);
        gl.bufferData(gl.ARRAY_BUFFER, this.starColDyn, gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.partLoc.aColor);
        gl.vertexAttribPointer(this.partLoc.aColor, 4, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.POINTS, 0, this.numStars);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
      }

      // --- 2. Solid PBR-like Shaded Scene ---
      gl.useProgram(this.solidProg);
      gl.uniformMatrix4fv(this.solidLoc.uVP, false, vp);
      gl.uniform3fv(this.solidLoc.uCamPos, eye);
      gl.uniform3fv(this.solidLoc.uSunDir, [0.58, 0.72, 0.42]);
      gl.uniform3fv(this.solidLoc.uEnginePos, [rx, visY - 0.6, rz]);
      gl.uniform1f(this.solidLoc.uEnginePower, burning ? 2.4 * thrustScale * (0.9 + 0.1 * Math.sin(this.clock * 45)) : 0.0);

      // 2a. Launchpad & ground (visible when altitude < ~120 km)
      if (visY < 160) {
        // Distant terrain disc
        this._drawMesh(this.meshes.groundDisc, Mat4.identity(), [0.14, 0.25, 0.22, 1.0], [0, 0, 0], 8, 0.05);
        // Concrete launchpad
        this._drawMesh(this.meshes.padBase, Mat4.identity(), [0.32, 0.36, 0.42, 1.0], [0, 0, 0], 12, 0.08);
        // Blast flame trench ring
        this._drawMesh(
          this.meshes.ring,
          Mat4.multiply(Mat4.translate(0, -0.05, 0), Mat4.scale(2.8, 1.4, 2.8)),
          [0.16, 0.19, 0.24, 1.0], [0, 0, 0], 18, 0.05
        );

        // Umbilical Gantry Tower (red/white aerospace steel)
        const towerX = -4.2;
        const towerCol = [0.76, 0.24, 0.22, 1.0];
        const beamCol = [0.85, 0.88, 0.92, 1.0];
        for (const [ox, oz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
          const m = Mat4.multiply(Mat4.translate(towerX + ox, 0, oz), Mat4.scale(0.18, 12.2, 0.18));
          this._drawMesh(this.meshes.box, m, towerCol, [0, 0, 0], 24, 0.08);
        }
        for (let lv = 2; lv <= 12; lv += 2.4) {
          const m = Mat4.multiply(Mat4.translate(towerX, lv, 0), Mat4.scale(1.4, 0.16, 1.4));
          this._drawMesh(this.meshes.box, m, beamCol, [0, 0, 0], 20, 0.06);
        }
        // Swing arm reaching toward rocket
        const armSwing = Math.min(1.1, visY * 0.28);
        const armM = Mat4.multiply(
          Mat4.translate(towerX + 0.6, 7.6, 0),
          Mat4.multiply(Mat4.rotateY(armSwing), Mat4.multiply(Mat4.translate(1.4, 0, 0), Mat4.scale(2.8, 0.24, 0.35)))
        );
        this._drawMesh(this.meshes.box, armM, [0.92, 0.64, 0.12, 1.0], [0, 0, 0], 25, 0.1);

        // 4 Lightning protection masts
        for (const [mx, mz] of [[7, 7], [-7, 7], [7, -7], [-7, -7]]) {
          const m = Mat4.multiply(Mat4.translate(mx, 0, mz), Mat4.scale(0.14, 15, 0.14));
          this._drawMesh(this.meshes.box, m, [0.68, 0.74, 0.80, 1.0], [0, 0, 0], 24, 0.1);
        }
      }

      // 2b. Receding Curved 3D Earth (appears majestically as rocket climbs high!)
      if (yKm > 12) {
        const earthR = 135;
        const drop = 14 + (visY - 120) * 0.15;
        const eY = visY - earthR - Math.max(12, drop);
        const mEarth = Mat4.multiply(Mat4.translate(0, eY, 0), Mat4.scale(earthR, earthR, earthR));
        this._drawMesh(this.meshes.sphere, mEarth, [0.07, 0.30, 0.64, 1.0], [0.01, 0.05, 0.14], 24, 0.85);
      }

      // 2c. Clouds in troposphere
      if (visY < 160) {
        for (const cl of this.clouds) {
          const m = Mat4.multiply(Mat4.translate(cl.x, cl.y, cl.z), Mat4.scale(cl.sx, cl.sy, cl.sz));
          this._drawMesh(this.meshes.sphere, m, [0.92, 0.95, 0.99, 1.0], [0.08, 0.1, 0.12], 6, 0.05);
        }
      }

      // 2d. ROCKET ASSEMBLY
      const rocketBase = Mat4.translate(rx, visY, rz);

      // Engine bell nozzle
      this._drawMesh(this.meshes.nozzle, rocketBase, [0.22, 0.25, 0.30, 1.0], [0, 0, 0], 64, 0.35);
      const glowEmissive = burning ? [1.0, 0.45, 0.08] : [0.05, 0.05, 0.07];
      this._drawMesh(this.meshes.nozzleCore, rocketBase, [0.15, 0.12, 0.12, 1.0], glowEmissive, 12, 0.0);

      // Lower engine skirt (Deep HCMUT Navy)
      this._drawMesh(this.meshes.skirt, rocketBase, [0.05, 0.20, 0.43, 1.0], [0, 0, 0], 48, 0.3);

      // Structural rings framing the propellant tank
      for (const ry of [2.05, 6.20, 7.85]) {
        const mRing = Mat4.multiply(rocketBase, Mat4.translate(0, ry, 0));
        this._drawMesh(this.meshes.ring, mRing, [0.02, 0.51, 0.78, 1.0], [0, 0.04, 0.08], 55, 0.35);
      }

      // Live Fuel Column inside cutaway propellant tank (shrinks smoothly as m_fuel burns!)
      if (fuelFrac > 0.005) {
        const fuelH = 3.95 * fuelFrac;
        const mFuel = Mat4.multiply(rocketBase, Mat4.multiply(Mat4.translate(0, 2.22, 0), Mat4.scale(1, fuelH, 1)));
        // Gradient color from bright cyan-blue when full -> warm amber when low
        const fR = 0.10 + (1 - fuelFrac) * 0.85;
        const fG = 0.72 - (1 - fuelFrac) * 0.25;
        const fB = 0.96 * fuelFrac + 0.12;
        this._drawMesh(
          this.meshes.tankFuel,
          mFuel,
          [fR, fG, fB, 1.0],
          [fR * 0.28, fG * 0.28, fB * 0.28],
          32,
          0.4
        );
      }

      // Upper payload section (Crisp aerospace white)
      this._drawMesh(this.meshes.upperBody, rocketBase, [0.93, 0.96, 0.99, 1.0], [0, 0, 0], 54, 0.22);

      // Nose cone (HCMUT Blue tip + aerodynamic white)
      this._drawMesh(this.meshes.noseCone, rocketBase, [0.04, 0.45, 0.75, 1.0], [0.0, 0.03, 0.07], 64, 0.4);
      this._drawMesh(this.meshes.tipPin, rocketBase, [0.85, 0.90, 0.95, 1.0], [0, 0, 0], 80, 0.2);

      // 4 Swept Delta Fins
      for (let i = 0; i < 4; i++) {
        const mFin = Mat4.multiply(rocketBase, Mat4.rotateY((i * Math.PI) / 2));
        this._drawMesh(this.meshes.fin, mFin, [0.02, 0.46, 0.74, 1.0], [0, 0.02, 0.05], 45, 0.35);
      }

      // 2e. 3D Force & Velocity Vector Arrows (if toggled on)
      const labelData = [];
      if (this.showVectors) {
        const comY = visY + 4.8;
        const baseForce = Math.max(1, meta.m0 * 9.81);

        // Thrust vector (orange-amber, upward)
        if (st.thrust > 0) {
          const lenT = Math.min(8.5, Math.max(1.2, (st.thrust / baseForce) * 2.6));
          const origT = [2.4, comY, 0];
          this._drawArrow(origT, lenT, +1, [0.98, 0.56, 0.14, 1.0], [0.45, 0.2, 0.02]);
          labelData.push({
            pos: [origT[0] + 0.2, origT[1] + lenT + 0.35, origT[2]],
            text: `F_th = ${(st.thrust / 1000).toFixed(1)} kN`,
            cls: "vec-thrust",
          });
        }

        // Gravity vector (red, downward — shrinks as mass drops!)
        const lenG = Math.min(7.0, Math.max(0.8, (st.weight / baseForce) * 2.6));
        const origG = [-2.4, comY, 0];
        this._drawArrow(origG, lenG, -1, [0.94, 0.27, 0.32, 1.0], [0.35, 0.05, 0.05]);
        labelData.push({
          pos: [origG[0] - 0.2, origG[1] - lenG - 0.4, origG[2]],
          text: `mg = ${(st.weight / 1000).toFixed(1)} kN`,
          cls: "vec-grav",
        });

        // Net acceleration vector (cyan)
        if (Math.abs(st.a) > 0.1) {
          const lenA = Math.min(7.5, 0.9 + Math.log1p(Math.abs(st.a) / 5) * 2.1);
          const dirA = st.a >= 0 ? +1 : -1;
          const origA = [0, comY, 2.4];
          this._drawArrow(origA, lenA, dirA, [0.22, 0.80, 0.98, 1.0], [0.05, 0.3, 0.45]);
          labelData.push({
            pos: [origA[0], origA[1] + dirA * (lenA + 0.4), origA[2]],
            text: `a = ${st.a.toFixed(1)} m/s²`,
            cls: "vec-acc",
          });
        }

        // Velocity vector (emerald)
        if (Math.abs(st.v) > 1.0) {
          const lenV = Math.min(8.0, 1.0 + Math.log1p(Math.abs(st.v) / 150) * 2.2);
          const dirV = st.v >= 0 ? +1 : -1;
          const origV = [0, comY, -2.4];
          this._drawArrow(origV, lenV, dirV, [0.20, 0.86, 0.52, 1.0], [0.04, 0.32, 0.16]);
          labelData.push({
            pos: [origV[0], origV[1] + dirV * (lenV + 0.4), origV[2]],
            text: `v = ${st.v.toFixed(0)} m/s`,
            cls: "vec-vel",
          });
        }
      }

      // 2f. Translucent Tank Hull & Exhaust Plume (Alpha blended, depthWrite off)
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);

      // Semi-transparent cutaway tank shell
      this._drawMesh(this.meshes.tankGlass, rocketBase, [0.75, 0.88, 1.0, 0.24], [0.04, 0.10, 0.18], 90, 0.75);

      // Exhaust flame cones
      if (burning) {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        const flicker = 0.88 + 0.22 * Math.sin(this.clock * 62) * Math.cos(this.clock * 37);
        const plumeLen = (3.4 + 2.4 * thrustScale) * flicker;
        const mOuter = Mat4.multiply(
          rocketBase,
          Mat4.multiply(Mat4.translate(0, -plumeLen, 0), Mat4.scale(1.05 * thrustScale, plumeLen, 1.05 * thrustScale))
        );
        this._drawMesh(this.meshes.plumeOuter, mOuter, [1.0, 0.45, 0.08, 0.72], [0.95, 0.42, 0.06], 8, 0.0);

        const innerLen = plumeLen * 0.62;
        const mInner = Mat4.multiply(
          rocketBase,
          Mat4.multiply(Mat4.translate(0, -innerLen, 0), Mat4.scale(0.85, innerLen, 0.85))
        );
        this._drawMesh(this.meshes.plumeInner, mInner, [0.85, 0.95, 1.0, 0.90], [0.95, 0.95, 1.0], 8, 0.0);
      }

      // --- 3. Update & Draw 3D Exhaust Particles ---
      this._updateParticles(Math.min(dt, 0.05), visY, burning, thrustScale);
      let activeCount = 0;
      for (let i = 0; i < this.maxParticles; i++) {
        const pt = this.particles[i];
        if (pt.age < pt.life) {
          const u = pt.age / pt.life;
          this.pPosData[activeCount * 3] = pt.x;
          this.pPosData[activeCount * 3 + 1] = pt.y;
          this.pPosData[activeCount * 3 + 2] = pt.z;
          this.pSizeData[activeCount] = pt.size * (1 + u * 1.4);
          if (pt.kind === 0) {
            // Hot fire -> amber -> dark orange
            this.pColData[activeCount * 4] = 1.0;
            this.pColData[activeCount * 4 + 1] = Math.max(0.15, 0.85 - u * 0.75);
            this.pColData[activeCount * 4 + 2] = Math.max(0.0, 0.45 - u * 0.55);
            this.pColData[activeCount * 4 + 3] = (1 - u) * 0.85;
          } else {
            // Soft exhaust plume smoke
            this.pColData[activeCount * 4] = 0.78;
            this.pColData[activeCount * 4 + 1] = 0.82;
            this.pColData[activeCount * 4 + 2] = 0.88;
            this.pColData[activeCount * 4 + 3] = (1 - u) * 0.42;
          }
          activeCount++;
        }
      }

      if (activeCount > 0) {
        gl.useProgram(this.partProg);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        gl.uniformMatrix4fv(this.partLoc.uVP, false, vp);
        gl.uniform1f(this.partLoc.uScale, this.canvas.height * 0.34);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.pPosBuf);
        gl.bufferData(gl.ARRAY_BUFFER, this.pPosData.subarray(0, activeCount * 3), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.partLoc.aPos);
        gl.vertexAttribPointer(this.partLoc.aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.pSizeBuf);
        gl.bufferData(gl.ARRAY_BUFFER, this.pSizeData.subarray(0, activeCount), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.partLoc.aSize);
        gl.vertexAttribPointer(this.partLoc.aSize, 1, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, this.pColBuf);
        gl.bufferData(gl.ARRAY_BUFFER, this.pColData.subarray(0, activeCount * 4), gl.DYNAMIC_DRAW);
        gl.enableVertexAttribArray(this.partLoc.aColor);
        gl.vertexAttribPointer(this.partLoc.aColor, 4, gl.FLOAT, false, 0, 0);

        gl.drawArrays(gl.POINTS, 0, activeCount);
      }

      gl.depthMask(true);
      gl.disable(gl.BLEND);

      // --- 4. Project Crisp HTML Labels for 3D Vectors ---
      if (this.labelOverlay) {
        const cssW = this.canvas.clientWidth;
        const cssH = this.canvas.clientHeight;
        let html = "";
        for (const item of labelData) {
          const p2 = Mat4.projectPoint(vp, item.pos, cssW, cssH);
          if (p2 && p2.z < 1 && p2.x > 10 && p2.x < cssW - 10 && p2.y > 10 && p2.y < cssH - 10) {
            html += `<div class="vec-tag ${item.cls}" style="left:${p2.x.toFixed(1)}px;top:${p2.y.toFixed(1)}px">${item.text}</div>`;
          }
        }
        this.labelOverlay.innerHTML = html;
      }
    }
  }

  global.Rocket3DEngine = Rocket3DEngine;
})(window);
