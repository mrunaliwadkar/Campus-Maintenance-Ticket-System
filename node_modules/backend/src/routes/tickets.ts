import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { Ticket, ITicket, TicketStatus } from '../models/Ticket';
import { authorize, authenticate, AuthRequest } from '../middleware/authMiddleware';
import mongoose from 'mongoose';

const router = Router();

// Multer setup for local storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../../uploads');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `${unique}${ext}`);
  }
});
const upload = multer({ storage });

// Helper to emit socket events (if socket initialized)
let io: any = null;
export const setSocketIo = (socketIo: any) => {
  io = socketIo;
};

// CREATE ticket (students only)
router.post('/', authenticate, authorize(['student', 'staff', 'admin']), upload.single('photo'), async (req: AuthRequest, res: Response) => {
  try {
    const { title, description, category, priority, building, roomNumber } = req.body;
    const photoUrl = req.file ? `/uploads/${req.file.filename}` : undefined;
    const ticket = new Ticket({
      title,
      description,
      category,
      priority,
      building,
      roomNumber,
      photoUrl,
      createdBy: req.user!.id,
      status: 'Open'
    });
    await ticket.save();
    if (io) io.emit('ticketCreated', ticket);
    res.status(201).json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET tickets (list with optional filters)
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const filter: any = {};
    const { status, assignedTo, createdBy } = req.query;
    if (status) filter.status = status;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (createdBy) filter.createdBy = createdBy;
    const tickets = await Ticket.find(filter).populate('createdBy', 'name email role').populate('assignedTo', 'name email role');
    res.json(tickets);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET single ticket
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role');
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    res.json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE ticket (partial) – only staff/admin can modify certain fields
router.patch('/:id', authenticate, authorize(['staff', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const updates = req.body as Partial<ITicket>;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    // Apply updates (excluding status changes which have dedicated endpoint)
    const allowedFields = ['title', 'description', 'category', 'priority', 'building', 'roomNumber'];
    allowedFields.forEach(field => {
      if (updates[field as keyof ITicket] !== undefined) {
        (ticket as any)[field] = updates[field as keyof ITicket];
      }
    });
    await ticket.save();
    res.json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ASSIGN ticket – admin only
router.post('/:id/assign', authenticate, authorize(['admin']), async (req: AuthRequest, res: Response) => {
  try {
    const { staffId } = req.body;
    if (!mongoose.Types.ObjectId.isValid(staffId)) {
      return res.status(400).json({ message: 'Invalid staffId' });
    }
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    ticket.assignedTo = new mongoose.Types.ObjectId(staffId);
    ticket.status = TicketStatus.Assigned;
    ticket.statusHistory.push({
      status: TicketStatus.Assigned,
      changedAt: new Date(),
      changedBy: new mongoose.Types.ObjectId(req.user!.id)
    });
    await ticket.save();
    if (io) io.emit('ticketAssigned', ticket);
    res.json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// CHANGE STATUS – staff or admin
router.post('/:id/status', authenticate, authorize(['staff', 'admin']), async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    const allowed = ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
    if (!allowed.includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found' });
    ticket.status = status as TicketStatus;
    ticket.statusHistory.push({
      status: status as TicketStatus,
      changedAt: new Date(),
      changedBy: new mongoose.Types.ObjectId(req.user!.id)
    });
    await ticket.save();
    if (io) io.emit('ticketStatusUpdated', ticket);
    if (ticket.status === 'Resolved') {
      if (io) io.emit('ticketResolved', ticket);
    }
    res.json(ticket);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
