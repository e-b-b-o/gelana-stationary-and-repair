First, do not over-engineer the project. Keep everything simple, clean, maintainable, and production-ready while following the existing architecture and coding style of the project.

Your task is to fully complete the Booking feature.

Requirements:

1. Backend

- Finish implementing the booking feature completely.
- Keep the existing architecture (routes, controllers, services, validation, middleware).
- Add any missing CRUD operations that are actually needed.
- Add proper request validation using the project's existing validation approach.
- Add proper error handling using the existing AppError and catchAsync patterns.
- Ensure authenticated users can only access their own bookings.
- Ensure admins can access all bookings.
- Ensure all database queries follow the existing project style using raw SQL with pg.
- Follow the same naming conventions already used throughout the backend.
- Do not introduce unnecessary abstractions or over-engineer the solution.

2. Booking Status
   Support the following statuses:

- pending
- reviewed
- in_progress
- completed
- cancelled

Only admins should be able to change booking status.

3. Admin Notes
   Admins should be able to write notes/messages for each booking.

Users should:

- be able to read the admin notes
- NOT be able to modify them
- NOT be able to reply

4. Frontend
   Refactor the existing booking frontend to match the backend.

The frontend should:

- only send data that the backend expects
- only display data returned by the backend
- remove old localStorage logic if it still exists
- remove unused fields
- use the existing project styling and UI components
- keep the UI consistent with every other page

5. User Bookings
   Create a professional page where authenticated users can view all of their bookings.

Each booking should display:

- device information
- service type
- preferred date
- booking status
- admin notes (if available)
- creation date

6. Admin Dashboard
   Integrate bookings into the admin dashboard.

Admins should be able to:

- view every booking
- filter by status if appropriate
- change booking status
- write/edit admin notes

7. Explain Everything

Create or update project_audit.md.

Document:

- every file modified
- every endpoint added
- every database change
- every frontend change
- every design decision
- every API request and response involved

Explain everything clearly in the order you implemented it so I can learn from it.

Do not modify unrelated features.
