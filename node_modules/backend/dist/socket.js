"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initSocket = void 0;
const tickets_1 = require("./routes/tickets");
/**
 * Initialize Socket.io and pass the instance to route modules that need to emit events.
 */
const initSocket = (io) => {
    // Provide the io instance to ticket routes for emitting events.
    (0, tickets_1.setSocketIo)(io);
    // Global listeners (if needed) can be added here.
    io.on('connection', (socket) => {
        console.log('✅ Client connected via Socket.io', socket.id);
        // You could add listeners for client events here.
    });
};
exports.initSocket = initSocket;
