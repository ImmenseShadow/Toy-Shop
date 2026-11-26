// Toggle between Built-in Radar and External Iframe Map
const switchBtns = document.querySelectorAll(".switch-btn");
const radarView = document.getElementById("radar-view");
const embedView = document.getElementById("embed-view");

switchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
        switchBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        if (btn.dataset.view === "radar") {
            radarView.classList.remove("hidden");
            embedView.classList.add("hidden");
        } else {
            embedView.classList.remove("hidden");
            radarView.classList.add("hidden");
        }
    });
});

// Live Cyber Attack Radar Simulation & Telemetry Feed
const canvas = document.getElementById("attack-canvas");
const ctx = canvas.getContext("2d");
const logList = document.getElementById("attack-log");
const counterEl = document.getElementById("attack-counter");
const vectorEl = document.getElementById("top-vector");

let totalAttacks = 1428;
const activeArcs = [];

const nodes = [
    { name: "US-East", lon: -77, lat: 39 },
    { name: "US-West", lon: -122, lat: 37 },
    { name: "EU-Central", lon: 10, lat: 50 },
    { name: "UK-Node", lon: -0.1, lat: 51.5 },
    { name: "West-Africa", lon: -0.2, lat: 5.6 },
    { name: "East-Asia", lon: 121, lat: 31 },
    { name: "SG-Hub", lon: 103.8, lat: 1.35 },
    { name: "AU-South", lon: 151, lat: -34 },
    { name: "BR-East", lon: -46.6, lat: -23.5 }
];

const attackTypes = [
    { type: "DDoS / SYN Flood", port: "443", color: "#ff4d6d" },
    { type: "SSH Brute Force", port: "22", color: "#ffbe0b" },
    { type: "SQLi Probe", port: "3306", color: "#00ffc8" },
    { type: "Ransomware C2", port: "8080", color: "#ff4d6d" },
    { type: "DNS Amplification", port: "53", color: "#3a86ff" }
];

function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

// Equirectangular projection, fitted and centred in the canvas (lat 80 to -58)
const LAT_TOP = 80, LAT_BOTTOM = -58;
function project(lon, lat) {
    const scale = Math.min(canvas.width / 360, canvas.height / (LAT_TOP - LAT_BOTTOM));
    const offX = (canvas.width - 360 * scale) / 2;
    const offY = (canvas.height - (LAT_TOP - LAT_BOTTOM) * scale) / 2;
    return { x: offX + (lon + 180) * scale, y: offY + (LAT_TOP - lat) * scale };
}

function drawMap() {
    ctx.beginPath();
    WORLD_LAND.forEach((ring) => {
        ring.forEach(([lon, lat], i) => {
            const p = project(lon, lat);
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
        });
        ctx.closePath();
    });
    ctx.fillStyle = "rgba(0, 255, 200, 0.10)";
    ctx.fill();
    ctx.strokeStyle = "rgba(0, 255, 200, 0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();
}

function spawnAttack() {
    const src = nodes[Math.floor(Math.random() * nodes.length)];
    let dst = nodes[Math.floor(Math.random() * nodes.length)];
    while (dst === src) {
        dst = nodes[Math.floor(Math.random() * nodes.length)];
    }
    const threat = attackTypes[Math.floor(Math.random() * attackTypes.length)];

    activeArcs.push({
        src,
        dst,
        color: threat.color,
        progress: 0
    });

    totalAttacks++;
    counterEl.textContent = totalAttacks.toLocaleString();
    vectorEl.textContent = threat.type;

    const now = new Date().toTimeString().split(" ")[0];
    const li = document.createElement("li");
    li.style.borderLeftColor = threat.color;
    li.innerHTML = `<span>[${now}]</span> ${threat.type} : ${src.name} ➔ ${dst.name} (Port ${threat.port})`;
    logList.prepend(li);

    if (logList.children.length > 18) {
        logList.removeChild(logList.lastChild);
    }
}

function drawGrid() {
    ctx.strokeStyle = "rgba(0, 255, 200, 0.08)";
    ctx.lineWidth = 1;
    const step = 32;

    for (let x = 0; x < canvas.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGrid();
    drawMap();

    nodes.forEach((node) => {
        const { x: nx, y: ny } = project(node.lon, node.lat);

        ctx.beginPath();
        ctx.arc(nx, ny, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#00ffc8";
        ctx.fill();

        ctx.fillStyle = "#8fa3b8";
        ctx.font = "11px monospace";
        ctx.fillText(node.name, nx + 7, ny + 4);
    });

    for (let i = activeArcs.length - 1; i >= 0; i--) {
        const arc = activeArcs[i];
        arc.progress += 0.02;

        const { x: sx, y: sy } = project(arc.src.lon, arc.src.lat);
        const { x: dx, y: dy } = project(arc.dst.lon, arc.dst.lat);

        const cx = (sx + dx) / 2;
        const cy = Math.min(sy, dy) - 55;

        const t = arc.progress;
        const curX = (1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * dx;
        const curY = (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * dy;

        ctx.beginPath();
        ctx.arc(curX, curY, 3, 0, Math.PI * 2);
        ctx.fillStyle = arc.color;
        ctx.fill();

        if (arc.progress >= 1) {
            ctx.beginPath();
            ctx.arc(dx, dy, 10, 0, Math.PI * 2);
            ctx.strokeStyle = arc.color;
            ctx.stroke();
            activeArcs.splice(i, 1);
        }
    }

    requestAnimationFrame(animate);
}

setInterval(spawnAttack, 1100);
animate();