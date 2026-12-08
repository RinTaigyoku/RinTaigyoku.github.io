/**
 * RHINE LAB 400-FIN INSTANCED 3D INFINITY SCULPTURE (PURE NATIVE WEBGL2)
 * Zero external libraries — 1 instanced GPU draw call, real depth buffer,
 * MSAA anti-aliasing, per-pixel studio PBR lighting & pen-stroke assembly.
 */
(function () {
  const FIN_COUNT = 400;

  const VS = `#version 300 es
  precision highp float;

  layout(location = 0) in vec3 aPos;
  layout(location = 1) in vec3 aNrm;
  layout(location = 2) in float aIndex;

  uniform mat4 uProj;
  uniform mat4 uView;
  uniform mat4 uModel;
  uniform float uTime;
  uniform float uFlow;
  uniform float uAssemble;
  uniform float uPulseTime;
  uniform float uPulseOrigin;

  out vec3 vNormal;
  out vec3 vWorldPos;
  out vec3 vLocal;
  out float vSeed;
  out float vTip;
  out float vPulse;

  float hash11(float p) {
    p = fract(p * 0.1031);
    p *= p + 33.33;
    p *= p + p;
    return fract(p);
  }

  vec3 rotAxis(vec3 v, vec3 axis, float a) {
    float s = sin(a), c = cos(a);
    return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
  }

  // Gerono figure-eight curve with depth separation at crossing
  vec3 curve(float t) {
    float s = sin(t), c = cos(t);
    return vec3(2.85 * c, 2.85 * 0.92 * s * c, 0.88 * s);
  }

  float easeOutBack(float x) {
    float c1 = 1.65, c3 = c1 + 1.0;
    return 1.0 + c3 * pow(x - 1.0, 3.0) + c1 * pow(x - 1.0, 2.0);
  }

  void main() {
    float idx = aIndex;
    float seed = hash11(idx * 1.618 + 4.7);
    float u = fract((idx + uFlow) / ${FIN_COUNT}.0);
    float t = 6.2831853 * u;

    vec3 p = curve(t);
    vec3 T = normalize(curve(t + 0.003) - curve(t - 0.003));
    vec3 ref = vec3(0.0, 0.0, 1.0);
    vec3 N0 = normalize(ref - dot(ref, T) * T);
    vec3 B0 = cross(T, N0);

    // Smooth travelling hover pulse ripple along the band
    float pulse = 0.0;
    float age = uTime - uPulseTime;
    if (age >= 0.0 && age < 2.2) {
      float front = fract(uPulseOrigin + age * 0.38);
      float d = abs(fract(u - front + 0.5) - 0.5);
      float life = smoothstep(0.0, 0.08, age) * exp(-age * 1.6) * (1.0 - smoothstep(1.6, 2.2, age));
      pulse = exp(-d * d * 520.0) * life;
    }

    float wave = sin(2.0 * t - uTime * 0.52) * 0.54 + sin(5.0 * t + uTime * 0.28) * 0.11;
    float phi = 1.0 * t + wave + uTime * 0.06 + pulse * 1.15;

    vec3 W = cos(phi) * N0 + sin(phi) * B0;
    vec3 H = cross(T, W);
    float lean = 0.22 + sin(t * 3.0 + uTime * 0.36) * 0.1;
    vec3 Tl = cos(lean) * T + sin(lean) * H;
    H = cross(Tl, W);
    T = Tl;

    // Assembly choreography: drawn like the Rhine Lab infinity pen stroke
    float along = fract(u - 0.25);
    float win = 0.095;
    float local = clamp((uAssemble * (1.0 + win) - along) / win, 0.0, 1.0);
    float settle = 1.0 - pow(1.0 - local, 3.0);
    float grow = local > 0.0 ? easeOutBack(local) : 0.0;
    float swing = (1.0 - settle) * 1.05;
    W = rotAxis(W, T, swing);
    H = rotAxis(H, T, swing);
    vec3 Tt = cross(W, H);

    // Solid ceramic architectural fin dimensions (silky packed porcelain band like BV1rr4y1b7sz)
    vec3 finSize = vec3(0.031, 0.72 * (1.0 + pulse * 0.22), 0.175 * (1.0 + pulse * 0.55)) * grow;
    vec3 center = p + H * (pulse * 0.09 + (1.0 - settle) * 0.18);

    vec3 objPos = center + Tt * (aPos.x * finSize.x) + W * (aPos.y * finSize.y) + H * (aPos.z * finSize.z);
    vec3 objNrm = normalize(Tt * aNrm.x + W * aNrm.y + H * aNrm.z);

    vec4 wp = uModel * vec4(objPos, 1.0);
    vWorldPos = wp.xyz;
    vNormal = normalize(mat3(uModel) * objNrm);
    vLocal = aPos;
    vSeed = seed;
    vPulse = pulse;

    float dt = along - uAssemble * (1.0 + win) + win * 0.5;
    vTip = exp(-dt * dt * 1800.0) * (1.0 - smoothstep(0.92, 1.0, uAssemble));

    gl_Position = uProj * uView * wp;
  }
  `;

  const FS = `#version 300 es
  precision highp float;

  uniform float uDark;
  uniform vec3 uCamPos;

  in vec3 vNormal;
  in vec3 vWorldPos;
  in vec3 vLocal;
  in float vSeed;
  in float vTip;
  in float vPulse;

  out vec4 fragColor;

  // Khronos PBR Neutral tone curve for porcelain / ceramic realism
  vec3 neutralTone(vec3 c) {
    float x = min(c.r, min(c.g, c.b));
    float off = x < 0.08 ? x - 6.25 * x * x : 0.04;
    c -= off;
    float peak = max(c.r, max(c.g, c.b));
    if (peak < 0.76) return max(c, 0.0);
    float d = 0.24;
    float np = 1.0 - (d * d) / (peak + d - 0.76);
    c *= np / peak;
    float g = 1.0 - 1.0 / (0.15 * (peak - np) + 1.0);
    return max(mix(c, vec3(np), g), 0.0);
  }

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(uCamPos - vWorldPos);

    // Subtle micro-bevel shading along fin edges for crisp studio catchlights
    vec3 absL = abs(vLocal);
    float edgeMask = smoothstep(0.41, 0.50, max(absL.y, absL.z));
    float broadFace = step(0.45, absL.x);

    // 3-Point Architectural Studio Lighting
    vec3 keyDir = normalize(vec3(-0.55, 0.75, 0.62));
    vec3 fillDir = normalize(vec3(0.72, -0.25, 0.45));
    vec3 rimDir = normalize(vec3(0.15, 0.45, -0.88));

    float ndlKey = max(dot(N, keyDir), 0.0);
    float ndlFill = max(dot(N, fillDir), 0.0);
    float ndlRim = max(dot(N, rimDir), 0.0);
    float hemi = N.y * 0.5 + 0.5;
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.2);

    // Blinn-Phong studio specular
    vec3 Hk = normalize(keyDir + V);
    float specKey = pow(max(dot(N, Hk), 0.0), mix(36.0, 54.0, uDark));

    // Soft crevice darkening on inner fin faces (simulates AO between 400 fins)
    float creviceAO = mix(0.68, 1.0, edgeMask) * mix(0.86, 1.0, 1.0 - broadFace * 0.22);

    // Pure Porcelain-Ivory (Light) vs Matte Brushed Titanium-Graphite (Dark)
    vec3 lightAlbedo = vec3(0.955, 0.946, 0.928) * (0.95 + vSeed * 0.07);
    vec3 darkAlbedo  = vec3(0.105, 0.115, 0.132) * (0.88 + vSeed * 0.22);
    vec3 albedo = mix(lightAlbedo, darkAlbedo, uDark);

    // Studio irradiance
    vec3 lightEnv = mix(vec3(0.66, 0.64, 0.61), vec3(1.02, 1.01, 0.99), hemi);
    vec3 darkEnv  = mix(vec3(0.08, 0.09, 0.11), vec3(0.32, 0.36, 0.44), hemi);
    vec3 env = mix(lightEnv, darkEnv, uDark);

    vec3 keyCol  = mix(vec3(1.18, 1.15, 1.10), vec3(0.96, 1.02, 1.12), uDark);
    vec3 fillCol = mix(vec3(0.44, 0.45, 0.48), vec3(0.24, 0.28, 0.36), uDark);
    vec3 rimCol  = mix(vec3(0.55, 0.54, 0.52), vec3(0.62, 0.68, 0.78), uDark);

    vec3 col = albedo * (env * 0.54 + keyCol * ndlKey * 0.78 + fillCol * ndlFill * 0.32) * creviceAO;

    // Specular + clean ceramic edge catchlight
    col += keyCol * specKey * mix(0.14, 0.26, uDark);
    col += rimCol * (fres * mix(0.14, 0.22, uDark) + ndlRim * mix(0.08, 0.12, uDark));
    col += mix(vec3(0.05), vec3(0.055, 0.068, 0.085), uDark) * edgeMask;

    // Subtle crisp pure-white glint only on assembly pen tip & hover ripple
    col += vec3(0.82, 0.88, 0.94) * (vTip * 0.35 + vPulse * 0.16);

    // Tone-map & gamma encode
    col = neutralTone(col * mix(1.08, 1.08, uDark));
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

    // Soft depth atmospheric fade so far back fins blend into studio paper
    float depthFade = smoothstep(-3.6, 1.8, vWorldPos.z);
    float alpha = mix(0.94, 0.98, depthFade);

    fragColor = vec4(col, alpha);
  }
  `;

  function buildUnitBox() {
    // 24 vertices (4 per face, flat normals for crisp architectural edges)
    const p = [
      // +X
       0.5,-0.5,-0.5,  0.5, 0.5,-0.5,  0.5, 0.5, 0.5,  0.5,-0.5, 0.5,
      // -X
      -0.5,-0.5, 0.5, -0.5, 0.5, 0.5, -0.5, 0.5,-0.5, -0.5,-0.5,-0.5,
      // +Y
      -0.5, 0.5,-0.5, -0.5, 0.5, 0.5,  0.5, 0.5, 0.5,  0.5, 0.5,-0.5,
      // -Y
      -0.5,-0.5, 0.5, -0.5,-0.5,-0.5,  0.5,-0.5,-0.5,  0.5,-0.5, 0.5,
      // +Z
      -0.5,-0.5, 0.5,  0.5,-0.5, 0.5,  0.5, 0.5, 0.5, -0.5, 0.5, 0.5,
      // -Z
       0.5,-0.5,-0.5, -0.5,-0.5,-0.5, -0.5, 0.5,-0.5,  0.5, 0.5,-0.5
    ];
    const n = [
       1,0,0,  1,0,0,  1,0,0,  1,0,0,
      -1,0,0, -1,0,0, -1,0,0, -1,0,0,
       0,1,0,  0,1,0,  0,1,0,  0,1,0,
       0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0,
       0,0,1,  0,0,1,  0,0,1,  0,0,1,
       0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1
    ];
    const idx = [];
    for (let f = 0; f < 6; f++) {
      const o = f * 4;
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    }
    return {
      positions: new Float32Array(p),
      normals: new Float32Array(n),
      indices: new Uint16Array(idx)
    };
  }

  function mat4Perspective(out, fovRad, aspect, near, far) {
    const f = 1 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = 2 * far * near * nf;
    return out;
  }

  function mat4LookAt(out, eye, target, up) {
    let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    let zl = Math.hypot(zx, zy, zz) || 1;
    zx /= zl; zy /= zl; zz /= zl;
    let xx = up[1] * zz - up[2] * zy;
    let xy = up[2] * zx - up[0] * zz;
    let xz = up[0] * zy - up[1] * zx;
    let xl = Math.hypot(xx, xy, xz) || 1;
    xx /= xl; xy /= xl; xz /= xl;
    const yx = zy * xz - zz * xy;
    const yy = zz * xx - zx * xz;
    const yz = zx * xy - zy * xx;
    out[0] = xx; out[1] = yx; out[2] = zx; out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy; out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  }

  function mat4Model(out, tx, ty, tz, rx, ry, rz) {
    const cx = Math.cos(rx), sx = Math.sin(rx);
    const cy = Math.cos(ry), sy = Math.sin(ry);
    const cz = Math.cos(rz), sz = Math.sin(rz);
    // Y * X * Z order (matches rhine-lock Stage.ts)
    out[0] = cy * cz + sy * sx * sz;
    out[1] = cx * sz;
    out[2] = cy * sx * sz - cz * sy;
    out[3] = 0;
    out[4] = cz * sy * sx - cy * sz;
    out[5] = cx * cz;
    out[6] = sy * sz + cy * cz * sx;
    out[7] = 0;
    out[8] = cx * sy;
    out[9] = -sx;
    out[10] = cy * cx;
    out[11] = 0;
    out[12] = tx;
    out[13] = ty;
    out[14] = tz;
    out[15] = 1;
    return out;
  }

  function compileShader(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  window.createRhineSculpture = function (canvas) {
    if (!canvas) return null;
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      powerPreference: "high-performance"
    });
    if (!gl) return null;

    const box = buildUnitBox();
    const instIdx = new Float32Array(FIN_COUNT);
    for (let i = 0; i < FIN_COUNT; i++) instIdx[i] = i;

    let prog = null;
    let vao = null;
    let uLoc = null;

    function initGLResources() {
      const vs = compileShader(gl, gl.VERTEX_SHADER, VS);
      const fs = compileShader(gl, gl.FRAGMENT_SHADER, FS);
      if (!vs || !fs) return false;

      prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

      vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      const posBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.bufferData(gl.ARRAY_BUFFER, box.positions, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

      const nrmBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, nrmBuf);
      gl.bufferData(gl.ARRAY_BUFFER, box.normals, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

      const idxAttrBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, idxAttrBuf);
      gl.bufferData(gl.ARRAY_BUFFER, instIdx, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(2, 1);

      const ebo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ebo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, box.indices, gl.STATIC_DRAW);
      gl.bindVertexArray(null);

      uLoc = {
        proj: gl.getUniformLocation(prog, "uProj"),
        view: gl.getUniformLocation(prog, "uView"),
        model: gl.getUniformLocation(prog, "uModel"),
        time: gl.getUniformLocation(prog, "uTime"),
        flow: gl.getUniformLocation(prog, "uFlow"),
        assemble: gl.getUniformLocation(prog, "uAssemble"),
        dark: gl.getUniformLocation(prog, "uDark"),
        camPos: gl.getUniformLocation(prog, "uCamPos"),
        pulseTime: gl.getUniformLocation(prog, "uPulseTime"),
        pulseOrigin: gl.getUniformLocation(prog, "uPulseOrigin")
      };

      // Static GL state configured once (instead of every frame)
      gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LESS);
      gl.disable(gl.CULL_FACE);
      return true;
    }

    if (!initGLResources()) return null;

    let width = 1, height = 1;
    let contextLost = false;
    function resize() {
      width = Math.max(1, window.innerWidth);
      height = Math.max(1, window.innerHeight);
      // Desktop: minimum 1.25x SSAA on 1080p (dpr=1) for crisp 400-fin edges without GPU bloat; cap at 2x
      const rawDpr = window.devicePixelRatio || 1;
      const dpr = width <= 768 ? Math.min(rawDpr, 1.5) : Math.min(Math.max(rawDpr, 1.25), 2);
      const pw = Math.floor(width * dpr);
      const ph = Math.floor(height * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
        gl.viewport(0, 0, pw, ph);
      }
    }
    resize();
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 80);
    }, { passive: true });

    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      contextLost = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    });
    canvas.addEventListener("webglcontextrestored", () => {
      if (!initGLResources()) return;
      contextLost = false;
      resize();
      lastNow = performance.now();
      if (!document.hidden && !rafId) rafId = requestAnimationFrame(frame);
    });

    // Pre-allocated typed arrays for zero per-frame GC allocations
    const projMat = new Float32Array(16);
    const viewMat = new Float32Array(16);
    const modelMat = new Float32Array(16);
    const camPosArr = new Float32Array(3);
    const lookTarget = [0.12, -0.02, 0];
    const upVec = [0, 1, 0];
    const trackedAnchors = [];

    function projectCurvePoint(t, out) {
      const s = Math.sin(t), c = Math.cos(t);
      const lx = 2.85 * c;
      const ly = 2.85 * 0.92 * s * c;
      const lz = 0.88 * s;
      // Model transform (column-major)
      const wx = modelMat[0] * lx + modelMat[4] * ly + modelMat[8] * lz + modelMat[12];
      const wy = modelMat[1] * lx + modelMat[5] * ly + modelMat[9] * lz + modelMat[13];
      const wz = modelMat[2] * lx + modelMat[6] * ly + modelMat[10] * lz + modelMat[14];
      // View transform
      const vx = viewMat[0] * wx + viewMat[4] * wy + viewMat[8] * wz + viewMat[12];
      const vy = viewMat[1] * wx + viewMat[5] * wy + viewMat[9] * wz + viewMat[13];
      const vz = viewMat[2] * wx + viewMat[6] * wy + viewMat[10] * wz + viewMat[14];
      // Perspective projection
      const cx = projMat[0] * vx + projMat[4] * vy + projMat[8] * vz + projMat[12];
      const cy = projMat[1] * vx + projMat[5] * vy + projMat[9] * vz + projMat[13];
      const cw = projMat[3] * vx + projMat[7] * vy + projMat[11] * vz + projMat[15];
      if (Math.abs(cw) < 1e-5) return false;
      out[0] = (cx / cw * 0.5 + 0.5) * width;
      out[1] = (0.5 - cy / cw * 0.5) * height;
      return true;
    }
    const tmpPt = new Float32Array(2);

    let time = 0;
    let flow = 0;
    let assemble = 0;
    let assembleStart = -1;
    let darkTarget = 0;
    let darkCur = 0;
    let pxTarget = 0, pyTarget = 0;
    let pxCur = 0, pyCur = 0;
    let pulseTime = -10;
    let pulseOrigin = 0.25;
    let paused = false;
    let lastNow = performance.now();
    let rafId = 0;

    function drawScene() {
      if (contextLost || !prog || !vao) return;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const aspect = width / height;
      const isPortrait = aspect < 1.0;
      mat4Perspective(projMat, (34 * Math.PI) / 180, aspect, 0.2, 48);

      // Adapt camera distance smoothly for narrow portrait phones so infinity lobes stay framed
      const baseDist = isPortrait ? 8.45 / Math.max(0.56, Math.min(1, aspect * 1.16)) : 8.45;
      camPosArr[0] = pxCur * 0.32;
      camPosArr[1] = 0.32 + pyCur * 0.2;
      camPosArr[2] = baseDist + (1 - assemble) * 1.45;

      lookTarget[0] = isPortrait ? 0 : 0.12;
      lookTarget[1] = isPortrait ? 0.15 : -0.02;
      mat4LookAt(viewMat, camPosArr, lookTarget, upVec);

      const offsetX = width > 1040 ? 0.08 : 0.0;
      const offsetY = isPortrait ? 0.35 : -0.05;
      const rx = ((17 + Math.sin(time * 0.14) * 3.2) * Math.PI) / 180;
      const ry = ((Math.sin(time * 0.09) * 10 - (1 - assemble) * 28) * Math.PI) / 180;
      const rz = (-3 * Math.PI) / 180;
      mat4Model(modelMat, offsetX, offsetY, 0, rx, ry, rz);

      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniformMatrix4fv(uLoc.proj, false, projMat);
      gl.uniformMatrix4fv(uLoc.view, false, viewMat);
      gl.uniformMatrix4fv(uLoc.model, false, modelMat);
      gl.uniform1f(uLoc.time, time);
      gl.uniform1f(uLoc.flow, flow);
      gl.uniform1f(uLoc.assemble, assemble);
      gl.uniform1f(uLoc.dark, darkCur);
      gl.uniform3fv(uLoc.camPos, camPosArr);
      gl.uniform1f(uLoc.pulseTime, pulseTime);
      gl.uniform1f(uLoc.pulseOrigin, pulseOrigin);

      gl.drawElementsInstanced(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0, FIN_COUNT);
      gl.bindVertexArray(null);

      // Update live 3D-locked DOM callout anchors only when integer pixels actually change
      if (trackedAnchors.length > 0 && width > 1040) {
        for (let i = 0; i < trackedAnchors.length; i++) {
          const item = trackedAnchors[i];
          if (projectCurvePoint(item.t, tmpPt)) {
            const rxPx = Math.round(tmpPt[0]);
            const ryPx = Math.round(tmpPt[1]);
            if (rxPx !== item.lx || ryPx !== item.ly) {
              item.lx = rxPx;
              item.ly = ryPx;
              item.el.style.transform = `translate3d(${rxPx}px, ${ryPx}px, 0)`;
            }
          }
        }
      }
    }

    function frame(now) {
      rafId = 0;
      if (document.hidden || contextLost) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      if (!paused) {
        time += dt;
        flow = (flow + dt * 1.8) % FIN_COUNT;

        if (assembleStart >= 0) {
          const p = Math.min(1, (time - assembleStart) / 1.45);
          assemble = 0.5 - 0.5 * Math.cos(Math.PI * p);
          if (p >= 1) {
            assemble = 1;
            assembleStart = -1;
          }
        }

        const k = 1 - Math.exp(-dt * 4.5);
        pxCur += (pxTarget - pxCur) * k;
        pyCur += (pyTarget - pyCur) * k;
        darkCur += (darkTarget - darkCur) * (1 - Math.exp(-dt * 12));

        // Skip GPU rendering while hidden behind boot curtain (assemble === 0) for locked 120fps opening
        if (assemble > 0 || assembleStart >= 0) {
          drawScene();
        }
      }

      rafId = requestAnimationFrame(frame);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !rafId) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(frame);
      }
    });

    rafId = requestAnimationFrame(frame);

    return {
      setDark(isDark, instant) {
        darkTarget = isDark ? 1 : 0;
        if (instant) {
          darkCur = darkTarget;
          if (assemble > 0 || assembleStart >= 0) drawScene();
        }
      },
      renderNow() {
        drawScene();
      },
      setParallax(nx, ny) {
        pxTarget = nx;
        pyTarget = ny;
      },
      setPaused(p) {
        paused = !!p;
      },
      resetAssemble() {
        assemble = 0;
        assembleStart = -1;
      },
      playAssemble() {
        assemble = 0;
        assembleStart = time;
      },
      triggerPulse(origin) {
        pulseTime = time;
        pulseOrigin = typeof origin === "number" ? origin : 0.25;
      },
      bindAnchor(el, curveAngleRad) {
        if (!el) return;
        trackedAnchors.push({ el, t: curveAngleRad, lx: NaN, ly: NaN });
      }
    };
  };
})();
