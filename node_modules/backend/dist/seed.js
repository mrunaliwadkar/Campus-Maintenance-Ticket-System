"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const User_1 = require("./models/User");
const Ticket_1 = require("./models/Ticket");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const faker = require('faker');
dotenv_1.default.config();
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/campus-maintenance';
const roles = {
    admins: 3,
    staff: 10,
    students: 100
};
const categories = ['Electrical', 'Plumbing', 'Internet', 'Furniture', 'Cleaning', 'Security', 'Other'];
const priorities = ['Low', 'Medium', 'High', 'Critical'];
const buildings = ['A', 'B', 'C', 'D', 'E'];
const createUsers = async () => {
    const users = [];
    // Admins
    for (let i = 0; i < roles.admins; i++) {
        const name = faker.name.findName();
        const email = `admin${i + 1}@example.com`;
        const passwordHash = await bcryptjs_1.default.hash('Password123!', 10);
        users.push(new User_1.User({ name, email, passwordHash, role: 'admin' }));
    }
    // Staff
    for (let i = 0; i < roles.staff; i++) {
        const name = faker.name.findName();
        const email = `staff${i + 1}@example.com`;
        const passwordHash = await bcryptjs_1.default.hash('Password123!', 10);
        users.push(new User_1.User({ name, email, passwordHash, role: 'staff' }));
    }
    // Students
    for (let i = 0; i < roles.students; i++) {
        const name = faker.name.findName();
        const email = `student${i + 1}@example.com`;
        const passwordHash = await bcryptjs_1.default.hash('Password123!', 10);
        users.push(new User_1.User({ name, email, passwordHash, role: 'student' }));
    }
    await User_1.User.insertMany(users);
    console.log('✅ Users seeded');
    return users;
};
const randomDateInPast = () => {
    const start = new Date();
    start.setMonth(start.getMonth() - 6); // up to 6 months ago
    return faker.date.between(start, new Date());
};
const createTickets = async (users) => {
    const tickets = [];
    const adminIds = users.filter(u => u.role === 'admin').map(u => u._id);
    const staffIds = users.filter(u => u.role === 'staff').map(u => u._id);
    const studentIds = users.filter(u => u.role === 'student').map(u => u._id);
    const ticketCount = faker.datatype.number({ min: 50, max: 100 });
    for (let i = 0; i < ticketCount; i++) {
        const createdBy = faker.random.arrayElement(studentIds);
        const statusOptions = ['Open', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
        const status = faker.random.arrayElement(statusOptions);
        const assignedTo = status !== 'Open' && faker.datatype.boolean() ? faker.random.arrayElement(staffIds) : undefined;
        const createdAt = randomDateInPast();
        const updatedAt = new Date(createdAt.getTime() + faker.datatype.number({ min: 0, max: 14 }) * 24 * 60 * 60 * 1000);
        const ticket = new Ticket_1.Ticket({
            title: faker.lorem.sentence(6),
            description: faker.lorem.paragraphs(2),
            category: faker.random.arrayElement(categories),
            priority: faker.random.arrayElement(priorities),
            building: faker.random.arrayElement(buildings),
            roomNumber: `${faker.datatype.number({ min: 100, max: 499 })}`,
            createdBy,
            assignedTo,
            status,
            createdAt,
            updatedAt,
            statusHistory: [] // will be populated by pre-save hook
        });
        tickets.push(ticket);
    }
    await Ticket_1.Ticket.insertMany(tickets);
    console.log('✅ Tickets seeded');
};
const runSeed = async () => {
    try {
        await mongoose_1.default.connect(mongoUri);
        await mongoose_1.default.connection.db.dropDatabase();
        const users = await createUsers();
        await createTickets(users);
        await mongoose_1.default.disconnect();
        console.log('✅ Seeding complete');
    }
    catch (err) {
        console.error('❌ Seeding error', err);
        process.exit(1);
    }
};
runSeed();
