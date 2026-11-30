const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

let users = {};

io.on('connection', (socket) => {
  socket.on('join', (name) => {
    users[socket.id] = name;
    io.emit('users', Object.values(users));
    io.emit('message', { user: 'System', text: name + ' joined the chat', time: new Date().toLocaleTimeString() });
  });

  socket.on('chat', (data) => {
    io.emit('message', { user: users[socket.id] || 'Guest', text: data.text, time: new Date().toLocaleTimeString() });
  });

  socket.on('disconnect', () => {
    let name = users[socket.id];
    delete users[socket.id];
    io.emit('users', Object.values(users));
    if (name) io.emit('message', { user: 'System', text: name + ' left the chat', time: new Date().toLocaleTimeString() });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Running on ' + PORT));
