# Ticket Booking System

A full-stack ticket booking application built with **React**, **Node.js**, **Express**, **TypeScript**, and **MongoDB**. It provides customer booking workflows, seat selection and temporary seat holds, waitlists, QR-code tickets, and separate admin and organiser dashboards.

> The frontend is currently configured to connect to a backend running locally at `http://localhost:5000`. Update the API and Socket.IO URLs before deploying to another host.

## Features

### Customer
- Register and log in.
- Browse shows and filter by search term, event type, and date.
- View seat availability and select available seats.
- Temporarily hold selected seats before confirming a booking.
- View previous bookings and cancel a booking.
- View a ticket with its QR code.
- Join and view a waitlist for a show and seat category.
- Receive live seat-status updates through Socket.IO.

### Organiser
- Create events and schedule shows at available venues.
- View event summaries and revenue information.

### Admin
- Create and view venues.
- Configure seat categories, rows, seats, and prices.
- Generate a venue's seat layout.

### Backend
- JWT authentication and role-based access for `CUSTOMER`, `ORGANISER`, and `ADMIN`.
- Password hashing with `bcryptjs`.
- MongoDB data management with Mongoose.
- Multi-seat holds and booking operations using MongoDB transactions.
- QR-code ticket generation and SMTP-based ticket-email functionality.
- Real-time seat updates using Socket.IO.

## Technology Stack

| Part | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, Axios, Socket.IO Client |
| Backend | Node.js, Express, TypeScript |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Real-time updates | Socket.IO |
| Tickets and email | `qrcode`, Nodemailer (SMTP) |

## Project Structure

```text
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
```

## Prerequisites

- Node.js and npm.
- MongoDB that supports transactions. The booking and multi-seat-hold services use transactions, so use MongoDB Atlas or configure local MongoDB as a replica set.

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/bishal701/ticket-booking-system.git
cd ticket-booking-system
```

### 2. Install and configure the backend

```bash
cd backend
npm install
```

Create `backend/.env` and add your own values:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
SEAT_HOLD_MINUTES=10
WAITLIST_OFFER_MINUTES=5

# Optional: configure these to send ticket emails
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email_address
SMTP_PASS=your_email_app_password
```

The code defaults to a 10-minute seat hold and a 5-minute waitlist offer. The values can be changed using the environment variables above. Do not commit `.env` or share its credentials; the repository's `.gitignore` excludes environment files.

Start the backend:

```bash
npm run dev
```

The API runs at `http://localhost:5000` by default.

### 3. Install and start the frontend

Open a **second terminal** in the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (commonly `http://localhost:5173`).

The frontend API client is configured in `frontend/src/services/api.js`, and the Socket.IO client is configured in `frontend/src/services/socket.js`. Both currently point to `localhost`; update them when using a different backend host.

## Main API Routes

The backend mounts routes under `/api`. These are selected routes implemented in the project:

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Register an account |
| `POST` | `/api/auth/login` | Log in |
| `GET` | `/api/events` | List events |
| `POST` | `/api/events` | Create an event (organiser/admin) |
| `GET` | `/api/venues` | List venues |
| `POST` | `/api/venues` | Create a venue (admin) |
| `GET` | `/api/shows` | List shows |
| `POST` | `/api/shows` | Create a show (organiser/admin) |
| `GET` | `/api/show-seats/:showId` | Get seat availability |
| `POST` | `/api/seat-holds/multi` | Hold multiple seats |
| `POST` | `/api/bookings/confirm` | Confirm a booking |
| `GET` | `/api/bookings/my` | Get the current user's bookings |
| `GET` | `/api/bookings/:bookingId/ticket` | Get a ticket and QR code |
| `POST` | `/api/bookings/:bookingId/cancel` | Cancel a booking |
| `POST` | `/api/waitlist/join` | Join a waitlist |
| `GET` | `/api/organiser/events/:eventId/summary` | Get an event summary |

Protected routes require a valid bearer token and the appropriate role.

## Screenshots

Add screenshots of the running application to a `screenshots/` folder, then embed them here. Useful screens to capture include the show list, seat selection, QR ticket, admin venue setup, and organiser dashboard.

Example:

```md
![Seat selection screen](screenshots/seat-selection.png)
```

## Security Notes

- Keep `backend/.env` and all other environment files private.
- Never commit database connection strings, JWT secrets, SMTP passwords, or other credentials.
- Use a strong, unique `JWT_SECRET` outside development.
- Configure appropriate CORS origins and hosted service URLs before public deployment.

## Future Improvements

- Integrate an online payment provider if payment processing is required.
- Add automated tests for authentication, seat holds, booking, cancellation, and waitlist flows.
- Add deployment configuration and environment-based frontend API URLs.
- Add a dedicated QR-ticket verification workflow for venue entry.

## Author

