const express = require('express');
const path = require('path');
const WebSocket = require('ws');

const app = express();
const PORT = process.env.PORT || 3000;

// 静的ファイル配信
app.use(express.static(path.join(__dirname, 'public')));

// WebSocket サーバー
const server = app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

const wss = new WebSocket.Server({ server });

let yardState = []; // 全デバイスで共有する車両編成情報

wss.on('connection', (ws) => {
  // 接続したクライアントに現在の状態を送信
  ws.send(JSON.stringify({ type: 'init', state: yardState }));

  ws.on('message', (msg) => {
    try {
      const data = JSON.parse(msg);
      if (data.type === 'update' && data.state) {
        yardState = data.state; // サーバー上で状態を更新
        // 接続中の全クライアントに同期
        wss.clients.forEach((client) => {
          if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: 'update', state: yardState }));
          }
        });
      }
    } catch (e) {
      console.error('Invalid message', e);
    }
  });
});
