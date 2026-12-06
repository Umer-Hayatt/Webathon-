"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { Play, Search, Camera, Loader2 } from "lucide-react";
import { checkTeethPhoto } from "@/app/smile-actions";
import { Button, buttonVariants } from "@/components/ui/button";

// What each treatment changes, and how it is explained to the patient.
export const VISUALS = {
  "Teeth Whitening": { fx: { whiten: 1 }, before: "Stained, yellow teeth", after: "Several shades whiter in one visit" },
  Braces: { fx: { align: 1 }, before: "Crooked, overlapping teeth", after: "Straight teeth. Brackets are worn for 12–24 months" },
  "Dental Implant": { fx: { implant: 1 }, before: "A gap from a missing tooth", after: "A titanium post in the jaw holds a natural-looking crown" },
  "Veneers (per tooth)": { fx: { veneers: 1 }, before: "Short, worn, dull front teeth", after: "Thin porcelain shells give even, bright front teeth" },
  Crown: { fx: { crown: 1 }, before: "A broken, discoloured tooth", after: "A crown restores its full shape and colour" },
  "Root Canal": { fx: { canal: 1 }, before: "An infected tooth (red: infection at the root)", after: "Infection cleaned out and the tooth sealed" },
  "Gum Treatment": { fx: { gum: 1 }, before: "Red, swollen, bleeding gums", after: "Healthy pink gums" },
  "Full Smile Makeover": {
    fx: { whiten: 1, align: 1, implant: 1, veneers: 1, gum: 1 },
    before: "Several problems together",
    after: "Straighter, whiter teeth with no gaps and healthy gums",
  },
};
export const VISUAL_NAMES = Object.keys(VISUALS);

const ANGLES = [0.13, 0.39, 0.66, 0.93, 1.2, 1.47, 1.74]; // centre → back molar
const TYPES = [
  { w: 1.25, h: 1.05, d: 0.6 }, // central incisor
  { w: 1.05, h: 0.98, d: 0.6 }, // lateral incisor
  { w: 1.1, h: 1.08, d: 0.85 }, // canine
  { w: 1.15, h: 0.88, d: 1.0 }, // premolars
  { w: 1.15, h: 0.86, d: 1.0 },
  { w: 1.45, h: 0.8, d: 1.25 }, // molars
  { w: 1.4, h: 0.78, d: 1.2 },
];
const RX = 2.7, RZ = 2.5, GAP = 0.5;
const C = {
  normal: new THREE.Color(0xf1ead8),
  white: new THREE.Color(0xfbfaf6),
  yellow: new THREE.Color(0xd9c48a),
  dull: new THREE.Color(0xcdbb8e),
  broken: new THREE.Color(0x9a8160),
  infected: new THREE.Color(0x7a5a3c),
  gumBad: new THREE.Color(0xb63a48),
  gumGood: new THREE.Color(0xe5949d),
};
const lerp = (a, b, t) => a + (b - a) * t;

function buildScene(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  el.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 1.4, 8.2);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 4.5;
  controls.maxDistance = 13;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9a8f88, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 5, 6);
  scene.add(key);

  const toothGeo = new THREE.CapsuleGeometry(0.3, 0.42, 8, 16);
  const bracketGeo = new THREE.BoxGeometry(0.15, 0.15, 0.07);
  const metal = new THREE.MeshStandardMaterial({ color: 0xb8c0c8, metalness: 0.9, roughness: 0.25, transparent: true });
  const teeth = [];
  const gums = [];
  const wires = [];

  for (const upper of [true, false]) {
    const yc = upper ? GAP : -GAP;
    const sign = upper ? 1 : -1;
    // gum: a tube following the arch
    const pts = [];
    for (let a = -1.9; a <= 1.9001; a += 0.1) pts.push(new THREE.Vector3(RX * Math.sin(a), yc + sign * 0.5, RZ * Math.cos(a) - 0.05));
    const gumMat = new THREE.MeshStandardMaterial({ color: C.gumGood, roughness: 0.55 });
    const gum = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.4, 14), gumMat);
    gum.scale.set(1, 1, 1);
    scene.add(gum);
    gums.push(gum);

    const wirePts = [];
    for (const s of [-1, 1]) {
      ANGLES.forEach((base, k) => {
        const a = s * base;
        const mat = new THREE.MeshStandardMaterial({ color: C.normal, roughness: 0.32 });
        const mesh = new THREE.Mesh(toothGeo, mat);
        scene.add(mesh);
        const bracket = new THREE.Mesh(bracketGeo, metal);
        scene.add(bracket);
        const t = { mesh, bracket, upper, s, k, a, yc, sign, type: TYPES[k] };
        if (upper && s === 1 && k === 3) {
          // titanium implant post under the missing tooth
          t.post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.6, 12), new THREE.MeshStandardMaterial({ color: 0x8d969e, metalness: 0.8, roughness: 0.3 }));
          t.post.position.set(RX * Math.sin(a), yc + 0.65, RZ * Math.cos(a));
          scene.add(t.post);
        }
        if (!upper && s === 1 && k === 5) {
          t.infection = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff0000, emissiveIntensity: 1.2, transparent: true }));
          t.infection.position.set(RX * Math.sin(a), yc - 0.55, RZ * Math.cos(a));
          scene.add(t.infection);
        }
        teeth.push(t);
        if (k < 5) wirePts.push({ s, a });
      });
    }
    wirePts.sort((p, q) => p.s * p.a - q.s * q.a);
    wires.push({ upper, yc });
  }

  // braces wires, rebuilt from bracket positions each update
  const wireMeshes = wires.map(() => {
    const m = new THREE.Mesh(new THREE.BufferGeometry(), metal);
    scene.add(m);
    return m;
  });

  function apply(fx, p) {
    const crooked = fx.align ? 1 - p : 0;
    const bracketOpacity = fx.align ? Math.max(0, Math.sin(p * Math.PI) * 1.6 - 0.15) : 0;
    const bracketsByArch = [[], []];
    for (const t of teeth) {
      const { mesh, upper, s, k, a, yc, sign, type } = t;
      const seed = k * 2.3 + s * 1.7 + (upper ? 0 : 0.9);
      const out = crooked * 0.3 * Math.sin(seed);
      const nx = Math.sin(a), nz = Math.cos(a);
      let hs = 1;
      const front = upper && k < 3;
      if (fx.veneers && front) hs = lerp(0.76, 1, p);
      const isCrown = !upper && s === -1 && k === 4;
      const isCanal = !upper && s === 1 && k === 5;
      const isGap = upper && s === 1 && k === 3;
      if (fx.crown && isCrown) hs = lerp(0.55, 1, p);
      const h = type.h * hs;
      const x = RX * nx + nx * out, z = RZ * nz + nz * out;
      const y = yc - sign * (type.h - h) * 0.5 * 1.15; // shorten from the biting edge, keep root at the gum
      mesh.position.set(x, y, z);
      mesh.rotation.set(0, a + crooked * 0.45 * Math.sin(seed * 1.3), crooked * 0.16 * Math.cos(seed * 2));
      let grow = 1;
      if (fx.implant && isGap) grow = p < 0.35 ? 0 : (p - 0.35) / 0.65;
      mesh.scale.set(type.w * grow, h * grow, type.d * grow);
      mesh.visible = grow > 0.01;
      if (t.post) t.post.visible = !!fx.implant;

      let from = C.normal, to = C.normal;
      if (fx.whiten) { from = C.yellow; to = C.white; }
      if (fx.veneers && front) { from = C.dull; to = C.white; }
      if (fx.crown && isCrown) { from = C.broken; to = C.normal; }
      if (fx.canal && isCanal) { from = C.infected; to = C.normal; }
      mesh.material.color.copy(from).lerp(to, p);
      if (t.infection) {
        t.infection.visible = !!fx.canal && p < 0.98;
        t.infection.material.opacity = (1 - p) * 0.9;
      }

      const b = t.bracket;
      b.visible = bracketOpacity > 0.01 && k < 5 && mesh.visible;
      b.material.opacity = Math.min(1, bracketOpacity);
      const r = type.d * 0.22 + 0.04;
      b.position.set(x + nx * r, yc - sign * 0.05, z + nz * r);
      b.rotation.set(0, mesh.rotation.y, 0);
      if (b.visible) bracketsByArch[upper ? 0 : 1].push({ key: s * a, v: b.position.clone().add(new THREE.Vector3(nx * 0.04, 0, nz * 0.04)) });
    }
    wireMeshes.forEach((m, i) => {
      const list = bracketsByArch[i].sort((p, q) => p.key - q.key).map((o) => o.v);
      m.visible = list.length > 2;
      if (m.visible) {
        m.geometry.dispose();
        m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(list), 64, 0.025, 6);
      }
    });
    const gumColor = fx.gum ? C.gumBad.clone().lerp(C.gumGood, p) : C.gumGood;
    gums.forEach((g) => {
      g.material.color.copy(gumColor);
      const swell = fx.gum ? lerp(1.18, 1, p) : 1;
      g.scale.set(1, swell, 1);
      g.position.y = 0;
    });
  }

  let raf;
  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();
  const loop = () => {
    controls.update();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  loop();

  return {
    apply,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose?.();
      });
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

export function SmileVisualizer({ initialTreatment = "Full Smile Makeover" }) {
  const box = useRef(null);
  const api = useRef(null);
  const anim = useRef(null);
  const [treatment, setTreatment] = useState(VISUALS[initialTreatment] ? initialTreatment : "Full Smile Makeover");
  const [p, setP] = useState(0);

  useEffect(() => {
    api.current = buildScene(box.current);
    return () => api.current?.dispose();
  }, []);

  useEffect(() => {
    api.current?.apply(VISUALS[treatment].fx, p);
  }, [treatment, p]);

  const play = () => {
    cancelAnimationFrame(anim.current);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 2600);
      setP(t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
      if (t < 1) anim.current = requestAnimationFrame(step);
    };
    anim.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(anim.current), []);

  const v = VISUALS[treatment];
  const stage = p < 0.15 ? "Before" : p > 0.85 ? "After" : "During treatment";

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="relative overflow-hidden rounded-2xl border bg-gradient-to-b from-white to-[#eef3f4]">
        <div ref={box} className="h-[460px] w-full cursor-grab active:cursor-grabbing" />
        <span className="absolute left-4 top-4 rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background">{stage}</span>
        <span className="absolute bottom-3 right-4 text-xs text-muted-foreground">Drag to rotate · scroll to zoom</span>
      </div>

      <div className="space-y-5 rounded-2xl border bg-card p-6">
        <PhotoCheck onPick={(t) => { setTreatment(t); setP(0); setTimeout(play, 300); }} />
        <div>
          <div className="mb-2 text-sm font-medium">Treatment</div>
          <div className="flex flex-wrap gap-1.5">
            {VISUAL_NAMES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => { setTreatment(t); setP(0); }}
                className={`rounded-full border px-3 py-1 text-xs transition ${t === treatment ? "border-primary bg-primary text-primary-foreground" : "hover:bg-muted"}`}
              >
                {t.replace(" (per tooth)", "")}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1 flex justify-between text-xs text-muted-foreground"><span>Before</span><span>After</span></div>
          <input type="range" min={0} max={100} value={Math.round(p * 100)} onChange={(e) => setP(e.target.value / 100)} className="w-full accent-[var(--primary)]" aria-label="Before to after" />
          <Button type="button" variant="outline" className="mt-3 w-full" onClick={play}><Play /> Play the treatment</Button>
        </div>

        <div className="space-y-2 text-sm">
          <p><b>Before:</b> {v.before}</p>
          <p><b>After:</b> {v.after}</p>
        </div>

        <Link href={`/clinics?treatment=${encodeURIComponent(treatment)}`} className={buttonVariants({ className: "w-full" })}>
          <Search /> Find clinics for {treatment.replace(" (per tooth)", "")}
        </Link>
        <p className="text-xs text-muted-foreground">An illustration of what the treatment does, not a prediction of your own result.</p>
      </div>
    </div>
  );
}

// Resize in the browser so the upload stays small (~100–200 KB).
function toJpegB64(file, max = 900) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function PhotoCheck({ onPick }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(null);
  const [res, setRes] = useState(null);
  const [lang, setLang] = useState("en");

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusy(true);
    setRes(null);
    try {
      const dataUrl = await toJpegB64(file);
      setPreview(dataUrl);
      const r = await checkTeethPhoto(dataUrl.split(",")[1], lang);
      setRes(r);
      if (r.findings?.[0]) onPick(r.findings[0].treatment);
    } catch {
      setRes({ error: "That file isn't a photo we can read." });
    }
    setBusy(false);
  };

  const conf = { high: "bg-primary/15 text-primary", medium: "bg-amber-100 text-amber-800", low: "bg-muted text-muted-foreground" };

  return (
    <div className="rounded-xl border border-dashed p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="text-sm font-medium">Check my teeth from a photo</div>
        <select value={lang} onChange={(e) => setLang(e.target.value)} className="rounded-md border bg-background px-1.5 py-0.5 text-xs" aria-label="Answer language">
          <option value="en">English</option>
          <option value="ur">اردو</option>
        </select>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">Smile wide in good light. The photo is checked and not saved.</p>
      <input ref={input} type="file" accept="image/*" capture="user" className="hidden" onChange={onFile} />
      <Button type="button" className="mt-3 w-full" disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <><Loader2 className="animate-spin" /> Checking…</> : <><Camera /> Take or upload a photo</>}
      </Button>

      {preview && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={preview} alt="Your photo" className="mt-3 h-28 w-full rounded-lg object-cover" />
      )}
      {res?.error && <p className="mt-3 text-sm text-destructive">{res.error}</p>}
      {res?.retake && <p className="mt-3 text-sm">📷 {res.retakeTip || "Please retake the photo: smile wide in good light."}</p>}
      {res && !res.error && !res.retake && (
        <div className="mt-3 space-y-2" dir={lang === "ur" ? "rtl" : "ltr"}>
          {res.findings.length === 0 && <p className="text-sm">No clear problem visible. A dentist check-up is still a good idea.</p>}
          {res.findings.map((f) => (
            <button key={f.problem} type="button" onClick={() => onPick(f.treatment)} className="block w-full rounded-lg border p-2 text-start text-sm hover:bg-muted">
              <div className="flex items-center justify-between gap-2" dir="ltr">
                <b>{f.problem}</b>
                <span className={`rounded-full px-2 py-0.5 text-[10px] ${conf[f.confidence] || conf.low}`}>{f.confidence}</span>
              </div>
              <div className="text-xs text-muted-foreground">{f.reason}</div>
              <div className="mt-1 text-xs text-primary" dir="ltr">→ {f.treatment.replace(" (per tooth)", "")}</div>
            </button>
          ))}
          {res.summary && <p className="text-xs text-muted-foreground">{res.summary}</p>}
          <p className="text-[11px] text-muted-foreground" dir="ltr">AI suggestion, not a diagnosis. A dentist will confirm.</p>
        </div>
      )}
    </div>
  );
}
