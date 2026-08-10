const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:8000/ws/scan');

ws.on('open', function open() {
  console.log('connected');
  ws.send(JSON.stringify({
    type: "start_scan",
    target_url: "http://localhost:5000/item/1"
  }));
});

ws.on('message', function incoming(data) {
  console.log('received: %s', data);
});
