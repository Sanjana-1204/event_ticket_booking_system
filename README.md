# Eventify — Event Ticket Booking System

A full-stack event discovery and ticket booking application where users can explore events, book tickets, and manage their bookings. Administrators can create and manage events, update seat availability, and oversee event information.

Built with React, TypeScript, Node.js, Express, Prisma, and PostgreSQL.

---

## 1. Features

### For users
- Register and log in securely.
- Browse upcoming events.
- Search and filter events by name, venue, category, date, and ticket price.
- View event details and check ticket availability.
- Book tickets and view the total booking amount.
- View personal booking history.
- Cancel eligible bookings up to the 24-hour cancellation cutoff.

### For administrators
- Create new events.
- Update event details.
- Add seats to existing events.
- Soft-delete events when there are no confirmed bookings.
- Manage event availability while preserving booking history.

---

## 2. Technology Stack

| Area | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite 8 |
| Routing | React Router 7 |
| Styling | Tailwind CSS 4 |
| API communication | Axios |
| Backend | Node.js, Express 5, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma 6 |
| Authentication | JWT, HTTP-only cookies, bcrypt |
| Validation | Zod |
| Testing | Jest, Supertest |
| Code quality | ESLint, Prettier |

---

## 3. Getting Started

Follow these steps to run Eventify on your local machine.

### Prerequisites

Before you begin, make sure you have:

- **Node.js:** Version 20 or later.
- **npm:** Installed with Node.js.
- **PostgreSQL:** Installed and running.
- **Git:** To clone the repository.

You can check whether Node.js and npm are installed by running:

```bash
node -v
npm -v
```

### Step 1: Clone the repository

Open your terminal and run:

```bash
git clone https://github.com/Sanjana-1204/event_ticket_booking_system.git
```

Move into the project directory:

```bash
cd event_ticket_booking_system
```

### Step 2: Install dependencies

The frontend and backend have separate dependencies.

Install the backend dependencies:

```bash
cd backend
npm install
```

Then install the frontend dependencies:

```bash
cd ../frontend
npm install
```

### Step 3: Configure environment variables

The application needs a few configuration values to connect to the database, authenticate users, and communicate between the frontend and backend.

#### Backend configuration

Navigate to the `backend` directory:

```bash
cd backend
```

Create your local environment file:

```bash
cp .env.example .env
```

Open `backend/.env` and configure the following variables:

| Variable | Description |
|---|---|
| `NODE_ENV` | Application environment, such as `development` or `production`. |
| `PORT` | Port on which the backend server runs. Defaults to `4900`. |
| `DATABASE_URL` | PostgreSQL connection URL for the development database. |
| `CORS_ORIGIN` | Frontend URL allowed to communicate with the backend. |
| `JWT_SECRET_KEY` | Secret used to sign and verify authentication tokens (required in production). |
| `ADMIN_NAME` | Name of the initial administrator account. |
| `ADMIN_EMAIL` | Email address of the initial administrator account. |
| `ADMIN_PASSWORD` | Password for the initial administrator account. |

Example database URL:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/eventify?schema=public"
```

Replace `your_password` with your PostgreSQL password and `eventify` with the database name you have created.

Also configure the administrator credentials. These are used by the database seed script to create the initial admin account.

**Important:** Use your own strong secrets and passwords. Never commit your `.env` file to Git.

#### Frontend configuration

Navigate to the `frontend` directory:

```bash
cd ../frontend
```

Create the frontend environment file:

```bash
cp .env.example .env
```

Configure the backend API URL:

```env
VITE_API_BASE_URL="http://localhost:4900/api"
```

This tells the frontend where to send API requests.

---

## 4. Database Setup

Make sure PostgreSQL is running and that the database specified in `DATABASE_URL` exists.

Open a terminal in the `backend` directory.

### Generate Prisma Client

```bash
npm run prisma:generate
```

This generates the Prisma Client used by the backend to communicate with PostgreSQL.

### Run database migrations

```bash
npm run prisma:migrate
```

This creates the database tables and applies the schema constraints and indexes.

### Create the initial administrator

```bash
npm run prisma:seed
```

This runs the seed script and creates the initial administrator account using the credentials configured in `.env`.

The seed operation is safe to run again: it uses an upsert for the configured admin email.

You can optionally inspect your database using Prisma Studio:

```bash
npm run prisma:studio
```

---

## 5. Running the Application

The frontend and backend run independently. Keep them running in two separate terminal windows.

### Start the backend

Open a terminal:

```bash
cd backend
npm run dev
```

The backend runs at:

```text
http://localhost:4900
```

### Start the frontend

Open another terminal:

```bash
cd frontend
npm run dev
```

Open the application in your browser:

```text
http://localhost:5173
```

You can now register a user account or sign in using the administrator credentials created during database seeding.

---

## 6. API Reference

All backend endpoints are prefixed with `/api`.

Authenticated endpoints use the HTTP-only `token` cookie issued during registration or login.

### Health Check

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/health` | Public | Checks whether the backend is running. |

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Registers a new user and issues an authentication cookie. |
| POST | `/api/auth/login` | Public | Authenticates an existing user and issues an authentication cookie. |

### Events

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/events` | Authenticated | Retrieves upcoming, active events. |
| GET | `/api/events/search` | Authenticated | Searches events by name, venue, category, date range, and price range. |
| POST | `/api/events` | Admin | Creates a new event. |
| PUT | `/api/events/:id` | Admin | Updates an existing event. |
| DELETE | `/api/events/:id` | Admin | Soft-deletes an event. |
| POST | `/api/events/:id/add-seats` | Admin | Adds seats to an existing event. |

### Bookings

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/events/:id/book` | Authenticated | Books tickets for an event. |
| GET | `/api/bookings/me` | Authenticated | Retrieves the logged-in user's bookings. |
| POST | `/api/bookings/:id/cancel` | Authenticated | Cancels an eligible booking owned by the logged-in user. |

**Notes:**
- Admin endpoints require the `ADMIN` role.
- Users can only cancel their own bookings.
- Booking cancellation is permitted only when more than 24 hours remain before the event starts.
- Event deletion is a soft delete, preserving historical booking records.
- `GET /api/auth/me` and `POST /api/auth/logout` are not implemented. Authentication state is currently maintained in frontend memory; refreshing the page does not restore the logged-in UI state, and frontend logout clears only that state.

---

## 7. Running Tests

The backend uses Jest and Supertest for automated testing.

### Backend tests

Before running integration tests, create `backend/.env.test` from the example file and configure it with a separate PostgreSQL test database:

```bash
cd backend
cp .env.test.example .env.test
```

Open `backend/.env.test` and set:

```env
TEST_DATABASE_URL="postgresql://postgres:your_password@localhost:5432/eventify_test?schema=public"
JWT_SECRET_KEY="test-only-secret-key-for-jwt-signing_auth"
```

**Important:** Never point the test configuration at your development database. The integration test setup uses the test database and may create or delete records.

Apply the database migrations to the test database before running integration tests.

From the `backend` directory:

```bash
# Run all tests
npm test

# Run integration tests
npm run test:integration

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Frontend checks

The frontend currently does not have an automated test runner configured.

You can run the available quality checks from the `frontend` directory:

```bash
npm run typecheck
npm run lint
npm run format:check
npm run build
```

---

## 8. Screenshots

### 1. Authentication
![Login Page](/docs/screenshots/LoginPage.png)
![Registration Page](/docs/screenshots/RegisterPage.png)

### 2. Upcoming Events
![Upcoming Events](/docs/screenshots/UpcomingEventsPage.png)

### 3. Search and Filters
![Search and Filters](/docs/screenshots/EventsFilterPage.png)

### 4. My Bookings
![My Bookings](/docs/screenshots/UserConfirmBookingsPage.png)
![Booking Confirmation](/docs/screenshots/UserMyBookingsPage.png)

### 5. Admin Event Management
![Admin Events View](/docs/screenshots/AdminViewEventsPage.png)
![Create Event](/docs/screenshots/AdminCreateEventPage.png)
![Delete Event](/docs/screenshots/DeleteEventPage.png)
![Delete Validation](/docs/screenshots/DeleteValidationPage.png)

---

Additional documentation is available in the [`docs/`](docs/) directory.

- [Architecture](docs/ARCHITECTURE.md)
- [Database Design](docs/DATABASE_DESIGN.md)
- [Business Decisions](docs/BUSINESS_DECISIONS.md)
- [Technical Decisions](docs/TECHNICAL_DECISIONS.md)
- [AI Usage](docs/AI_USAGE.md)

---

## 10. License

This project was developed as part of a software engineering assessment.
