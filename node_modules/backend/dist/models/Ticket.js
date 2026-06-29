"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ticket = exports.TicketStatus = void 0;
const mongoose_1 = __importStar(require("mongoose"));
var TicketStatus;
(function (TicketStatus) {
    TicketStatus["Open"] = "Open";
    TicketStatus["Assigned"] = "Assigned";
    TicketStatus["InProgress"] = "In Progress";
    TicketStatus["Resolved"] = "Resolved";
    TicketStatus["Closed"] = "Closed";
})(TicketStatus || (exports.TicketStatus = TicketStatus = {}));
const StatusHistorySchema = new mongoose_1.Schema({
    status: { type: String, enum: Object.values(TicketStatus), required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true }
}, { _id: false });
const TicketSchema = new mongoose_1.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
    building: { type: String, required: true },
    roomNumber: { type: String, required: true },
    photoUrl: { type: String },
    createdBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: Object.values(TicketStatus), default: TicketStatus.Open },
    statusHistory: { type: [StatusHistorySchema], default: [] }
}, { timestamps: true });
// Add initial status to history on creation
TicketSchema.pre('save', function (next) {
    if (this.isNew) {
        this.statusHistory.push({
            status: this.status,
            changedAt: new Date(),
            changedBy: this.createdBy
        });
    }
    next();
});
exports.Ticket = mongoose_1.default.model('Ticket', TicketSchema);
