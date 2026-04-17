if (!localStorage.getItem("auth")) {
    window.location.href = "/login.html";
}

async function loadStats() {
    const res = await fetch("/stats");
    const data = await res.json();

    document.getElementById("total").innerText = "Total: " + data.total;
    document.getElementById("active").innerText = "Ativas: " + data.active;
    document.getElementById("expired").innerText = "Expiradas: " + data.expired;
}

async function loadKeys() {
    const res = await fetch("/keys");
    const data = await res.json();

    const box = document.getElementById("keys");
    box.innerHTML = "";

    data.keys.forEach(k => {
        const div = document.createElement("div");
        div.className = "key";

        div.innerHTML = `
            <b>${k.key}</b><br>
            Expira: ${new Date(k.expires).toLocaleString()}
            <br>
            <button onclick="del('${k.key}')">Deletar</button>
            <button onclick="edit('${k.key}')">+Dias</button>
        `;

        box.appendChild(div);
    });
}

async function gen() {
    const days = document.getElementById("days").value;

    await fetch("/generate", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ days: Number(days) })
    });

    loadKeys();
    loadStats();
}

async function del(key) {
    await fetch("/delete", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ key })
    });

    loadKeys();
    loadStats();
}

async function edit(key) {
    const days = prompt("Adicionar quantos dias?");

    await fetch("/edit", {
        method: "POST",
        headers: {"Content-Type":"application/json"},
        body: JSON.stringify({ key, days: Number(days) })
    });

    loadKeys();
    loadStats();
}

loadKeys();
loadStats();
