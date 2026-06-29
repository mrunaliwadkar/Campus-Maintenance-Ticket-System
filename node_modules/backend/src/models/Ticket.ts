import mongoose, { Document, Schema } from 'mongoose';

export enum TicketStatus {
  Open = 'Open',
  Assigned = 'Assigned',
  InProgress = 'In Progress',
  Resolved = 'Resolved',
  Closed = 'Closed'
}

export interface IStatusHistory {
  status: TicketStatus;
  changedAt: Date;
  changedBy: mongoose.Types.ObjectId; // user id
}

export interface ITicket extends Document {
  title: string;
  description: string;
  category: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  building: string;
  roomNumber: string;
  photoUrl?: string;
  createdBy: mongoose.Types.ObjectId;
  assignedTo?: mongoose.Types.ObjectId;
  status: TicketStatus;
  statusHistory: IStatusHistory[];
  createdAt: Date;
  updatedAt: Date;
}

const StatusHistorySchema = new Schema<IStatusHistory>(
  {
    status: { type: String, enum: Object.values(TicketStatus), required: true },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { _id: false }
);

const TicketSchema = new Schema<ITicket>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], required: true },
    building: { type: String, required: true },
    roomNumber: { type: String, required: true },
    photoUrl: { type: String },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: Object.values(TicketStatus), default: TicketStatus.Open },
    statusHistory: { type: [StatusHistorySchema], default: [] }
  },
  { timestamps: true }
);

// Add initial status to history on creation
TicketSchema.pre<ITicket>('save', function (next) {
  if (this.isNew) {
    this.statusHistory.push({
      status: this.status,
      changedAt: new Date(),
      changedBy: this.createdBy
    });
  }
  next();
});

export const Ticket = mongoose.model<ITicket>('Ticket', TicketSchema);
