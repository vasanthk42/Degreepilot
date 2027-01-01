# DegreePilot

A student-centered academic planning platform designed to simplify degree planning, academic progress tracking, and graduation preparation.

## Overview

DegreePilot addresses a common challenge among college students: navigating complex degree requirements, course prerequisites, and graduation timelines across university systems.

The goal is to provide a centralized, intuitive platform that helps students make informed academic decisions and stay on track toward graduation.

## Current Progress

- Initial application structure
- Academic planning dashboard
- GitHub version control
- Ongoing feature development and interface improvements

## Planned Features

- Degree requirement tracking
- Academic progress visualization
- Course and prerequisite planning
- Personalized semester planning
- Graduation timeline projections
- GPA and credit tracking
- AI-assisted academic planning
- Secure user authentication and data management

## Development Approach

DegreePilot is an independently developed project focused on:

- Modular and maintainable code
- Intuitive user experience
- Reliable application functionality
- Data privacy and security
- Iterative development and testing

## Getting Started

Clone the repository:

```bash
git clone https://github.com/vasanthk42/degreepilot.git
cd degreepilot
```

Refer to the application configuration for dependencies and local development instructions.

## Project Status

Currently in active development. The initial dashboard has been established, with additional academic planning functionality being developed incrementally.

## Developer

**Vasanth Kumaravadivelu**

Computer Science student at Rutgers University–New Brunswick.

Passionate about full-stack development, artificial intelligence, and building software that addresses real-world challenges.

GitHub: https://github.com/vasanthk42


## Backend Implementation

DegreePilot includes a Next.js backend with SQLite
persistence and account-specific course management.

### Security and Data Integrity

- Salted password hashing using scrypt
- Expiring and revocable authentication sessions
- Server-side account authorization
- Protection against cross-account CRUD operations
- Input validation and database constraints
- Duplicate course prevention

### Automated Testing

Run the backend and HTTP integration tests:

    npm run test:backend
    npm run test:backend:http

See [Backend Documentation](docs/secure-backend.md)
for the architecture, endpoints, and testing details.

The backend is functional locally. Dashboard integration
and production deployment are planned next steps.
