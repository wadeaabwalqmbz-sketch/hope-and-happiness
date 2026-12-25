
// =============================================
// 1. إعداد Three.js والمشهد
// =============================================

const T = THREE;

const R = new T.WebGLRenderer({
    antialias: true
});

R.setPixelRatio(Math.min(devicePixelRatio, 2));

document.body.appendChild(R.domElement);


// إنشاء المشهد
const S = new T.Scene();

S.background = new T.Color(0x0b1022);

S.fog = new T.Fog(0x0b1022, 30, 75);


// إنشاء الكاميرا
const C = new T.PerspectiveCamera(45, 1, 0.1, 200);


// ضبط حجم الشاشة
function size() {

    R.setSize(innerWidth, innerHeight);

    C.aspect = innerWidth / innerHeight;

    C.fov = C.aspect < 1 ? 65 : 45;

    C.updateProjectionMatrix();

}

onresize = size;

size();


// =============================================
// 2. الإضاءة
// =============================================

S.add(
    new T.HemisphereLight(
        0x8fa8ff,
        0x10182a,
        0.7
    )
);

const sun = new T.DirectionalLight(
    0xbfd0ff,
    0.6
);

sun.position.set(-8, 12, 8);

S.add(sun);


// =============================================
// 3. دوال إنشاء المجسمات والخامات
// =============================================

const mat = (c, e = 0) =>
    new T.MeshStandardMaterial({
        color: c,
        emissive: e ? c : 0,
        emissiveIntensity: e,
        roughness: 0.8,
        flatShading: true
    });


function mesh(
    g,
    m,
    x = 0,
    y = 0,
    z = 0,
    p = S
) {

    const o = new T.Mesh(g, m);

    o.position.set(x, y, z);

    p.add(o);

    return o;

}


// الأشكال الهندسية
const box = (w, h, d) =>
    new T.BoxGeometry(w, h, d);

const ball = r =>
    new T.SphereGeometry(r, 12, 10);

const cone = (r, h, n = 12) =>
    new T.ConeGeometry(r, h, n);

const cyl = (r, h) =>
    new T.CylinderGeometry(r, r, h, 8);


// =============================================
// 4. دالة الإضاءة المتوهجة
// =============================================

function glow(color, s, p = S) {

    const c = document.createElement("canvas");

    c.width = c.height = 64;

    const x = c.getContext("2d");

    const g = x.createRadialGradient(
        32, 32, 0,
        32, 32, 32
    );

    g.addColorStop(0, "#fff");

    g.addColorStop(0.25, color);

    g.addColorStop(1, "transparent");

    x.fillStyle = g;

    x.fillRect(0, 0, 64, 64);


    const o = new T.Sprite(
        new T.SpriteMaterial({
            map: new T.CanvasTexture(c),
            blending: T.AdditiveBlending,
            depthWrite: false,
            fog: false
        })
    );

    o.scale.set(s, s, 1);

    p.add(o);

    return o;

}


// =============================================
// 5. الأرض والقمر والغابة
// =============================================

// الأرض
mesh(
    new T.CircleGeometry(80, 48),
    mat(0x2b3a5c)
).rotation.x = -Math.PI / 2;


// القمر
mesh(
    ball(2.2),
    new T.MeshBasicMaterial({
        color: 0xfff4d6,
        fog: false
    }),
    -13,
    13,
    -30
);


// توهج القمر
glow("#ffeebb55", 12)
    .position.set(-13, 13, -29);


// إنشاء أشجار الغابة
function pine(x, z, h, col) {

    const g = new T.Group();

    g.position.set(x, 0, z);

    S.add(g);


    // جذع الشجرة
    mesh(
        cyl(h * 0.05, h * 0.2),
        mat(0x4a2f1c),
        0,
        h * 0.1,
        0,
        g
    );


    // فروع الشجرة
    for (let i = 0; i < 4; i++) {

        mesh(
            cone(h * (0.3 - i * 0.05), h * 0.34),
            mat(col),
            0,
            h * (0.28 + i * 0.19),
            0,
            g
        );

    }

    return g;

}


// توزيع الأشجار
for (let i = 0; i < 60; i++) {

    const a = i / 60 * Math.PI * 2;

    const r = 17 + (i * 7 % 11);

    if (Math.sin(a) * r < 6) {

        pine(
            Math.cos(a) * r,
            Math.sin(a) * r,
            3 + (i * 5 % 7) * 0.6,
            0x10332b
        );

    }

}


// =============================================
// 6. إنشاء الكوخ
// =============================================

const H = new T.Group();

H.position.set(7, 0, -2);

H.rotation.y = -0.35;

S.add(H);


// جسم الكوخ
mesh(
    box(4, 2.2, 3),
    mat(0x8a5530),
    0,
    1.1,
    0,
    H
);


// تفاصيل الجدران
for (let i = 0; i < 6; i++) {

    mesh(
        box(4.1, 0.06, 3.1),
        mat(0x5c361d),
        0,
        0.3 + i * 0.35,
        0,
        H
    );

}


// سقف الكوخ
for (const s of [-1, 1]) {

    const roof = mesh(
        box(4.5, 0.22, 2.15),
        mat(0xe8eefc),
        0,
        2.9,
        s * 0.82,
        H
    );

    roof.rotation.x = s * 0.68;

}


// النوافذ
for (const x of [-1.3, 1.3]) {

    mesh(
        box(0.8, 0.7, 0.1),
        mat(0xffc45a, 1),
        x,
        1.25,
        1.56,
        H
    );

    mesh(
        box(0.06, 0.7, 0.02),
        mat(0x3a2312),
        x,
        1.25,
        1.62,
        H
    );

}


// الباب
mesh(
    box(0.75, 1.4, 0.1),
    mat(0x4a2a14),
    0,
    0.7,
    1.56,
    H
);


// زينة الباب
mesh(
    new T.TorusGeometry(0.2, 0.07, 8, 16),
    mat(0x2e7d32),
    0,
    1.05,
    1.64,
    H
);


// المدخنة
mesh(
    box(0.45, 1.2, 0.45),
    mat(0x777f90),
    1.2,
    3.3,
    -0.5,
    H
);


// إضاءة الكوخ
const hl = new T.PointLight(
    0xffa640,
    1.2,
    10
);

hl.position.set(0, 1.3, 2.5);

H.add(hl);


// =============================================
// 7. إنشاء شجرة الميلاد الرئيسية
// =============================================

const tree = new T.Group();

S.add(tree);


// جذع الشجرة
mesh(
    cyl(0.45, 1.4),
    mat(0x4a2f1c),
    0,
    0.7,
    0,
    tree
);


// طبقات الشجرة
for (let i = 0; i < 7; i++) {

    mesh(
        cone(3 - i * 0.36, 2, 14),
        mat(i % 2 ? 0x1d6b3c : 0x175a33),
        0,
        1.8 + i * 0.93,
        0,
        tree
    );

}


// حساب نصف قطر الشجرة
const rad = y =>
    Math.max(0.15, 3.15 * (1 - (y - 0.8) / 8));


// نقاط الزينة الحلزونية
const pts = [];

for (let i = 0; i <= 400; i++) {

    const k = i / 400;

    const y = 1.4 + k * 6.9;

    const a = k * Math.PI * 11;

    pts.push(
        new T.Vector3(
            Math.cos(a) * rad(y),
            y,
            Math.sin(a) * rad(y)
        )
    );

}


// إنشاء الزينة الذهبية داخل مجموعة الشجرة
const rib = mesh(
    new T.TubeGeometry(
        new T.CatmullRomCurve3(pts),
        500,
        0.045,
        6
    ),
    mat(0xffcc4d, 0.7),
    0,
    0,
    0,
    tree
);


// =============================================
// 8. أضواء الشجرة
// =============================================

const cols = [
    "#ffd36b",
    "#ff5b5b",
    "#fff1c4",
    "#6bd6ff"
];

const lamps = [];


for (let i = 0; i < 110; i++) {

    const y = 1.3 + (i / 110) * 6.7;

    const a = i * 2.4;

    const r = rad(y) * 0.98;

    const c = cols[i % 4];

    const g = new T.Group();


    g.position.set(
        Math.cos(a) * r,
        y,
        Math.sin(a) * r
    );


    // إضافة المصابيح إلى الشجرة
    tree.add(g);


    mesh(
        ball(0.09),
        mat(c, 1),
        0,
        0,
        0,
        g
    );


    glow(c, 0.6, g);

    lamps.push(g);

}


// =============================================
// 9. النجمة أعلى الشجرة
// =============================================

const star = new T.Group();

star.position.y = 9.2;

S.add(star);


// شكل النجمة
mesh(
    new T.OctahedronGeometry(0.45),
    mat(0xfff2b0, 1),
    0,
    0,
    0,
    star
);


// توهج النجمة
glow("#ffe08a", 3.5, star);


// توهج أفقي
glow("#ffffff", 5, star)
    .scale.set(6, 0.25, 1);


// توهج عمودي
glow("#ffffff", 5, star)
    .scale.set(0.25, 5, 1);


// إضاءة النجمة
const sl = new T.PointLight(
    0xffd880,
    0,
    18
);

sl.position.y = 9;

S.add(sl);


// =============================================
// 10. إنشاء سانتا والزلاجة
// =============================================

const sleigh = new T.Group();

S.add(sleigh);


// الخامات
const red = mat(0xa8261f);

const gold = mat(0xd9a441, 0.3);

const white = mat(0xffffff);

const skin = mat(0xf0b890);

const tan = mat(0xb9824a);

const dark = mat(0x4a2f1c);


// جسم الزلاجة
mesh(
    box(2, 0.5, 1.1),
    red,
    0,
    0,
    0,
    sleigh
);


// مقدمة الزلاجة
mesh(
    box(0.3, 1, 1.1),
    red,
    -1,
    0.4,
    0,
    sleigh
);


// مؤخرة الزلاجة
mesh(
    box(0.25, 0.6, 1.1),
    red,
    1,
    0.25,
    0,
    sleigh
);


// قواعد الزلاجة
for (const z of [-0.6, 0.6]) {

    mesh(
        box(2.6, 0.08, 0.08),
        gold,
        0.1,
        -0.55,
        z,
        sleigh
    );


    for (const x of [-0.6, 0.6]) {

        mesh(
            box(0.08, 0.35, 0.08),
            gold,
            x,
            -0.38,
            z,
            sleigh
        );

    }

}


// جسم سانتا
mesh(
    ball(0.42),
    red,
    -0.2,
    0.6,
    0,
    sleigh
);


// وجه سانتا
mesh(
    ball(0.25),
    skin,
    -0.15,
    1.15,
    0,
    sleigh
);


// لحية سانتا
mesh(
    ball(0.22),
    white,
    0.02,
    1.0,
    0,
    sleigh
);


// قبعة سانتا
const hat = mesh(
    cone(0.25, 0.55),
    red,
    -0.2,
    1.55,
    0,
    sleigh
);

hat.rotation.z = 0.3;


// كرة القبعة
mesh(
    ball(0.09),
    white,
    -0.32,
    1.8,
    0,
    sleigh
);


// كيس الهدايا
mesh(
    ball(0.45),
    mat(0x2e7d32),
    -0.75,
    0.55,
    0,
    sleigh
);


// =============================================
// 11. إنشاء الرنة
// =============================================

const legs = [];


for (let i = 0; i < 4; i++) {

    const d = new T.Group();

    d.position.set(
        2.6 + Math.floor(i / 2) * 1.8,
        0,
        i % 2 ? 0.45 : -0.45
    );

    sleigh.add(d);


    // جسم الرنة
    mesh(
        ball(0.3),
        tan,
        0,
        0,
        0,
        d
    ).scale.set(1.7, 0.9, 0.8);


    // رقبة الرنة
    mesh(
        cyl(0.11, 0.6),
        tan,
        0.45,
        0.3,
        0,
        d
    ).rotation.z = -0.6;


    // رأس الرنة
    mesh(
        ball(0.18),
        tan,
        0.65,
        0.6,
        0,
        d
    ).scale.x = 1.35;


    // عين الرنة
    mesh(
        ball(0.06),
        i === 3 ? mat(0xff2020, 1) : dark,
        0.9,
        0.58,
        0,
        d
    );


    // القرون
    for (const s of [-1, 1]) {

        mesh(
            cyl(0.02, 0.55),
            white,
            0.55,
            1,
            s * 0.15,
            d
        ).rotation.x = s * 0.4;


        mesh(
            cyl(0.018, 0.25),
            white,
            0.68,
            1.05,
            s * 0.18,
            d
        ).rotation.z = -0.8;

    }


    // الأرجل
    for (const x of [-0.3, 0.3]) {

        for (const z of [-0.14, 0.14]) {

            const l = new T.Group();

            l.position.set(x, -0.15, z);

            d.add(l);


            mesh(
                cyl(0.05, 0.6),
                tan,
                0,
                -0.3,
                0,
                l
            );


            l.userData.p = x * 5 + i;

            legs.push(l);

        }

    }

}


// حبال الزلاجة
for (const z of [-0.45, 0.45]) {

    mesh(
        box(4.4, 0.025, 0.025),
        gold,
        2.9,
        0.12,
        z,
        sleigh
    );

}


// مصباح الزلاجة
const lamp = glow("#ffcf70", 1.2, sleigh);

lamp.position.set(1.15, 0.55, 0.6);


// =============================================
// 12. إنشاء الثلوج
// =============================================

const N = 1800;

const pos = new Float32Array(N * 3);


// توزيع الثلج
for (let i = 0; i < N; i++) {

    pos.set(
        [
            (Math.random() - 0.5) * 50,
            Math.random() * 22,
            (Math.random() - 0.5) * 50
        ],
        i * 3
    );

}


// إنشاء هندسة الثلج
const sg = new T.BufferGeometry();

sg.setAttribute(
    "position",
    new T.BufferAttribute(pos, 3)
);


// مادة الثلج
const dot = glow("#ffffff", 1);

S.remove(dot);


// إنشاء نقاط الثلج
S.add(
    new T.Points(
        sg,
        new T.PointsMaterial({
            size: 0.18,
            map: dot.material.map,
            transparent: true,
            depthWrite: false
        })
    )
);


// =============================================
// 13. إعداد الحركة الزمنية
// =============================================

const ease = k => {

    k = Math.min(1, Math.max(0, k));

    return k * k * (3 - 2 * k);

};


const clock = new T.Clock();

const wish = document.getElementById("wish");

let t = 0;


// =============================================
// 14. تحريك المشهد
// =============================================

function frame() {

    const dt = Math.min(clock.getDelta(), 0.05);

    t += dt;

    const u = t % 24;


    // ظهور الشجرة
    const g = ease(u / 3);

    tree.scale.set(
        g || 0.001,
        g || 0.001,
        g || 0.001
    );


    // ظهور الزينة الذهبية
    rib.geometry.setDrawRange(
        0,
        Math.floor(ease((u - 2.5) / 3) * 500) * 36
    );


    // تشغيل أضواء الشجرة
    lamps.forEach((l, i) => {

        const on = ease((u - 4.5 - i * 0.03) * 4);

        l.visible = on > 0;

        l.scale.setScalar(
            on * (1 + 0.25 * Math.sin(t * 4 + i * 1.7))
        );

    });


    // ظهور النجمة
    const s = ease(u - 8);

    star.visible = s > 0;

    star.scale.setScalar(
        s * (1 + 0.08 * Math.sin(t * 3))
    );

    sl.intensity = s * 1.6;


    // ظهور رسالة العنوان
    wish.style.opacity = u > 9 && u < 22 ? 1 : 0;


    // حركة سانتا والزلاجة
    const f = ease((u - 10) / 2);

    const a = (u - 10) * 0.42 + 1.9;

    const r = 7 + (1 - f) * 30;

    const y =
        3.2 +
        Math.sin(u * 1.3) * 0.4 +
        (1 - f) * 8 +
        ease((u - 21) / 3) * 14;


    sleigh.visible = u > 10;

    sleigh.position.set(
        Math.cos(a) * r,
        y,
        Math.sin(a) * r
    );

    sleigh.rotation.y = -a - Math.PI / 2;


    // تحريك أرجل الرنة
    legs.forEach(l => {

        l.rotation.z =
            Math.sin(t * 9 + l.userData.p) * 0.5;

    });


    // تحريك الثلج
    for (let i = 0; i < N; i++) {

        pos[i * 3 + 1] -= dt * (0.8 + i % 5 * 0.2);

        pos[i * 3] += Math.sin(t + i) * dt * 0.25;

        if (pos[i * 3 + 1] < 0) {

            pos[i * 3 + 1] = 22;

        }

    }


    // تحديث مواقع الثلج
    sg.attributes.position.needsUpdate = true;


    // حركة الكاميرا
    const ca = Math.sin(t * 0.13) * 0.5;

    const d = C.aspect < 1 ? 23 : 20;

    C.position.set(
        Math.sin(ca) * d,
        6 + Math.sin(t * 0.2),
        Math.cos(ca) * d
    );


    C.lookAt(0, 4.6, 0);


    // عرض المشهد
    R.render(S, C);

    requestAnimationFrame(frame);

}


// بدء الحركة
frame();


// =============================================
// 15. موسيقى Hope & Happiness الجديدة
// =============================================

// متغيرات الصوت
let ac;

let timer;


// زر الموسيقى
const btn = document.getElementById("snd");


// ترددات النوتات
const notes = {

    C: 523.25,

    D: 587.33,

    E: 659.25,

    F: 698.46,

    G: 783.99,

    A: 880,

    B: 987.77

};


// اللحن الجديد
const song = [

    ["C", 1],
    ["E", 1],
    ["G", 1],
    ["A", 2],

    ["G", 1],
    ["E", 1],
    ["D", 2],

    ["E", 1],
    ["G", 1],
    ["A", 1],
    ["B", 2],

    ["A", 1],
    ["G", 1],
    ["E", 2],

    ["D", 1],
    ["E", 1],
    ["G", 2],

    ["C", 3]

];


// =============================================
// 16. دالة تشغيل الموسيقى
// =============================================

function play() {

    // وقت بداية الموسيقى
    let start = ac.currentTime + 0.1;


    // المرور على النوتات
    for (const [note, duration] of song) {

        // مدة النغمة
        const length = duration * 0.3;


        // إنشاء الصوت
        const oscillator = ac.createOscillator();


        // التحكم بمستوى الصوت
        const volume = ac.createGain();


        // نوع الصوت
        oscillator.type = "sine";


        // تحديد تردد النغمة
        oscillator.frequency.value = notes[note];


        // بداية الصوت
        volume.gain.setValueAtTime(
            0.15,
            start
        );


        // تخفيض الصوت تدريجياً
        volume.gain.exponentialRampToValueAtTime(
            0.001,
            start + length
        );


        // ربط الصوت
        oscillator.connect(volume);

        volume.connect(ac.destination);


        // تشغيل النغمة
        oscillator.start(start);


        // إيقاف النغمة
        oscillator.stop(start + length);


        // الانتقال للنغمة التالية
        start += length;

    }


    // إعادة تشغيل اللحن تلقائياً
    timer = setTimeout(
        play,
        (start - ac.currentTime + 0.5) * 1000
    );

}


// =============================================
// 17. زر تشغيل وإيقاف الموسيقى
// =============================================

btn.onclick = async () => {

    // إذا كانت الموسيقى تعمل
    if (ac) {

        clearTimeout(timer);

        await ac.close();

        ac = null;

        btn.textContent = "🔔 Play music";

    }

    // إذا كانت الموسيقى متوقفة
    else {

        ac = new AudioContext();

        await ac.resume();

        play();

        btn.textContent = "🔇 Stop music";

    }

};
