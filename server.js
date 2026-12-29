// Tekhyat online: relays car positions between players in the same room.
const { Server } = require('socket.io');
const PORT = process.env.PORT || 3000;
const io = new Server(PORT, { cors: { origin: '*' }, maxHttpBufferSize: 2000 });
const text = (v, fallback) => String(v || '').trim().slice(0, 20) || fallback;

io.on('connection', (socket) => {
  socket.on('join', (data) => {
    if (socket.data.room) return;
    socket.data.room = text(data && data.room, 'main');
    socket.data.name = text(data && data.name, 'Player');
    socket.join(socket.data.room);
  });
  socket.on('state', (d) => {
    const { room, name } = socket.data;
    if (!room || !d || ![d.s, d.x, d.v, d.psi].every(Number.isFinite)) return;
    socket.to(room).volatile.emit('state', {
      id: socket.id, name, map: text(d.map, ''), s: d.s, x: d.x, v: d.v, psi: d.psi, brake: d.brake ? 1 : 0
    });
  });
  socket.on('disconnect', () => {
    if (socket.data.room) socket.to(socket.data.room).emit('leave', socket.id);
  });
});
console.log('Tekhyat server running on port ' + PORT);
