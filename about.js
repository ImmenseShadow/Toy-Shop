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
    { name: "US-East", x: 0.24, y: 0.38 },
    { name: "US-West", x: 0.15, y: 0.36 },
    { name: "EU-Central", x: 0.50, y: 0.30 },
    { name: "UK-Node", x: 0.46, y: 0.27 },
    { name: "West-Africa", x: 0.48, y: 0.56 },
    { name: "East-Asia", x: 0.80, y: 0.38 },
    { name: "SG-Hub", x: 0.76, y: 0.58 },
    { name: "AU-South", x: 0.84, y: 0.76 },
    { name: "BR-East", x: 0.33, y: 0.68 }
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

    // Update stats
    totalAttacks++;
    counterEl.textContent = totalAttacks.toLocaleString();
    vectorEl.textContent = threat.type;

    // Append to live log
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
    ctx.fillStyle = "rgba(6, 10, 18, 0.25)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid();

    // Draw network nodes
    nodes.forEach((node) => {
        const nx = node.x * canvas.width;
        const ny = node.y * canvas.height;

        ctx.beginPath();
        ctx.arc(nx, ny, 4, 0, Math.PI * 2);
        ctx.fillStyle = "#00ffc8";
        ctx.fill();

        ctx.fillStyle = "#8fa3b8";
        ctx.font = "11px monospace";
        ctx.fillText(node.name, nx + 7, ny + 4);
    });

    // Draw attack arcs
    for (let i = activeArcs.length - 1; i >= 0; i--) {
        const arc = activeArcs[i];
        arc.progress += 0.02;

        const sx = arc.src.x * canvas.width;
        const sy = arc.src.y * canvas.height;
        const dx = arc.dst.x * canvas.width;
        const dy = arc.dst.y * canvas.height;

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
            // Impact ring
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
