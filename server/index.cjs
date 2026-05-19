const express    = require('express');
const http       = require('http');
const { Server } = require('socket.io');
const path       = require('path');
const { initGame, applyMove, applyDiscardDead, clientView } = require('./gameEngine.cjs');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, { cors: { origin: '*' } });

// Serve built frontend in production
app.use(express.static(path.join(__dirname, '../dist')));
app.get('*path', (_, res) => res.sendFile(path.join(__dirname, '../dist/index.html')));

// ── Room storage ───────────────────────────────────────────────────────────
// Map<roomCode, { players: {p1, p2}, gameState, status }>
const rooms = new Map();

function genCode() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

function broadcast(roomCode) {
  const room = rooms.get(roomCode);
  if (!room || !room.gameState) return;
  for (const side of ['p1', 'p2']) {
    const sid = room.players[side];
    if (sid) io.to(sid).emit('game-update', clientView(room.gameState, side));
  }
}

// ── Socket handlers ────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  let myRoom = null;
  let mySide = null;

  socket.on('create-room', () => {
    let code;
    do { code = genCode(); } while (rooms.has(code));
    rooms.set(code, { players: { p1: socket.id, p2: null }, gameState: null, status: 'waiting' });
    myRoom = code;
    mySide = 'p1';
    socket.join(code);
    socket.emit('room-created', { roomCode: code, side: 'p1' });
  });

  socket.on('join-room', ({ roomCode }) => {
    const code = roomCode.toUpperCase().trim();
    const room = rooms.get(code);
    if (!room)                       return socket.emit('error', { message: 'Room not found.' });
    if (room.status !== 'waiting')   return socket.emit('error', { message: 'Game already started.' });
    if (room.players.p2)             return socket.emit('error', { message: 'Room is full.' });

    room.players.p2 = socket.id;
    room.status     = 'playing';
    room.gameState  = initGame();
    myRoom = code;
    mySide = 'p2';
    socket.join(code);
    socket.emit('room-joined', { roomCode: code, side: 'p2' });

    // Tell p1 the game is starting
    io.to(room.players.p1).emit('game-started');
    // Send each player their initial state
    broadcast(code);
  });

  socket.on('make-move', ({ card, row, col }) => {
    const room = rooms.get(myRoom);
    if (!room || !mySide) return;
    const result = applyMove(room.gameState, mySide, card, row, col);
    if (result.error) return socket.emit('error', { message: result.error });
    room.gameState = result;
    broadcast(myRoom);
  });

  socket.on('discard-dead', ({ cardIndex }) => {
    const room = rooms.get(myRoom);
    if (!room || !mySide) return;
    const result = applyDiscardDead(room.gameState, mySide, cardIndex);
    if (result.error) return socket.emit('error', { message: result.error });
    room.gameState = result;
    broadcast(myRoom);
  });

  socket.on('disconnect', () => {
    if (!myRoom) return;
    const room = rooms.get(myRoom);
    if (!room) return;
    io.to(myRoom).emit('opponent-left');
    rooms.delete(myRoom);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Sequence server running on port ${PORT}`));
