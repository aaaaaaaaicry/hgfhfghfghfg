const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(express.json());

const FILE = path.join(__dirname, "db.json");
const ADMIN_PASSWORD = "admin123"; // 🔒 troca isso depois

if (!fs.existsSync(FILE)) {
    fs.writeFileSync(FILE, JSON.stringify({ keys: [] }, null, 2));
}

function load() {
    return JSON.parse(fs.readFileSync(FILE));
}

function save(data) {
    fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

/* =========================
   STATIC PANEL
========================= */
app.use(express.static(path.join(__dirname, "panel")));

/* =========================
   LOGIN
========================= */
app.post("/login", (req, res) => {
    const { password } = req.body;

    if (password === ADMIN_PASSWORD) {
        return res.json({ status: "ok" });
    }

    res.json({ status: "fail" });
});

/* =========================
   STATS
========================= */
app.get("/stats", (req, res) => {
    const db = load();

    const total = db.keys.length;
    const active = db.keys.filter(k => k.expires > Date.now()).length;
    const expired = total - active;

    res.json({ total, active, expired });
});

/* =========================
   GENERATE KEY
========================= */
app.post("/generate", (req, res) => {
    const { days } = req.body;

    const key = generateKey();

    const db = load();

    db.keys.push({
        key,
        expires: Date.now() + (days * 86400000),
        createdAt: Date.now(),
        hwid: null
    });

    save(db);

    res.json({ key });
});

/* =========================
   LIST KEYS
========================= */
app.get("/keys", (req, res) => {
    res.json(load());
});

/* =========================
   DELETE KEY
========================= */
app.post("/delete", (req, res) => {
    const { key } = req.body;

    let db = load();
    db.keys = db.keys.filter(k => k.key !== key);
    save(db);

    res.json({ status: "deleted" });
});

/* =========================
   EDIT EXPIRATION
========================= */
app.post("/edit", (req, res) => {
    const { key, days } = req.body;

    let db = load();

    const found = db.keys.find(k => k.key === key);
    if (!found) return res.json({ status: "not_found" });

    found.expires = Date.now() + (days * 86400000);

    save(db);

    res.json({ status: "updated" });
});

/* =========================
   KEY GENERATOR
========================= */
function generateKey() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let key = "";

    for (let i = 0; i < 16; i++) {
        key += chars[Math.floor(Math.random() * chars.length)];
    }

    return key.match(/.{1,4}/g).join("-");
}

/* =========================
   START
========================= */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("Servidor rodando na porta " + PORT);
});