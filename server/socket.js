const jwt = require('jsonwebtoken');
module.exports = (io) => {
  io.use((socket, next) => {
    try {
      const { id } = jwt.verify(socket.handshake.auth.token, process.env.JWT_SECRET);
      socket.userId = id;
      next();
    } catch { next(new Error('Unauthorized')); }
  });
  io.on('connection', (socket) => socket.join(socket.userId)); // one room per user
};
