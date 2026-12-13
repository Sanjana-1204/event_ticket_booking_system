# Architecture

This document explains how Eventify (Event Ticket Booking System) is structured and how its frontend, backend, and database work together.

## 1. System Overview

Eventify uses a client-server architecture with three main components:

- **Frontend:** A React and TypeScript application that provides the user interface for browsing events, booking tickets, managing bookings, and administering events.
- **Backend:** A Node.js, Express, and TypeScript REST API that handles requests, authentication, validation, and application logic.
- **Database:** PostgreSQL stores users, events, and bookings. Prisma is used to interact with the database.

The frontend communicates with the backend through HTTP requests. The backend processes these requests and reads or updates data in PostgreSQL.

## 2. Frontend Architecture

The frontend follows a feature-based structure. Code is grouped according to the functionality it supports:

- **Auth:** Registration, login, and authentication state.
- **Events:** Event listing, searching, filtering, event details, and ticket booking.
- **Bookings:** Booking history and cancellation.
- **Admin:** Event creation, updates, deletion, and seat management.
- **Shared:** Reusable components, API utilities, types, and common helpers.

React Router manages navigation between pages, while a shared layout provides consistent navigation across the application.

A centralized Axios client handles communication with the backend. Feature-specific API services use this client to make requests, while shared error handling provides consistent feedback to the UI.

Authentication state is maintained through a React context. The backend issues an HTTP-only JWT cookie during login or registration, which the browser sends with subsequent API requests.

**Current limitation:** Authentication state is held in memory. Since there is no session-restoration endpoint yet, refreshing the page resets the frontend's user state and requires the user to log in again.

## 3. Backend Architecture

The backend follows a modular, layered architecture. Features such as authentication, users, events, and bookings are organized into separate modules.

Each module separates responsibilities across different layers:

| Layer | Responsibility |
|---|---|
| Routes | Define API endpoints and attach the required middleware. |
| Middleware | Handle authentication, authorization, request validation, and error handling. |
| Controllers | Receive HTTP requests, call the appropriate services, and return responses. |
| Services | Contain business logic and enforce application rules. |
| Repositories | Handle database operations using Prisma. |

This separation keeps HTTP handling, business logic, and database access independent of one another.

The application also separates Express configuration from server startup. This allows the Express application to be initialized independently, which is useful when running automated tests.

## 4. How a Booking Request Works

Consider a user booking tickets for an event.

1. The user selects an event and ticket quantity in the frontend.
2. The frontend sends a booking request to the backend, including the authentication cookie.
3. The backend verifies the user's identity and validates the request.
4. The booking controller passes the request to the booking service.
5. The service checks the booking rules and asks the repository to perform the database operation.
6. The repository uses Prisma and a database transaction to update available seats and create the booking together.
7. The backend returns the booking confirmation to the frontend.

If the booking cannot be completed, the backend returns an appropriate error response instead of creating an invalid booking.

## 5. Authentication and Database Access

### Authentication and Authorization

Eventify uses JWT-based authentication stored in HTTP-only cookies.

- Users register and log in using their email and password.
- Passwords are hashed using bcrypt before being stored.
- The backend issues a JWT after successful registration or login.
- Authentication middleware verifies the token on protected routes.
- Authorization middleware checks whether the authenticated user has the required role.

The application has two roles: `USER` and `ADMIN`. Normal registration always creates a `USER` account. The initial admin account is created through a Prisma seed script.

Admin-only operations, such as creating and updating events, require the `ADMIN` role. Users can access and manage only their own bookings.

### Database Access

All database queries are handled through repositories using Prisma.

Services contain business logic but do not directly query the database. Controllers and middleware also do not access Prisma directly.

This keeps database operations in one place and makes the responsibilities of each layer easier to understand and maintain.

