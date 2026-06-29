"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const Ticket_1 = require("../models/Ticket");
const router = (0, express_1.Router)();
// Tickets by category
router.get('/by-category', async (_req, res) => {
    try {
        const data = await Ticket_1.Ticket.aggregate([
            { $group: { _id: '$category', count: { $sum: 1 } } },
            { $project: { category: '$_id', count: 1, _id: 0 } }
        ]);
        res.json(data);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// Tickets by building
router.get('/by-building', async (_req, res) => {
    try {
        const data = await Ticket_1.Ticket.aggregate([
            { $group: { _id: '$building', count: { $sum: 1 } } },
            { $project: { building: '$_id', count: 1, _id: 0 } }
        ]);
        res.json(data);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// Open vs closed
router.get('/open-closed', async (_req, res) => {
    try {
        const open = await Ticket_1.Ticket.countDocuments({ status: { $in: [Ticket_1.TicketStatus.Open, Ticket_1.TicketStatus.Assigned, Ticket_1.TicketStatus.InProgress] } });
        const closed = await Ticket_1.Ticket.countDocuments({ status: { $in: [Ticket_1.TicketStatus.Resolved, Ticket_1.TicketStatus.Closed] } });
        res.json({ open, closed });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// Average resolution time (in hours)
router.get('/average-resolution-time', async (_req, res) => {
    try {
        const data = await Ticket_1.Ticket.aggregate([
            { $match: { status: Ticket_1.TicketStatus.Resolved } },
            { $unwind: '$statusHistory' },
            { $match: { 'statusHistory.status': Ticket_1.TicketStatus.Resolved } },
            {
                $project: {
                    diffMs: { $subtract: ['$statusHistory.changedAt', '$createdAt'] }
                }
            },
            { $group: { _id: null, avgMs: { $avg: '$diffMs' } } },
            { $project: { _id: 0, avgHours: { $divide: ['$avgMs', 1000 * 60 * 60] } } }
        ]);
        res.json(data[0] || { avgHours: 0 });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// Monthly ticket trends (tickets created per month for last 12 months)
router.get('/monthly-trends', async (_req, res) => {
    try {
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
        const data = await Ticket_1.Ticket.aggregate([
            { $match: { createdAt: { $gte: twelveMonthsAgo } } },
            {
                $group: {
                    _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
                    count: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } },
            { $project: { month: '$_id', count: 1, _id: 0 } }
        ]);
        res.json(data);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
// Staff performance (tickets resolved per staff)
router.get('/staff-performance', async (_req, res) => {
    try {
        const data = await Ticket_1.Ticket.aggregate([
            { $match: { status: Ticket_1.TicketStatus.Resolved, assignedTo: { $ne: null } } },
            {
                $group: {
                    _id: '$assignedTo',
                    resolvedCount: { $sum: 1 }
                }
            },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'staff'
                }
            },
            { $unwind: '$staff' },
            { $project: { staffId: '$_id', name: '$staff.name', resolvedCount: 1, _id: 0 } }
        ]);
        res.json(data);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});
exports.default = router;
