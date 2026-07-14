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

new instructioins

# Project Enhancement Instructions

## Objective

Your task is to take this existing application and transform it into a fully functional, production-ready, professional e-commerce platform.

The work should be done carefully by understanding the existing codebase, architecture, design system, and future plans before making changes.

The final result should feel like a modern commercial e-commerce application, not a simple student project.

---

# Phase 1: Understand The Project

Before making any changes:

1. Read and understand the entire project structure.
2. Review the current frontend and backend architecture.
3. Read and follow:

- `ROADMAP_PART2.md`

The roadmap should be treated as the source of truth for upcoming features and production readiness requirements.

Understand:

- What features are missing.
- What needs improvement.
- What is incomplete.
- What needs to be redesigned.

Do not blindly implement changes. Understand the purpose behind every modification.

---

# Phase 2: Complete Production Readiness

Implement everything required from the roadmap to make the application fully live and production-ready.

This includes, but is not limited to:

- Completing missing features.
- Fixing incomplete functionality.
- Improving error handling.
- Improving security.
- Improving performance.
- Ensuring frontend and backend communication works correctly.
- Ensuring all flows work from a real user's perspective.

The application should be ready to deploy and use by real customers.

---

# Phase 3: Implement The Admin Dashboard

Build and complete the admin dashboard.

The admin dashboard should be a professional e-commerce management system.

It should include:

- Dashboard overview.
- Product management.
- Category management.
- Inventory management.
- Order management.
- Customer/user management.
- Analytics where applicable.
- Any other necessary e-commerce administration features.

The admin experience should feel similar in quality to modern SaaS/e-commerce platforms.

Focus on:

- Clear information hierarchy.
- Easy navigation.
- Good UX.
- Responsive design.
- Professional data presentation.

---

# Phase 4: Redesign Using shadcn/ui

After functionality is complete, redesign the application using:

- shadcn/ui
- Tailwind CSS
- Modern UI/UX principles

Use shadcn components wherever appropriate.

The goal is to create a polished, professional e-commerce application.

Redesign:

- Admin dashboard.
- Customer-facing pages.
- Authentication pages.
- Product pages.
- Navigation.
- Forms.
- Tables.
- Modals.
- Cards.
- Empty states.
- Loading states.
- Error states.

---

# Design Requirements

## Overall Style

The application should look like a modern professional product.

Take inspiration from:

- Linear
- Vercel
- Stripe
- Shopify
- Modern SaaS dashboards

Do not copy them, but follow similar design principles:

- Clean layouts.
- Good spacing.
- Strong typography.
- Professional color usage.
- Minimal unnecessary elements.
- Smooth interactions.

---

# Existing Design System

First, analyze the current:

- Color palette.
- Branding.
- Layout structure.
- Component patterns.

Prefer keeping the existing identity if it is good.

However, if the current design has problems:

- Poor spacing.
- Outdated layouts.
- Bad UX.
- Unprofessional appearance.
- Inconsistent components.

You are allowed to change the structure, colors, or layout.

Any major design change must have a documented reason.

---

# Specific UI Improvements

Pay special attention to pages that currently feel oversized or unprofessional.

Example:

## Authentication Pages

The login and registration pages currently feel too large.

Improve them by:

- Reducing unnecessary spacing.
- Creating a more compact professional layout.
- Improving visual balance.
- Keeping them modern and simple.

Apply the same principle to any other pages that feel:

- Too large.
- Empty.
- Poorly balanced.
- Unprofessional.

The goal is not to make everything smaller, but to make everything feel intentional.

---

# Responsive Design

Every page must work properly on:

- Desktop.
- Tablet.
- Mobile.

Check:

- Navigation.
- Forms.
- Tables.
- Cards.
- Images.
- Dashboard layouts.

---

# Code Quality Requirements

While implementing:

- Follow existing architecture.
- Avoid unnecessary rewrites.
- Keep code clean and maintainable.
- Reuse existing components when possible.
- Create reusable UI components.
- Follow best practices.

Do not introduce unnecessary dependencies.

---

# Documentation Requirement

Before finishing, create/update documentation explaining all changes.

Create a file:

`IMPLEMENTATION_CHANGES.md`

Include:

## Changed Files

For every modified file:

Example:

File:
src/components/Navbar.tsx

Changes:

Redesigned navigation layout.
Added responsive mobile menu.
Replaced custom buttons with shadcn Button component.

Reason:
The previous navigation was inconsistent and did not scale well on smaller screens.

---

## Added Files/Folders

Document:

- New folders.
- New components.
- New services.
- New utilities.

Explain:

- Why they were created.
- What problem they solve.

---

## Design Decisions

Document major UI/UX changes.

Example:

Change:
Reduced login card size.

Reason:
The previous layout used excessive vertical space and felt more like a landing page than an authentication experience.

Include reasons for:

- Layout changes.
- Component replacements.
- Color changes.
- Structural changes.
- UX improvements.

---

# Important Git Instructions

DO NOT commit anything.

DO NOT run:

- git add
- git commit
- git push

Before committing:

Stop and allow me to review:

- All changed files.
- New files.
- Design decisions.
- Functionality.

I will manually verify everything before any commit happens.

---

# Final Checklist Before Finishing

Confirm:

✅ ROADMAP_PART2.md has been reviewed and implemented.

✅ Application is production-ready.

✅ Admin dashboard is complete.

✅ All pages have modern professional designs.

✅ shadcn/ui has been integrated properly.

✅ Existing branding was respected or improved.

✅ Responsive behavior works.

✅ Authentication pages were improved.

✅ Changes are documented.

✅ No git commits were made.

Wait for my approval before any git operation.
