"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setSocketIo = void 0;
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const Ticket_1 = require("../models/Ticket");
const authMiddleware_1 = require("../middleware/authMiddleware");
const mongoose_1 = __importDefault(require("mongoose"));
const router = (0, express_1.Router)();
// Multer setup for local storage
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path_1.default.join(__dirname, '../../uploads');
        cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path_1.default.extname(file.originalname);
        cb(null, `${unique}${ext}`);
    }
});
const upload = (0, multer_1.default)({ storage });
// Helper to emit socket events (if socket initialized)
let io = null;
const setSocketIo = (socketIo) => {
    io = socketIo;
};
exports.setSocketIo = setSocketIo;
// CREATE ticket (students only)
router.post('/', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)(['student', 'staff', 'admin']), upload.single('photo'), async (req, res) => {
    try {
        const { title, description, category, priority, building, roomNumber } = req.body;
        const photoUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
        const ticket = new Ticket_1.Ticket({
            title,
            description,
            category,
            priority,
            building,
            roomNumber,
            photoUrl,
            createdBy: req.user.id,
            status: 'Open'
        });
        await ticket.save();
        if (io)
            io.emit('ticketCreated', ticket);
        res.status(201).json(ticket);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// GET tickets (list with optional filters)
router.get('/', authMiddleware_1.authenticate, async (req, res) => {
    try {
        const filter = {};
        const { status, assignedTo, createdBy } = req.query;
        if (status)
            filter.status = status;
        if (assignedTo)
            filter.assignedTo = assignedTo;
        if (createdBy)
            filter.createdBy = createdBy;
        const tickets = await Ticket_1.Ticket.find(filter).populate('createdBy', 'name email role').populate('assignedTo', 'name email role');
        res.json(tickets);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// GET single ticket
router.get('/:id', authMiddleware_1.authenticate, async (req, res) => {
    try {
        const ticket = await Ticket_1.Ticket.findById(req.params.id)
            .populate('createdBy', 'name email role')
            .populate('assignedTo', 'name email role');
        if (!ticket)
            return res.status(404).json({ message: 'Ticket not found' });
        res.json(ticket);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// UPDATE ticket (partial) – only staff/admin can modify certain fields
router.patch('/:id', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)(['staff', 'admin']), async (req, res) => {
    try {
        const updates = req.body;
        const ticket = await Ticket_1.Ticket.findById(req.params.id);
        if (!ticket)
            return res.status(404).json({ message: 'Ticket not found' });
        // Apply updates (excluding status changes which have dedicated endpoint)
        const allowedFields = ['title', 'description', 'category', 'priority', 'building', 'roomNumber'];
        allowedFields.forEach(field => {
            if (updates[field] !== undefined) {
                ticket[field] = updates[field];
            }
        });
        await ticket.save();
        res.json(ticket);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// ASSIGN ticket – admin only
router.post('/:id/assign', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)(['admin']), async (req, res) => {
    try {
        const { staffId } = req.body;
        if (!mongoose_1.default.Types.ObjectId.isValid(staffId)) {
            return res.status(400).json({ message: 'Invalid staffId' });
        }
        const ticket = await Ticket_1.Ticket.findById(req.params.id);
        if (!ticket)
            return res.status(404).json({ message: 'Ticket not found' });
        ticket.assignedTo = new mongoose_1.default.Types.ObjectId(staffId);
        ticket.status = Ticket_1.TicketStatus.Assigned;
        ticket.statusHistory.push({
            status: Ticket_1.TicketStatus.Assigned,
            changedAt: new Date(),
            changedBy: new mongoose_1.default.Types.ObjectId(req.user.id)
        });
        await ticket.save();
        if (io)
            io.emit('ticketAssigned', ticket);
        res.json(ticket);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// CHANGE STATUS – staff or admin
router.post('/:id/status', authMiddleware_1.authenticate, (0, authMiddleware_1.authorize)(['staff', 'admin']), async (req, res) => {
    try {
        const { status } = req.body;
        const allowed = ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
        if (!allowed.includes(status))
            return res.status(400).json({ message: 'Invalid status' });
        const ticket = await Ticket_1.Ticket.findById(req.params.id);
        if (!ticket)
            return res.status(404).json({ message: 'Ticket not found' });
        ticket.status = status;
        ticket.statusHistory.push({
            status: status,
            changedAt: new Date(),
            changedBy: new mongoose_1.default.Types.ObjectId(req.user.id)
        });
        await ticket.save();
        if (io)
            io.emit('ticketStatusUpdated', ticket);
        if (ticket.status === 'Resolved') {
            if (io)
                io.emit('ticketResolved', ticket);
        }
        res.json(ticket);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
