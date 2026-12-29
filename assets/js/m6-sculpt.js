/* ==========================================================================
   MUSIC6 — v5 hero sculpture
   Real-time WebGL2 rendering of the extruded M6 mark (bevelled slab).

   Geometry : assets/js/m6-sculpt-data.js  (built from the real path
              coordinates of assets/img/m6-mark-brand.svg by _src/make_m6_3d.py)
   Renderer : pure WebGL2, zero external dependencies, offline-safe.
   Fallback : if WebGL2 is unavailable the static SVG mark stays visible.
   ========================================================================== */
(function () {
  "use strict";

  var stage = document.getElementById("sculptStage");
  var canvas = document.getElementById("sculptCanvas");
  var data = window.M6_SCULPT_DATA;
  if (!stage || !canvas || !data || !data.M || !data.G) return;

  var gl = null;
  try {
    gl = canvas.getContext("webgl2", {
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
      depth: true,
      powerPreference: "high-performance"
    });
  } catch (e) {
    gl = null;
  }
  if (!gl) return;

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- decode mesh data ---------- */
  function b64bytes(b64) {
    var bin = atob(b64);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function decodeFloat(b64) { return new Float32Array(b64bytes(b64).buffer); }
  function decodeIndex(b64) { return new Uint16Array(b64bytes(b64).buffer); }

  var meshes = [];
  var fitPoints = [];
  ["M", "G"].forEach(function (key, mi) {
    var pos = decodeFloat(data[key].pos);
    var nrm = decodeFloat(data[key].nrm);
    var idx = decodeIndex(data[key].idx);
    meshes.push({ pos: pos, nrm: nrm, idx: idx, count: idx.length, mat: mi === 0 ? 0.0 : 1.0 });
    for (var i = 0; i < pos.length; i += 3) fitPoints.push(pos[i], pos[i + 1], pos[i + 2]);
  });

  /* ---------- shaders ---------- */
  var VERT = "#version 300 es\n" +
    "precision highp float;\n" +
    "in vec3 aPos; in vec3 aNrm;\n" +
    "uniform mat4 uModel; uniform mat4 uProj; uniform vec3 uCam;\n" +
    "out vec3 vWorld; out vec3 vNormal; out vec3 vLocal;\n" +
    "void main(){\n" +
    "  vec4 w = uModel * vec4(aPos, 1.0);\n" +
    "  vWorld = w.xyz; vLocal = aPos; vNormal = mat3(uModel) * aNrm;\n" +
    "  gl_Position = uProj * vec4(w.xyz - uCam, 1.0);\n" +
    "}";

  var FRAG = "#version 300 es\n" +
    "precision highp float;\n" +
    "in vec3 vWorld; in vec3 vNormal; in vec3 vLocal;\n" +
    "uniform vec3 uCam; uniform float uMat; uniform float uExposure;\n" +
    "out vec4 outColor;\n" +
    "vec3 s2l(vec3 c){ return pow(c, vec3(2.2)); }\n" +
    "void main(){\n" +
    "  vec3 N = normalize(vNormal);\n" +
    "  vec3 V = normalize(uCam - vWorld);\n" +
    "  float ndv = clamp(dot(N, V), 0.0, 1.0);\n" +
    "  vec3 keyDir  = normalize(vec3(-0.34, 0.66, 0.67));\n" +
    "  vec3 rimDir  = normalize(vec3(0.72, 0.36, -0.59));\n" +
    "  vec3 fillDir = normalize(vec3(-0.60, -0.42, 0.68));\n" +
    "  float dKey  = clamp(dot(N, keyDir), 0.0, 1.0);\n" +
    "  float dRim  = clamp(dot(N, rimDir), 0.0, 1.0);\n" +
    "  float dFill = clamp(dot(N, fillDir), 0.0, 1.0);\n" +
    "  vec3 hKey = normalize(keyDir + V);\n" +
    "  vec3 hRim = normalize(rimDir + V);\n" +
    "  vec3 keyCol  = vec3(1.00, 0.945, 0.87);\n" +
    "  vec3 rimCol  = vec3(0.80, 0.87, 1.00);\n" +
    "  vec3 fillCol = vec3(0.34, 0.46, 0.68);\n" +
    "  vec3 ambSky = vec3(0.105, 0.145, 0.225);\n" +
    "  vec3 ambGnd = vec3(0.030, 0.038, 0.058);\n" +
    "  vec3 ambient = mix(ambGnd, ambSky, N.y * 0.5 + 0.5);\n" +
    "  float gy = clamp(vLocal.y / 453.0, -1.0, 1.0) * 0.5 + 0.5;\n" +
    "  vec3 col;\n" +
    "  if (uMat < 0.5) {\n" +
    "    // M — matte brushed dark-navy titanium / slate\n" +
    "    vec3 base = s2l(vec3(0.086, 0.149, 0.247)) * mix(0.70, 1.30, gy);\n" +
    "    col = base * (ambient + keyCol * dKey * 0.98 + rimCol * dRim * 0.52 + fillCol * dFill * 0.11);\n" +
    "    // brushed-platinum edge: tight specular so only the bevels catch a crisp line\n" +
    "    float sp  = pow(clamp(dot(N, hKey), 0.0, 1.0), 96.0);\n" +
    "    float spR = pow(clamp(dot(N, hRim), 0.0, 1.0), 80.0);\n" +
    "    float spB = pow(clamp(dot(N, hKey), 0.0, 1.0), 14.0);\n" +
    "    vec3 specCol = vec3(0.91, 0.89, 0.855);\n" +
    "    col += specCol * (sp * 0.66 + spR * 0.46 + spB * 0.03);\n" +
    "    col += specCol * pow(1.0 - ndv, 6.0) * 0.028;\n" +
    "  } else {\n" +
    "    // 6 — matte deep champagne bronze\n" +
    "    vec3 base = mix(s2l(vec3(0.475, 0.372, 0.218)), s2l(vec3(0.71, 0.585, 0.365)), gy);\n" +
    "    col = base * (ambient * 1.05 + keyCol * dKey * 0.86 + rimCol * dRim * 0.34 + fillCol * dFill * 0.12);\n" +
    "    float sp  = pow(clamp(dot(N, hKey), 0.0, 1.0), 92.0);\n" +
    "    float spR = pow(clamp(dot(N, hRim), 0.0, 1.0), 60.0);\n" +
    "    float spB = pow(clamp(dot(N, hKey), 0.0, 1.0), 16.0);\n" +
    "    vec3 specCol = vec3(1.0, 0.92, 0.78);\n" +
    "    col += specCol * (sp * 0.46 + spR * 0.26 + spB * 0.022);\n" +
    "    col += base * pow(1.0 - ndv, 4.0) * 0.16;\n" +
    "  }\n" +
    "  col *= uExposure;\n" +
    "  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);\n" +
    "  outColor = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);\n" +
    "}";

  function compile(type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      throw new Error("shader: " + gl.getShaderInfoLog(sh));
    }
    return sh;
  }

  var program, uModel, uProj, uCam, uMat, uExposure;
  var vaoList = [];

  try {
    program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error("link: " + gl.getProgramInfoLog(program));
    }
    uModel = gl.getUniformLocation(program, "uModel");
    uProj = gl.getUniformLocation(program, "uProj");
    uCam = gl.getUniformLocation(program, "uCam");
    uMat = gl.getUniformLocation(program, "uMat");
    uExposure = gl.getUniformLocation(program, "uExposure");

    meshes.forEach(function (m) {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var pb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      gl.bufferData(gl.ARRAY_BUFFER, m.pos, gl.STATIC_DRAW);
      var locPos = gl.getAttribLocation(program, "aPos");
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 3, gl.FLOAT, false, 0, 0);
      var nb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, nb);
      gl.bufferData(gl.ARRAY_BUFFER, m.nrm, gl.STATIC_DRAW);
      var locNrm = gl.getAttribLocation(program, "aNrm");
      gl.enableVertexAttribArray(locNrm);
      gl.vertexAttribPointer(locNrm, 3, gl.FLOAT, false, 0, 0);
      var ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      vaoList.push({ vao: vao, count: m.count, mat: m.mat });
    });
  } catch (err) {
    if (window.console && console.warn) console.warn("M6 sculpt init failed:", err.message);
    return;
  }

  /* ---------- camera / pose ---------- */
  var FOV = 22 * Math.PI / 180;
  var BASE_YAW = -13 * Math.PI / 180;     // 6 side eased toward the viewer
  var BASE_PITCH = 5.5 * Math.PI / 180;   // slight look-down, top edges catch light
  var SWAY_YAW = 12 * Math.PI / 180;
  var SWAY_PITCH = 3.2 * Math.PI / 180;
  var MARGIN = 0.985;                     // NDC fill of the widest sway + parallax pose

  var cssW = 1, cssH = 1, dpr = 1;
  var proj = new Float32Array(16);
  var camDist = 3200, offX = 0, offY = 0;
  var yaw = BASE_YAW, pitch = BASE_PITCH;
  var pTargetX = 0, pTargetY = 0, pX = 0, pY = 0;
  var frozen = false, drawnOnce = false;

  function rotMatrix(yawRad, pitchRad) {
    var cy = Math.cos(yawRad), sy = Math.sin(yawRad);
    var cx = Math.cos(pitchRad), sx = Math.sin(pitchRad);
    return [cy, 0, -sy,  sy * sx, cx, cy * sx,  sy * cx, -sx, cy * cx];
  }

  function fitCamera() {
    var aspect = cssW / cssH;
    var f = 1 / Math.tan(FOV / 2);
    var fx = f / aspect, fy = f;
    var poses = [];
    var maxYaw = SWAY_YAW + 6 * Math.PI / 180;
    var maxPitch = SWAY_PITCH + 4 * Math.PI / 180;
    for (var iy = -1; iy <= 1; iy++) {
      for (var ip = -1; ip <= 1; ip++) {
        poses.push([BASE_YAW + iy * maxYaw, BASE_PITCH + ip * maxPitch]);
      }
    }
    poses.push([0, 0]);
    var n = fitPoints.length;
    var d = 3200, ox = 0, oy = 0;
    for (var iter = 0; iter < 8; iter++) {
      var maxX = 0, maxY = 0;
      var baseMinX = 1e9, baseMaxX = -1e9, baseMinY = 1e9, baseMaxY = -1e9;
      for (var p = 0; p < poses.length; p++) {
        var R = rotMatrix(poses[p][0], poses[p][1]);
        for (var i = 0; i < n; i += 3) {
          var px = fitPoints[i], py = fitPoints[i + 1], pz = fitPoints[i + 2];
          var x = R[0] * px + R[3] * py + R[6] * pz + ox;
          var y = R[1] * px + R[4] * py + R[7] * pz + oy;
          var z = R[2] * px + R[5] * py + R[8] * pz;
          var inv = 1 / (d - z);
          var nx = x * fx * inv, ny = y * fy * inv;
          if (Math.abs(nx) > maxX) maxX = Math.abs(nx);
          if (Math.abs(ny) > maxY) maxY = Math.abs(ny);
          if (p === poses.length - 1) {
            if (nx < baseMinX) baseMinX = nx;
            if (nx > baseMaxX) baseMaxX = nx;
            if (ny < baseMinY) baseMinY = ny;
            if (ny > baseMaxY) baseMaxY = ny;
          }
        }
      }
      var k = Math.max(maxX, maxY);
      if (k <= 0) break;
      var grow = k / MARGIN;            // >1 : needs to shrink -> move camera back
      // NDC spans are ~proportional to 1/d, so scale d directly (small steps keep it stable)
      d *= Math.pow(grow, 0.9);
      // re-centre the base pose inside the frame
      var cx = (baseMinX + baseMaxX) / 2, cy = (baseMinY + baseMaxY) / 2;
      ox -= cx * (d - 0) / fx * 0.9;
      oy -= cy * (d - 0) / fy * 0.9;
    }
    camDist = d; offX = ox; offY = oy;
    var near = Math.max(10, d - 1200), far = d + 1200;
    var nf = 1 / (near - far);
    proj = new Float32Array([
      fx, 0, 0, 0,
      0, fy, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, 2 * far * near * nf, 0
    ]);
  }

  function modelMatrix() {
    var R = rotMatrix(yaw, pitch);
    return new Float32Array([
      R[0], R[1], R[2], 0,
      R[3], R[4], R[5], 0,
      R[6], R[7], R[8], 0,
      offX, offY, 0, 1
    ]);
  }

  function resize() {
    var rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssW = rect.width; cssH = rect.height;
    var w = Math.round(cssW * dpr), h = Math.round(cssH * dpr);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w; canvas.height = h;
    }
    fitCamera();
    return true;
  }

  function render() {
    if (canvas.width < 2 || canvas.height < 2) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.BLEND);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(program);
    gl.uniformMatrix4fv(uModel, false, modelMatrix());
    gl.uniformMatrix4fv(uProj, false, proj);
    gl.uniform3f(uCam, 0, 0, camDist);
    gl.uniform1f(uExposure, 1.18);
    for (var i = 0; i < vaoList.length; i++) {
      var v = vaoList[i];
      gl.uniform1f(uMat, v.mat);
      gl.bindVertexArray(v.vao);
      gl.drawElements(gl.TRIANGLES, v.count, gl.UNSIGNED_SHORT, 0);
    }
    gl.bindVertexArray(null);
    drawnOnce = true;
  }

  /* ---------- run loop ---------- */
  var raf = 0, t0 = 0, visible = true, pageVisible = !document.hidden;

  function canAnimate() { return !reduceMotion && !frozen; }

  function loop(now) {
    raf = 0;
    if (!t0) t0 = now;
    var t = (now - t0) / 1000;
    if (canAnimate()) {
      var swayY = SWAY_YAW * Math.sin(t * (2 * Math.PI / 21));
      var swayP = SWAY_PITCH * Math.sin(t * (2 * Math.PI / 26) + 0.9);
      pTargetX += (pX - pTargetX) * 0.09;
      pTargetY += (pY - pTargetY) * 0.09;
      var tYaw = BASE_YAW + swayY + pTargetX * (6 * Math.PI / 180);
      var tPitch = BASE_PITCH + swayP - pTargetY * (4 * Math.PI / 180);
      yaw += (tYaw - yaw) * 0.085;
      pitch += (tPitch - pitch) * 0.085;
    } else {
      yaw = BASE_YAW; pitch = BASE_PITCH;
    }
    render();
    if (canAnimate() && visible && pageVisible && !raf) {
      raf = window.requestAnimationFrame(loop);
    }
  }

  function kick() {
    if (raf) return;
    if (visible && pageVisible) raf = window.requestAnimationFrame(loop);
    else if (!drawnOnce) render();
  }

  function init() {
    resize();
    render();
    stage.classList.add("is-live");
    kick();
  }

  if ("ResizeObserver" in window) {
    var ro = new ResizeObserver(function () {
      if (resize()) {
        if (!canAnimate()) render();
        kick();
      }
    });
    ro.observe(stage);
  }
  window.addEventListener("resize", function () {
    if (resize()) { if (!canAnimate()) render(); kick(); }
  });
  window.addEventListener("orientationchange", function () {
    window.setTimeout(function () { if (resize()) { if (!canAnimate()) render(); kick(); } }, 220);
  });

  var hero = document.querySelector(".hero") || stage;
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) kick();
    }, { threshold: 0.02 });
    io.observe(hero);
  }
  document.addEventListener("visibilitychange", function () {
    pageVisible = !document.hidden;
    if (pageVisible) kick();
  });

  /* pointer parallax (desktop, animated only) */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      pX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      pY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    }, { passive: true });
    hero.addEventListener("pointerleave", function () { pX = 0; pY = 0; });
  }

  /* context loss -> static SVG fallback */
  canvas.addEventListener("webglcontextlost", function (e) {
    e.preventDefault();
    stage.classList.remove("is-live");
    if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
  });

  /* small hook for verification / screenshots */
  window.M6SCULPT = {
    ready: true,
    pose: function (yawDeg, pitchDeg) {
      frozen = true;
      if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
      yaw = yawDeg * Math.PI / 180;
      pitch = pitchDeg * Math.PI / 180;
      render();
    },
    resume: function () {
      frozen = false;
      t0 = 0;
      kick();
    },
    bounds: function () {
      var aspect = cssW / cssH;
      var f = 1 / Math.tan(FOV / 2);
      var fx = f / aspect, fy = f;
      var R = rotMatrix(yaw, pitch);
      var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
      for (var i = 0; i < fitPoints.length; i += 3) {
        var px = fitPoints[i], py = fitPoints[i + 1], pz = fitPoints[i + 2];
        var x = R[0] * px + R[3] * py + R[6] * pz + offX;
        var y = R[1] * px + R[4] * py + R[7] * pz + offY;
        var z = R[2] * px + R[5] * py + R[8] * pz;
        var inv = 1 / (camDist - z);
        var nx = x * fx * inv, ny = y * fy * inv;
        if (nx < minX) minX = nx;
        if (nx > maxX) maxX = nx;
        if (ny < minY) minY = ny;
        if (ny > maxY) maxY = ny;
      }
      // NDC -> CSS px inside the stage box
      var pxW = cssW / 2, pxH = cssH / 2;
      return {
        ndc: [minX, maxX, minY, maxY],
        px: {
          x: Math.round((minX + 1) * pxW), y: Math.round((1 - maxY) * pxH),
          w: Math.round((maxX - minX) * pxW), h: Math.round((maxY - minY) * pxH)
        }
      };
    },
    info: function () {
      return {
        camDist: camDist, offX: offX, offY: offY,
        cssW: cssW, cssH: cssH, dpr: dpr,
        canvasW: canvas.width, canvasH: canvas.height,
        yawDeg: yaw * 180 / Math.PI, pitchDeg: pitch * 180 / Math.PI,
        baseYaw: BASE_YAW * 180 / Math.PI, basePitch: BASE_PITCH * 180 / Math.PI,
        reduceMotion: reduceMotion, live: stage.classList.contains("is-live"),
        renderer: (function () {
          var ext = gl.getExtension("WEBGL_debug_renderer_info");
          return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER);
        })()
      };
    }
  };

  init();
})();
