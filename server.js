const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// rooms: { [roomName]: { users: { [socketId]: nickname }, count: number } }
const rooms = {};

app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', (socket) => {

  // 방 목록 요청
  socket.on('getRooms', () => {
    socket.emit('roomList', getRoomList());
  });

  // 방 입장
  socket.on('joinRoom', ({ room, nickname }) => {
    socket.join(room);
    socket.data.room = room;
    socket.data.nickname = nickname;

    if (!rooms[room]) {
      rooms[room] = { users: {} };
    }
    rooms[room].users[socket.id] = nickname;

    // 입장 알림 (본인 제외)
    socket.to(room).emit('system', `${nickname}님이 입장했습니다.`);

    // 방 목록 갱신 브로드캐스트
    io.emit('roomList', getRoomList());
  });

  // 방 나가기 (명시적)
  socket.on('leaveRoom', () => {
    leaveCurrentRoom(socket);
  });

  // 메시지 전송
  socket.on('message', (text) => {
    const { room, nickname } = socket.data;
    if (!room || !nickname) return;

    io.to(room).emit('message', {
      nickname,
      text,
      time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    });
  });

  // 연결 해제 (퇴장)
  socket.on('disconnect', () => {
    leaveCurrentRoom(socket);
  });
});

function leaveCurrentRoom(socket) {
  const { room, nickname } = socket.data;
  if (!room || !rooms[room]) return;

  socket.leave(room);
  delete rooms[room].users[socket.id];
  socket.data.room = null;

  if (Object.keys(rooms[room].users).length === 0) {
    delete rooms[room];
  } else {
    socket.to(room).emit('system', `${nickname}님이 퇴장했습니다.`);
  }

  io.emit('roomList', getRoomList());
}

function getRoomList() {
  return Object.entries(rooms).map(([name, data]) => ({
    name,
    count: Object.keys(data.users).length,
  }));
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`서버 실행 중: http://localhost:${PORT}`);
});
