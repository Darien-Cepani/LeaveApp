### Lufthansa Interview Project

A leave management system for employees to apply for and manage their leave requests.

**Tech Stack**  
- Frontend: React, Vite  
- Backend: Spring Boot  
- Database: MySQL  
- Containerization: Docker, Docker Compose  
- Mailhog: Mailhog
- Testing: Swagger, JUnit, Mockito, log4j

**Extras**  
- Animations: Framer Motion  
- UI/UX: shadcn-ui, Tailwind CSS  
- HTTP Client: Axios

I used docker to easily distribute the entire app (React Frontend, Spring Boot Backend, MySQL DB, MailHog server etc.)
This project was great and helped me learn a lot about Spring, SpringBoot, Java, etc.
Also made a little logo for the app and worked a lot on the UI/UX and design.

**Mistake on my part:**
I tunnel-visioned on learning and building the app and forgot to properly initialise the git repo and commit the code periodically for every new change, fix and feature. I simply forgot but I know how to use git and I will make sure to use it properly in the future.

**Difficulties Faced While Building This App**
- Learning and integrating Spring Boot, Spring Security, JPA, and JWT-based authentication from scratch.
- Designing a relational schema and wiring it to JPA entities and repositories without prior production experience.
- Configuring Docker Compose for a full stack (MySQL, Spring Boot Backend, React Frontend, MailHog) and handling cross-container networking.
- Debugging environment-specific issues (e.g., DB connection, ports, profiles) between local runs and Dockerized runs.
- Managing frontend–backend integration (CORS, API paths, auth headers) and keeping TypeScript types and backend DTOs aligned.

**Future Improvements**
- Improving the backend and frontend by adding more features, such as a leave approval workflow.
- Adding more tests to the backend to ensure that every part of the code is working as intended.
- Better error handling and logging.
- Properly use git next time.

#### Full stack via Docker Compose (DB + Backend + Frontend + MailHog)

1. From project root (`LeaveApp`), build and start:

   ```bash
   docker compose up -d --build
   ```

2. Access UIs:

   - App:     http://localhost:5173 (React Frontend)
   - API:     http://localhost:8080/api (Spring Boot Backend)
   - Swagger: http://localhost:8080/swagger-ui/index.html (public just for testing)
   - MailHog: http://localhost:8025 (for testing)

3. Stop stack:

   ```bash
   docker compose down
   ```