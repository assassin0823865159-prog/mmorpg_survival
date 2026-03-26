const io = require('socket.io')(process.env.PORT || 3000, {
  cors: { origin: "*" }
});

let players = {};
let monsters = []; // เก็บข้อมูลมอนสเตอร์

io.on('connection', (socket) => {
  // สร้างตัวละครพร้อม HP
  players[socket.id] = { x: 100, y: 100, name: "", hp: 100 };

  // รับชื่อ
  socket.on('set-name', (name) => {
    if (players[socket.id]) { players[socket.id].name = name; }
  });

  // เคลื่อนที่ตามทิศทาง
  socket.on('move', (data) => {
    if (players[socket.id]) {
        const speed = 10;
        if (data.dir === 'up') players[socket.id].y -= speed;
        if (data.dir === 'down') players[socket.id].y += speed;
        if (data.dir === 'left') players[socket.id].x -= speed;
        if (data.dir === 'right') players[socket.id].x += speed;
    }
  });

  // ระบบตี ( survival / pvp )
  socket.on('attack', () => {
    // หาผู้เล่นอื่นที่อยู่ใกล้ๆ (ระยะตี 50 pixel)
    for (let id in players) {
        if (id !== socket.id) {
            const dx = players[socket.id].x - players[id].x;
            const dy = players[socket.id].y - players[id].y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            
            if (dist < 50) {
                players[id].hp -= 10; // ลดเลือด 10
                if (players[id].hp <= 0) {
                    players[id].hp = 100; // ตายแล้วเกิดใหม่ที่เดิม
                    players[id].x = 100;
                    players[id].y = 100;
                }
            }
        }
    }
  });

  socket.on('disconnect', () => {
    delete players[socket.id];
  });
});

setInterval(() => {
  io.emit('state', players);
}, 15);
