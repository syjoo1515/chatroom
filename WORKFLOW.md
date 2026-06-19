# WORKFLOW

### [1] Node.js + Socket.io로 방(room) 개념이 있는 익명 채팅앱을 만드시오. 방 이름을 입력해 입장하고, 같은 방 사용자끼리만 메시지를 주고받는다.

/grilling으로 7가지 설계 결정(닉네임 직접 입력, 방 목록 + 인원 수 표시, 자동 생성/삭제, 입장 시점 이후 기록, 입퇴장 시스템 메시지, 단일 SPA 화면)을 확정한 뒤, `server.js`(Express + Socket.io) + `public/index.html` + `public/style.css` + `public/app.js`로 구성된 익명 채팅앱을 구현했다. `node server.js`로 실행 시 `http://localhost:3000`에서 동작 확인 완료.
