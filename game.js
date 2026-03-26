// 1. เชื่อมต่อเซิร์ฟเวอร์ (เอา URL ของคุณจาก Render มาใส่)
const socket = io('https://minedek-mmo.onrender.com'); 

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let players = {};

// 2. โหลดรูปภาพจากโฟลเดอร์ assets (เช็คชื่อไฟล์ให้ตรงกับที่ Rename นะครับ)
const playerImage = new Image();
playerImage.src = 'assets/p1.png'; 

const otherPlayerImage = new Image();
otherPlayerImage.src = 'assets/p2.png'; 

socket.on('state', (serverPlayers) => {
    players = serverPlayers;
});

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let id in players) {
        const p = players[id];
        const img = (id === socket.id) ? playerImage : otherPlayerImage;
        
        // ถ้ารูปโหลดเสร็จจะวาดรูป ถ้ายังไม่เสร็จจะวาดสี่เหลี่ยมแทน
        if (img.complete && img.naturalWidth !== 0) { 
            ctx.drawImage(img, p.x, p.y, 64, 64);
        } else {
            ctx.fillStyle = (id === socket.id) ? 'blue' : 'red';
            ctx.fillRect(p.x, p.y, 40, 40);
        }
        
        ctx.fillStyle = 'black';
        ctx.font = '12px Arial';
        ctx.fillText("Player: " + id.substring(0, 4), p.x + 10, p.y - 5);
    }
    requestAnimationFrame(draw);
}

window.addEventListener('touchstart', (e) => {
    const x = e.touches[0].clientX - 32;
    const y = e.touches[0].clientY - 32;
    socket.emit('move', { x, y });
});

draw();
