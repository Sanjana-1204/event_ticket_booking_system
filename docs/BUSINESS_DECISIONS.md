# Business Decisions

This document explains why I made certain business building Eventify. The decisions documented here were made based on the assessment requirements, available time, and the need to prioritize the most important functionality. With more time and a broader scope, I would revisit several of these choices, explore more comprehensive approaches, and improve the application further. These decisions reflect the scope of this assessment rather than the limitations of what the application could eventually become.

## 1. Authentication and User Roles

### Email Normalization
- **Why I chose it:** To treat emails with different letter casing as the same address and avoid duplicate accounts.
- **Future improvement:** Add email verification to confirm that users own their registered email addresses.

### Minimum Password Length
- **Why I chose it:** To enforce a basic level of password security by requiring at least 8 characters.
- **Future improvement:** Add stronger password checks and a password reset flow.

### Restricting Public Registration to Users
- **Why I chose it:** To prevent users from granting themselves administrator access during registration.
- **Future improvement:** Allow existing admins to invite or promote users through a controlled admin interface.

### Creating the Initial Admin Through a Seed Script
- **Why I chose it:** To create the first admin account safely without exposing an admin registration endpoint.
- **Future improvement:** Use a secure one-time setup process or secrets manager for production environments.

### Using Only USER and ADMIN Roles
- **Why I chose it:** The application only needs two levels of access, so a more complex role and permission system would be unnecessary.
- **Future improvement:** Introduce more specific roles and permissions if the application grows to support different types of staff.

## 2. Event Management

### Automatic Event Code Generation
- **Why I chose it:** To keep event codes consistent and unique without requiring admins to enter them manually.
- **Future improvement:** Support custom event code formats if organizers need them.

### Soft Deletion of Events
- **Why I chose it:** To preserve event records and their booking history instead of permanently removing data.
- **Future improvement:** Add an admin archive where deleted and completed events can be viewed separately.

### Preventing Deletion of Events with Confirmed Bookings
- **Why I chose it:** To avoid removing events that users have already booked tickets for.
- **Future improvement:** Introduce an event cancellation process that can notify booked users and handle refunds or cancellations.

### Restricting Event Updates After Bookings
- **Why I chose it:** To protect users from unexpected changes to important event details such as price, venue, and date after booking.
- **Future improvement:** Allow important changes through a formal rescheduling process that informs affected users.

### Protecting Event Capacity
- **Why I chose it:** To ensure that event capacity never falls below the number of tickets already booked.
- **Future improvement:** Maintain a history of capacity changes for better tracking.

### Calculating Available Seats Automatically
- **Why I chose it:** To keep available seats consistent with the event's total capacity and confirmed bookings.
- **Future improvement:** Derive available seats entirely from booking records instead of allowing direct updates.

### Adding Seats Through a Separate Action
- **Why I chose it:** To give admins a straightforward way to increase capacity without manually changing multiple seat values.
- **Future improvement:** Maintain a record of when seats were added and which admin performed the action.

## 3. Booking and Cancellation

### 24-Hour Cancellation Window
- **Why I chose it:** To give organizers more predictable attendance numbers and prevent last-minute cancellations.
- **Future improvement:** Make cancellation deadlines configurable for different events.

### Retaining Booking History
- **Why I chose it:** To preserve confirmed and cancelled bookings instead of permanently deleting reservation records.
- **Future improvement:** Add filters and pagination as booking history grows.

### Saving the Booking Amount at Purchase Time
- **Why I chose it:** To preserve the amount a user agreed to pay, even if the event's ticket price changes later.
- **Future improvement:** Support separate pricing details for taxes, fees, and discounts if pricing becomes more complex.

### Using Transactions for Booking and Cancellation
- **Why I chose it:** To ensure that booking records and seat availability are updated together, preventing inconsistent data and overbooking during simultaneous requests.
- **Future improvement:** Add more concurrency tests and introduce temporary seat reservations if a payment checkout process is added.

## 4. Database Integrity

### Adding Database Constraints
- **Why I chose it:** To provide an additional layer of protection against invalid data, even if application-level validation is missed.
- **Future improvement:** Review and update constraints as new features and booking statuses are introduced.