# 🏛️ Campus Maintenance Ticket System

An elegant, modern, and robust full-stack campus maintenance management platform. The application enables students, maintenance staff, and administrators to seamlessly report, track, assign, and resolve maintenance issues across a campus.

Built as an **npm Workspaces Monorepo** with a **React + TypeScript** frontend and a **Node.js + Express + TypeScript** backend, it features real-time notifications via **Socket.io**, automated local database setup, and rich analytical insights.

---

## ✨ Features

### 👥 Role-Based Portals & Workflows
*   **👨‍🎓 Students / Requesters**:
    *   Create maintenance tickets with details (title, description, category, location, priority, and attachments).
    *   Track the real-time status of submitted tickets.
    *   Provide feedback or add comments to active tickets.
*   **🛠️ Maintenance Staff / Technicians**:
    *   View all tickets assigned specifically to them.
    *   Update ticket progress, change status (e.g., *In Progress*, *Resolved*), and add comments.
*   **👑 Administrators**:
    *   Access a comprehensive dashboard featuring real-time system analytics.
    *   View, filter, and search all tickets across the campus.
    *   Assign/re-assign tickets to specific maintenance staff members.
    *   Manage user roles and oversee campus-wide maintenance health.

### ⚡ Technical Highlights
*   **🔌 Real-Time Communication**: Instant updates and status changes pushed immediately to dashboards using **Socket.io**.
*   **📊 Interactive Analytics**: Rich analytics showing ticket distribution by category, priority, status, and average resolution turnaround times.
*   **📦 Zero-Config Local Development**: Automatically spins up an **in-memory MongoDB server** in development mode so you don't have to install or configure database instances locally.
*   **🎨 Premium UI**: Styled with **Tailwind CSS** and **Shadcn UI** components, providing a clean, responsive, and modern look.

---

## 🛠️ Tech Stack

### Frontend
*   **Framework**: [React](https://react.dev/) + [Vite](https://vitejs.dev/) (TypeScript)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/)
*   **State & Data Fetching**: [TanStack React Query](https://tanstack.com/query/latest) & [Axios](https://axios-http.com/)
*   **Real-Time Sync**: [Socket.io Client](https://socket.io/docs/v4/client-api/)
*   **Routing**: [React Router DOM](https://reactrouter.com/)

### Backend
*   **Runtime**: [Node.js](https://nodejs.org/) + [Express](https://expressjs.com/) (TypeScript)
*   **Database**: [MongoDB](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/) (with [mongodb-memory-server](https://github.com/nodemain/mongodb-memory-server) fallback for local dev)
*   **Real-Time Server**: [Socket.io](https://socket.io/)
*   **Authentication**: [JSON Web Tokens (JWT)](https://jwt.io/) & [BcryptJS](https://github.com/dcodeIO/bcrypt.js)
*   **File Uploads**: [Multer](https://github.com/expressjs/multer)
*   **Validation**: [Joi](https://joi.dev/)

---

## 📂 Project Structure

```text
📂 Campus Maintenance Ticket System
├── 📂 backend
│   ├── 📂 src
│   │   ├── 📂 middleware    # Auth & role authorization middlewares
│   │   ├── 📂 models        # Mongoose schemas (User, Ticket)
│   │   ├── 📂 routes        # API Endpoints (auth, tickets, analytics)
│   │   ├── 📄 app.ts        # Express & Socket.io server initialization
│   │   ├── 📄 socket.ts     # Socket.io connection and event handling
│   │   └── 📄 seed.ts       # Database seeder script
│   ├── 📄 package.json
│   └── 📄 tsconfig.json
│
├── 📂 frontend
│   ├── 📂 src
│   │   ├── 📂 context       # React Context (Auth State)
│   │   ├── 📂 pages         # Dashboards (Admin, Staff, Student), Login, Register
│   │   ├── 📄 App.tsx       # Routing and layout configuration
│   │   ├── 📄 api.ts        # Axios client instance
│   │   └── 📄 main.tsx      # Application entry point
│   ├── 📄 package.json
│   ├── 📄 tailwind.config.js
│   └── 📄 vite.config.ts
│
├── 📄 package.json          # Monorepo workspaces definition
└── 📄 README.md
```

---

## 🚀 Getting Started

### 📋 Prerequisites
Make sure you have the following installed on your machine:
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   [npm](https://www.npmjs.com/) (v9 or higher recommended)

---

### 📥 Installation

1.  **Clone the repository**:
    ```bash
    git clone <repository-url>
    cd "Campus Maintenance Ticket System"
    ```

2.  **Install dependencies** (run from the root directory to install all workspaces dependencies):
    ```bash
    npm install
    ```

---

### ⚙️ Environment Configuration

By default, the backend runs in development mode using an **in-memory MongoDB database**, meaning **no external database setup is required** to try the project out! 

To configure a production database or custom JWT settings, create a `.env` file inside the `backend` directory:

```env
# backend/.env
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://<username>:<password>@your-cluster.mongodb.net/campus-maintenance
JWT_SECRET=your_super_secret_jwt_key
```

---

### 🧪 Seeding the Database

To populate the database with mock data (including admin, staff, and student accounts along with initial tickets), run the seeder script:

```bash
# Seed the backend database
npm run seed --workspace=backend
```

This will create:
*   **Admin Account**: `admin@campus.edu` / password: `Password123`
*   **Staff Account**: `staff@campus.edu` / password: `Password123`
*   **Student Account**: `student@campus.edu` / password: `Password123`

---

### 💻 Running the Application

To start both the frontend and backend development servers concurrently:

```bash
npm run dev
```

*   **Frontend**: Opens at [http://localhost:5173](http://localhost:5173)
*   **Backend**: Runs at [http://localhost:5000](http://localhost:5000)

---

## 🧪 Testing

To run backend test suites (using Jest and MongoDB Memory Server):

```bash
npm run test --workspace=backend
```

---

## 🛡️ License

This project is licensed under the [MIT License](LICENSE).
