# Database Design

## 1. Database Overview

Eventify uses **PostgreSQL** as its database and **Prisma ORM** to interact with it.

The database has three main models:

- **User:** Stores registered users and administrators, including their account details and roles.
- **Event:** Stores event information, ticket prices, dates, and seat availability.
- **Booking:** Stores ticket reservations, connecting users with the events they book.

These models are maintained in separate Prisma files under `backend/prisma/models/`.

## 2. Entity Relationships

A user can make multiple bookings, and an event can have multiple bookings.

Each booking belongs to exactly one user and one event.

The Booking model connects Users and Events while also storing information such as ticket quantity, booking amount, and booking status.

## 3. Database Models

### User

Stores account and authentication information.

| Field | Purpose |
|---|---|
| id | Unique user identifier (UUID). |
| name | User's name. |
| email | Unique email address. |
| password | Hashed password. |
| role | USER or ADMIN. |
| createdAt | Account creation time. |
| updatedAt | Last account update time. |

New registrations receive the `USER` role by default. The initial administrator is created using a Prisma seed script.

### Event

Stores event details and ticket availability.

| Field | Purpose |
|---|---|
| id | Unique event identifier (UUID). |
| eventCode | Unique, human-readable event code. |
| name | Event name. |
| venue | Event location. |
| category | Event category. |
| eventDate | Event date and time. |
| ticketPrice | Price of one ticket. |
| totalSeats | Total event capacity. |
| seatsAvailable | Remaining available seats. |
| deletedAt | Timestamp used for soft deletion. |
| createdAt / updatedAt | Record creation and update times. |

Event codes are generated sequentially, such as `EVE_001` and `EVE_002`.

### Booking

Stores ticket reservations made by users.

| Field | Purpose |
|---|---|
| id | Unique booking identifier (UUID). |
| userId | User who made the booking. |
| eventId | Event being booked. |
| numberOfTickets | Number of tickets reserved. |
| totalAmount | Total booking amount at the time of booking. |
| status | CONFIRMED or CANCELLED. |
| createdAt | Time the booking was made. |
| cancelledAt | Time the booking was cancelled, if applicable. |

The booking amount is stored separately so that changes to an event's ticket price do not affect existing bookings.

## 4. Relationships and Constraints

The database uses constraints to prevent invalid or duplicate records.

**Unique constraints**
- User email addresses must be unique.
- Event codes must be unique.

**Foreign keys**
- `Booking.userId` references `User.id`.
- `Booking.eventId` references `Event.id`.
- Referenced users and events cannot be physically deleted while bookings depend on them.

**Check constraints**

PostgreSQL enforces important rules:

- Ticket prices and booking amounts cannot be negative.
- Total event seats must be greater than zero.
- Available seats cannot be negative or exceed total capacity.
- A booking must contain at least one ticket.
- Confirmed bookings cannot have a cancellation timestamp.
- Cancelled bookings must have a cancellation timestamp.

## 5. Indexes

Indexes help the database retrieve frequently requested records more efficiently.

| Index | Purpose |
|---|---|
| `events(deletedAt, eventDate)` | Helps retrieve upcoming, non-deleted events. |
| `events(deletedAt, category)` | Helps filter events by category. |
| `bookings(userId, createdAt)` | Helps retrieve a user's booking history. |
| `bookings(eventId, status)` | Helps find confirmed bookings for an event. |

## 6. Important Design Decisions

- **UUIDs:** Used as primary keys for users, events, and bookings.
- **Enums:** Restrict user roles and booking statuses to predefined values.
- **Decimal:** Used for ticket prices and booking amounts to avoid floating-point precision issues.
- **Event codes:** Sequential codes provide a human-readable alternative to UUIDs.
- **Timestamps:** Timezone-aware timestamps are used for event schedules and record tracking.
- **Soft deletion:** Events are marked as deleted instead of being physically removed, preserving booking history.
- **Snapshot pricing:** Each booking stores its total amount at the time of booking, independently of future event price changes.

## 7. Data Integrity

Data integrity is maintained through a combination of database constraints and application logic.

- Database constraints prevent invalid seat counts, negative amounts, duplicate identifiers, and inconsistent booking statuses.
- Foreign keys preserve relationships between users, events, and bookings.
- Soft deletion keeps historical records available.
- Application transactions ensure that booking creation, seat updates, and cancellations are handled together, preventing inconsistent seat availability during simultaneous requests.

This design keeps the database structure simple while preserving booking history and protecting important data relationships.