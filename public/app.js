const socket = io();

let myNickname = '';
let currentRoom = '';

// ── 화면 요소 ──
const screens = {
  nickname: document.getElementById('screen-nickname'),
  lobby: document.getElementById('screen-lobby'),
  chat: document.getElementById('screen-chat'),
};

function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

// ── 닉네임 화면 ──
const inputNickname = document.getElementById('input-nickname');
const btnEnterLobby = document.getElementById('btn-enter-lobby');

function enterLobby() {
  const nick = inputNickname.value.trim();
  if (!nick) { inputNickname.focus(); return; }
  myNickname = nick;
  document.getElementById('my-nickname-label').textContent = nick + '님';
  socket.emit('getRooms');
  showScreen('lobby');
}

btnEnterLobby.addEventListener('click', enterLobby);
inputNickname.addEventListener('keydown', e => { if (e.key === 'Enter') enterLobby(); });

// ── 방 목록 화면 ──
const inputRoom = document.getElementById('input-room');
const btnCreateRoom = document.getElementById('btn-create-room');
const roomListEl = document.getElementById('room-list');

function joinRoom(roomName) {
  if (!roomName) return;
  currentRoom = roomName;
  socket.emit('joinRoom', { room: roomName, nickname: myNickname });
  document.getElementById('chat-room-name').textContent = roomName;
  document.getElementById('chat-messages').innerHTML = '';
  showScreen('chat');
  document.getElementById('input-message').focus();
}

function createRoom() {
  const name = inputRoom.value.trim();
  if (!name) { inputRoom.focus(); return; }
  inputRoom.value = '';
  joinRoom(name);
}

btnCreateRoom.addEventListener('click', createRoom);
inputRoom.addEventListener('keydown', e => { if (e.key === 'Enter') createRoom(); });

function renderRoomList(list) {
  roomListEl.innerHTML = '';

  if (list.length === 0) {
    const li = document.createElement('li');
    li.innerHTML = '<p class="room-empty">아직 채팅방이 없습니다.<br>새 방을 만들어 보세요!</p>';
    roomListEl.appendChild(li);
    return;
  }

  list.forEach(({ name, count }) => {
    const li = document.createElement('li');
    li.innerHTML = `
      <div class="room-info">
        <div class="room-name">${escapeHtml(name)}</div>
        <div class="room-count">${count}명 참여 중</div>
      </div>
      <button class="room-join-btn">입장</button>
    `;
    li.querySelector('.room-join-btn').addEventListener('click', () => joinRoom(name));
    roomListEl.appendChild(li);
  });
}

// ── 채팅 화면 ──
const chatMessages = document.getElementById('chat-messages');
const inputMessage = document.getElementById('input-message');
const btnSend = document.getElementById('btn-send');
const btnLeave = document.getElementById('btn-leave');

function sendMessage() {
  const text = inputMessage.value.trim();
  if (!text) return;
  socket.emit('message', text);
  inputMessage.value = '';
  inputMessage.focus();
}

btnSend.addEventListener('click', sendMessage);
inputMessage.addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });

btnLeave.addEventListener('click', () => {
  socket.emit('leaveRoom');
  currentRoom = '';
  socket.emit('getRooms');
  showScreen('lobby');
});

socket.on('message', ({ nickname, text, time }) => {
  const isMine = nickname === myNickname;
  const li = document.createElement('li');
  li.className = `msg-row ${isMine ? 'mine' : 'other'}`;
  li.innerHTML = `
    ${!isMine ? `<div class="msg-meta">${escapeHtml(nickname)}</div>` : ''}
    <div class="msg-bubble">${escapeHtml(text)}</div>
    <div class="msg-time">${time}</div>
  `;
  chatMessages.appendChild(li);
  chatMessages.scrollTop = chatMessages.scrollHeight;
});

socket.on('system', (msg) => {
  const li = document.createElement('li');
  li.className = 'msg-system';
  li.textContent = msg;
  chatMessages.appendChild(li);
  chatMessages.scrollTop = chatMessages.scrollHeight;
});

// roomList: 로비 렌더링 + 채팅 중 인원 수 헤더 갱신 통합
socket.on('roomList', (list) => {
  renderRoomList(list);

  if (currentRoom) {
    const room = list.find(r => r.name === currentRoom);
    document.getElementById('chat-room-count').textContent = room ? `${room.count}명` : '';
  }
});

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
