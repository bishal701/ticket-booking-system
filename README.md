Ticket Booking System
A full-stack ticket booking application built with React, Node.js, Express, TypeScript, and MongoDB. It provides customer booking workflows, seat selection and temporary seat holds, waitlists, QR-code tickets, and separate admin and organiser dashboards.
The frontend is currently configured to connect to a backend running locally at http://localhost:5000. Update the API and Socket.IO URLs before deploying to another host.

Features
Customer
- Register and log in.
- Browse shows and filter by search term, event type, and date.
- View seat availability and select available seats.
- Temporarily hold selected seats before confirming a booking.
- View previous bookings and cancel a booking.
- View a ticket with its QR code.
- Join and view a waitlist for a show and seat category.
- Receive live seat-status updates through Socket.IO.
Organiser
- Create events and schedule shows at available venues.
- View event summaries and revenue information.
Admin
- Create and view venues.
- Configure seat categories, rows, seats, and prices.
- Generate a venue's seat layout.
Backend
- JWT authentication and role-based access for CUSTOMER, ORGANISER, and ADMIN.
- Password hashing with bcryptjs.
- MongoDB data management with Mongoose.
- Multi-seat holds and booking operations using MongoDB transactions.
- QR-code ticket generation and SMTP-based ticket-email functionality.
- Real-time seat updates using Socket.IO.
Technology Stack

Part	Technologies
Frontend	React, Vite, JavaScript, Axios, Socket.IO Client
Backend	Node.js, Express, TypeScript
Database	MongoDB, Mongoose
Authentication	JSON Web Tokens (JWT), bcryptjs
Real-time updates	Socket.IO
Tickets and email	qrcode, Nodemailer

Project Structure

ticket-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── controllers/     # Request handlers
│   │   ├── middleware/      # Authentication and role checks
│   │   ├── models/          # Mongoose models
│   │   ├── routes/          # API routes
│   │   ├── services/        # Booking, seats, waitlist, tickets, sockets, email
│   │   └── server.ts        # Express and Socket.IO server
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── services/        # API and Socket.IO clients
│   │   ├── App.jsx          # Customer application
│   │   ├── AdminDashboard.jsx
│   │   └── OrganiserDashboard.jsx
│   └── package.json
├── .gitignore
├── package.json
└── README.md

Prerequisites
- Node.js and npm.
- MongoDB that supports transactions. The booking and multi-seat-hold services use transactions, so use MongoDB Atlas or configure local MongoDB as a replica set.

