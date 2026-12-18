# Product Requirements Document

## Full Stack Assignment: Request Workflow

### 1. Problem statement

Organizations need a structured way to create and review requests. The system must enforce role permissions, validate inputs, and block unauthorized or invalid status changes.

### 2. Scope

Build a small full-stack web application using Next.js App Router. Users can create, submit, review, and manage requests through a defined workflow. Workflow rules are enforced by API routes on the server.

### 3. Users and roles

- **Creator:** creates and submits requests; can cancel a request before it is approved.
- **Reviewer:** approves or rejects submitted requests.

### 4. Entities

- **User:** `id`, `role` (`Creator` or `Reviewer`).
- **Request:** `id`, `title`, `description`, `status`, `createdBy`.

### 5. Status workflow

Requests start as **Draft**. Creators can submit them for review. Reviewers can approve or reject submitted requests. Creators can cancel requests before approval. Approved requests cannot be cancelled.

### 6. User stories and acceptance criteria

#### Story 1: Create a draft

As a Creator, I want to create a draft request so I can prepare it before submission.

- Title and description are required.
- New requests default to Draft.
- Missing or invalid fields return validation errors.

#### Story 2: Submit a draft

As a Creator, I want to submit a draft request for review.

- Draft can transition to Submitted.
- Only Creators can submit.
- Invalid transitions return a clear error response.

#### Story 3: Review a submitted request

As a Reviewer, I want to approve or reject submitted requests.

- Only Submitted requests can transition to Approved or Rejected.
- Only Reviewers can approve or reject.
- Role and transition checks run on the backend.

#### Story 4: Cancel a request

As a Creator, I want to cancel a request before approval.

- Requests can be cancelled only before they are Approved.
- Invalid transitions are rejected with clear errors.

### 7. Functional requirements

- Enforce role-based permissions on the backend.
- Validate all status transitions on the backend.
- Return structured errors for invalid transitions.
- Provide an API to retrieve requests.
- Validate input payloads.

### 8. Non-functional requirements

- Use modular, maintainable code with separate API and business logic.
- Return appropriate HTTP status codes.
- Run locally without additional infrastructure.
- Include setup instructions, assumptions, and design decisions in the README.

### 9. Technical requirements

- Next.js App Router and TypeScript.
- API routes for backend logic.
- Zod for payload validation.
- A centralized status transition validation function.
- In-memory storage is acceptable; a database is optional.

### 10. Submission requirements

- Publish the code to a public GitHub repository.
- Include a README with setup instructions and assumptions.
- Use meaningful commit messages.
