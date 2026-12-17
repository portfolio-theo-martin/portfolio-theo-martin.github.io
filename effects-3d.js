/* =========================================================
   EFFETS 3D & ANIMATIONS
   À charger avec : <script type="module" src="effects-3d.js"></script>
   (après script.js). Ne modifie aucun projet ni texte.
   ========================================================= */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
}

/* ---------- 1. Scène 3D du hero (Three.js) ---------- */
function initHeroScene() {
    const hero = document.querySelector(".hero");
    if (!hero || reduceMotion) return;

    const canvas = document.createElement("canvas");
    canvas.className = "hero-3d-canvas";
    canvas.setAttribute("aria-hidden", "true");
    hero.prepend(canvas);

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) {
        canvas.remove();
        return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 14);

    const ORANGE = 0xf08936, CREAM = 0xf4ece8, LILAC = 0xa7a8c0;

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const key = new THREE.PointLight(ORANGE, 60, 40);
    key.position.set(6, 5, 8);
    scene.add(key);
    const rim = new THREE.PointLight(LILAC, 50, 40);
    rim.position.set(-7, -4, 6);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    const isSmall = window.innerWidth < 900;

    // Formes principales
    const shapes = [];
    // Formes en fil de fer : arêtes (traits) + petits points sur les sommets
    function addShape(geo, color, opacity, pos, scale, speed) {
        const obj = new THREE.Group();
        obj.add(new THREE.LineSegments(
            new THREE.WireframeGeometry(geo),
            new THREE.LineBasicMaterial({ color, transparent: true, opacity })
        ));
        obj.add(new THREE.Points(geo, new THREE.PointsMaterial({
            color, size: 0.1, transparent: true, opacity: Math.min(1, opacity + 0.3), depthWrite: false
        })));
        obj.position.set(...pos);
        obj.scale.setScalar(scale);
        obj.userData = { base: new THREE.Vector3(...pos), speed, phase: Math.random() * Math.PI * 2 };
        group.add(obj);
        shapes.push(obj);
        return obj;
    }

    const spread = isSmall ? 0.55 : 1;
    addShape(new THREE.TorusKnotGeometry(1, 0.32, 90, 10), ORANGE, 0.6, [-6.2 * spread, 2.4, -1], isSmall ? 0.7 : 1, 0.35);
    addShape(new THREE.IcosahedronGeometry(1.6, 1), LILAC, 0.55, [6.4 * spread, -1.8, -2], 1, 0.25);
    addShape(new THREE.TorusGeometry(1.1, 0.3, 10, 28), CREAM, 0.55, [5.2 * spread, 3.2, 0], 1, 0.5);
    addShape(new THREE.OctahedronGeometry(1, 1), CREAM, 0.5, [-5.4 * spread, -3, 1], 1, 0.6);
    addShape(new THREE.SphereGeometry(0.6, 12, 8), ORANGE, 0.65, [2.6, -4, 2], 1, 0.8);
    addShape(new THREE.DodecahedronGeometry(2.6, 0), ORANGE, 0.35, [0, 0, -7], 1, 0.12);

    // Champ de particules
    const count = isSmall ? 350 : 900;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 40;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 20 - 4;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
        color: CREAM, size: 0.06, transparent: true, opacity: 0.7, depthWrite: false
    }));
    scene.add(particles);

    // Souris / scroll
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener("pointermove", (e) => {
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    function resize() {
        const w = hero.clientWidth, h = hero.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);

    // Pause quand le hero n'est plus visible
    let visible = true;
    new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) loop();
    }).observe(hero);

    const clock = new THREE.Clock();
    let running = false;
    function loop() {
        if (running) return;
        running = true;
        (function frame() {
            if (!visible || document.hidden) { running = false; return; }
            const t = clock.getElapsedTime();
            mouse.x += (mouse.tx - mouse.x) * 0.05;
            mouse.y += (mouse.ty - mouse.y) * 0.05;

            const scrollRatio = Math.min(window.scrollY / hero.clientHeight, 1);

            shapes.forEach((m) => {
                const { base, speed, phase } = m.userData;
                m.rotation.x += 0.004 * speed * 2;
                m.rotation.y += 0.006 * speed * 2;
                m.position.y = base.y + Math.sin(t * speed + phase) * 0.4;
                m.position.x = base.x + Math.cos(t * speed * 0.7 + phase) * 0.25;
            });

            group.rotation.y = mouse.x * 0.25;
            group.rotation.x = mouse.y * 0.15;
            particles.rotation.y = t * 0.02 + mouse.x * 0.08;
            particles.rotation.x = mouse.y * 0.05;

            camera.position.z = 14 + scrollRatio * 6;
            camera.position.y = -scrollRatio * 2;

            renderer.render(scene, camera);
            requestAnimationFrame(frame);
        })();
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) loop(); });

    loop();
    requestAnimationFrame(() => canvas.classList.add("is-ready"));
}

/* ---------- 1 bis. Fond 3D filaire (galerie + pages projets) ----------
   Formes en "fil de fer" (traits + points aux sommets), dans l'esprit
   de la sphère filaire du hero. */
function createWireScene(host, { fixed = false, density = 1 } = {}) {
    if (!host || reduceMotion) return;

    const canvas = document.createElement("canvas");
    canvas.className = "wire-3d-canvas" + (fixed ? " is-fixed" : "");
    canvas.setAttribute("aria-hidden", "true");
    host.prepend(canvas);

    let renderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch (e) {
        canvas.remove();
        return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    camera.position.set(0, 0, 16);
    const group = new THREE.Group();
    scene.add(group);

    const COLORS = [0xf08936, 0x31535b, 0xa7a8c0];
    const isSmall = window.innerWidth < 900;

    // Une forme filaire = arêtes (traits) + petits points sur les sommets
    function wireShape(geometry, color, opacity) {
        const obj = new THREE.Group();
        const lines = new THREE.LineSegments(
            new THREE.WireframeGeometry(geometry),
            new THREE.LineBasicMaterial({ color, transparent: true, opacity })
        );
        const dots = new THREE.Points(
            geometry,
            new THREE.PointsMaterial({ color, size: 0.09, transparent: true, opacity: Math.min(1, opacity + 0.25), depthWrite: false })
        );
        obj.add(lines, dots);
        return obj;
    }

    const geometries = [
        () => new THREE.IcosahedronGeometry(1.6, 1),
        () => new THREE.DodecahedronGeometry(1.4, 0),
        () => new THREE.OctahedronGeometry(1.4, 1),
        () => new THREE.TorusGeometry(1.2, 0.4, 10, 22),
        () => new THREE.IcosahedronGeometry(1.2, 0),
        () => new THREE.TorusKnotGeometry(0.9, 0.28, 64, 8),
        () => new THREE.SphereGeometry(1.3, 14, 10)
    ];

    const total = Math.round((isSmall ? 5 : 9) * density);
    const shapes = [];
    for (let i = 0; i < total; i++) {
        const geo = geometries[i % geometries.length]();
        const color = COLORS[i % COLORS.length];
        const mesh = wireShape(geo, color, color === 0xa7a8c0 ? 0.55 : 0.4);
        // On répartit les formes sur les bords, en laissant le centre plus libre
        const side = i % 2 === 0 ? -1 : 1;
        const x = side * (isSmall ? 3 + Math.random() * 2 : 6 + Math.random() * 5);
        const y = (i / Math.max(1, total - 1) - 0.5) * 14 + (Math.random() - 0.5) * 2;
        const z = -2 - Math.random() * 6;
        mesh.position.set(x, y, z);
        mesh.scale.setScalar(0.7 + Math.random() * 0.8);
        mesh.userData = {
            base: mesh.position.clone(),
            speed: 0.2 + Math.random() * 0.4,
            phase: Math.random() * Math.PI * 2,
            spin: new THREE.Vector3((Math.random() - 0.5) * 0.01, (Math.random() - 0.5) * 0.012, 0)
        };
        group.add(mesh);
        shapes.push(mesh);
    }

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    window.addEventListener("pointermove", (e) => {
        mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    }, { passive: true });

    function resize() {
        const w = fixed ? window.innerWidth : host.clientWidth;
        const h = fixed ? window.innerHeight : host.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }
    resize();
    window.addEventListener("resize", resize);
    if ("ResizeObserver" in window && !fixed) new ResizeObserver(resize).observe(host);

    let visible = true;
    if (!fixed) {
        new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (visible) loop();
        }).observe(host);
    }

    const clock = new THREE.Clock();
    let running = false;
    function loop() {
        if (running) return;
        running = true;
        (function frame() {
            if (!visible || document.hidden) { running = false; return; }
            const t = clock.getElapsedTime();
            mouse.x += (mouse.tx - mouse.x) * 0.04;
            mouse.y += (mouse.ty - mouse.y) * 0.04;

            // Le défilement fait tourner et monter les formes
            const r = host.getBoundingClientRect();
            const progress = fixed
                ? window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
                : (window.innerHeight - r.top) / (window.innerHeight + r.height);

            shapes.forEach((m) => {
                const { base, speed, phase, spin } = m.userData;
                m.rotation.x += spin.x + 0.002;
                m.rotation.y += spin.y + 0.003;
                m.position.y = base.y + Math.sin(t * speed + phase) * 0.5 + (progress - 0.5) * 4;
                m.position.x = base.x + Math.cos(t * speed * 0.6 + phase) * 0.3;
            });
            group.rotation.y = mouse.x * 0.2 + (progress - 0.5) * 0.6;
            group.rotation.x = mouse.y * 0.12;

            renderer.render(scene, camera);
            requestAnimationFrame(frame);
        })();
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) loop(); });
    loop();
    requestAnimationFrame(() => canvas.classList.add("is-ready"));
}

function initWireBackgrounds() {
    // Galerie de la page d'accueil
    const projects = document.querySelector("#projects");
    if (projects && projects.querySelector(".gallery")) {
        projects.classList.add("has-wire-bg");
        createWireScene(projects, { density: 1 });
    }
    // Pages projets (coudou.php, fort-vision.php, ...)
    if (document.querySelector(".projets .project-container")) {
        document.body.classList.add("is-project-page");
        createWireScene(document.body, { fixed: true, density: 1.1 });
    }
}

/* ---------- 2. Titre lettre par lettre + parallax du contenu ---------- */
function initHeroText() {
    const hero = document.querySelector(".hero");
    const content = document.querySelector(".hero-content");
    const h1 = content && content.querySelector("h1");
    if (!h1) return;

    if (!reduceMotion) {
        const text = h1.textContent;
        h1.setAttribute("aria-label", text);
        h1.textContent = "";
        [...text].forEach((ch, i) => {
            const span = document.createElement("span");
            span.className = "fx-char";
            span.setAttribute("aria-hidden", "true");
            span.style.setProperty("--i", i);
            span.textContent = ch === " " ? " " : ch;
            h1.appendChild(span);
        });
    }

    const hint = document.createElement("div");
    hint.className = "hero-scroll-hint";
    hint.setAttribute("aria-hidden", "true");
    hero.appendChild(hint);

    if (reduceMotion || !finePointer) return;

    // Le bloc de texte pivote légèrement avec la souris
    let tx = 0, ty = 0, x = 0, y = 0;
    hero.addEventListener("pointermove", (e) => {
        const r = hero.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
    });
    hero.addEventListener("pointerleave", () => { tx = 0; ty = 0; });
    (function tick() {
        x += (tx - x) * 0.08;
        y += (ty - y) * 0.08;
        const s = Math.min(window.scrollY / window.innerHeight, 1);
        content.style.transform =
            `translate3d(0, ${s * 120}px, 0) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
        content.style.opacity = String(1 - s * 1.1);
        requestAnimationFrame(tick);
    })();

    // Bouton magnétique
    const btn = content.querySelector("a");
    if (btn) {
        btn.addEventListener("pointermove", (e) => {
            const r = btn.getBoundingClientRect();
            const dx = e.clientX - (r.left + r.width / 2);
            const dy = e.clientY - (r.top + r.height / 2);
            btn.style.transform = `translate(${dx * 0.3}px, ${dy * 0.4}px)`;
        });
        btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
    }
}

/* ---------- 3. Barre de progression + header vitré ---------- */
function initScrollUI() {
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    const header = document.querySelector(".site-header");

    function update() {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
        if (header) header.classList.toggle("is-scrolled", window.scrollY > 40);
    }
    window.addEventListener("scroll", update, { passive: true });
    update();
}

/* ---------- 4. Apparitions 3D au scroll ---------- */
function initReveals() {
    const targets = [
        [".about-photo", "fx-left"],
        [".about-text", "fx-right"],
        [".title-projects", ""],
        [".filter-buttons", ""],
        ["#contact h2", ""],
        ["#contact p", ""],
        ["#contact .btn-download-cv", ""],
        [".project-container > h2", ""],
        [".project-image", ""],
        [".project-text > p, .project-text > h3", ""],
        [".project-meta-block", ""],
        [".related-projects-heading", ""],
        [".related-projects-carousel", ""]
    ];
    const els = [];
    targets.forEach(([sel, cls]) => {
        document.querySelectorAll(sel).forEach((el, i) => {
            el.classList.add("fx-reveal");
            if (cls) el.classList.add(cls);
            el.style.setProperty("--fx-delay", `${i * 0.1}s`);
            els.push(el);
        });
    });

    document.querySelectorAll(".tools-icons .project-meta-item, .project-meta-icons .project-meta-item").forEach((el, i) => el.style.setProperty("--i", i));
    const langs = document.querySelectorAll(".language");

    if (reduceMotion || !("IntersectionObserver" in window)) {
        els.forEach((el) => el.classList.add("is-in"));
        langs.forEach((el) => el.classList.add("is-in"));
        return;
    }

    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-in");
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });

    els.forEach((el) => io.observe(el));
    langs.forEach((el) => io.observe(el));
}

/* ---------- 5. Inclinaison 3D (cartes projets + photo) ---------- */
function initTilt() {
    if (!finePointer || reduceMotion) return;

    // Cartes projets : on agit sur le lien interne pour ne pas gêner l'animation des filtres
    document.querySelectorAll(".gallery-item, .related-project-card").forEach((item) => {
        const link = item.querySelector("a");
        if (!link) return;
        const glare = document.createElement("span");
        glare.className = "fx-glare";
        glare.setAttribute("aria-hidden", "true");
        link.appendChild(glare);

        item.addEventListener("pointermove", (e) => {
            const r = link.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            item.classList.add("is-tilting");
            link.style.setProperty("--ry", `${(px - 0.5) * 16}deg`);
            link.style.setProperty("--rx", `${(0.5 - py) * 16}deg`);
            link.style.setProperty("--ts", "1.03");
            link.style.setProperty("--gx", `${px * 100}%`);
            link.style.setProperty("--gy", `${py * 100}%`);
        });
        item.addEventListener("pointerleave", () => {
            item.classList.remove("is-tilting");
            link.style.setProperty("--ry", "0deg");
            link.style.setProperty("--rx", "0deg");
            link.style.setProperty("--ts", "1");
        });
    });

    // Grande image / carrousel des pages projets
    document.querySelectorAll(".project-image").forEach((box) => {
        box.addEventListener("pointermove", (e) => {
            const r = box.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            box.style.transform = `perspective(1200px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg)`;
        });
        box.addEventListener("pointerleave", () => { box.style.transform = ""; });
    });

    // Photo de profil
    const photo = document.querySelector(".about-photo");
    const img = photo && photo.querySelector("img");
    if (img) {
        const inner = document.createElement("div");
        inner.className = "fx-tilt-inner";
        img.parentNode.insertBefore(inner, img);
        inner.appendChild(img);
        photo.addEventListener("pointermove", (e) => {
            const r = inner.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            inner.style.transform = `rotateY(${px * 20}deg) rotateX(${-py * 20}deg)`;
        });
        photo.addEventListener("pointerleave", () => { inner.style.transform = ""; });
    }
}

ready(() => {
    initHeroText();
    initHeroScene();
    initWireBackgrounds();
    initScrollUI();
    initReveals();
    initTilt();
});
