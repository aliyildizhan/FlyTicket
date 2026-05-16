# FlyTicket - Flight Booking & Management System ✈️
**Course:** CENG-3502 Final Assignment  

FlyTicket is a full-stack flight booking and management web application. It features a public-facing frontend for users to search and book flights, alongside a secure, password-protected Admin Dashboard for managing flight schedules and viewing passenger bookings.

## 🛠️ Technology Stack
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6)
* **Backend:** Node.js, Express.js
* **Database:** MySQL (Relational Database)
* **Security:** `bcrypt` (Password Hashing), CORS

## ✨ Core Features
* **Dynamic Search:** Users can filter flights by origin, destination, and exact departure dates (formatted localized to DD/MM/YYYY).
* **Automated Scheduling Rules:** The backend strictly prevents flight clashing (a plane cannot be scheduled to fly from the same city at the exact same hour).
* **Cascading Database Logic:** Using SQL `JOIN`s and `ON DELETE CASCADE`, modifying or deleting a flight automatically updates or removes associated passenger tickets in real-time.
* **Secure Admin Panel:** Login-protected dashboard with full CRUD (Create, Read, Update, Delete) capabilities for flights. Passwords are encrypted using enterprise-grade `bcrypt` hashing.
* **Data Validation:** Frontend and backend form inputs block negative numbers and strictly enforce data integrity before writing to the database.
* **Dynamic Data Loading:** Automatically fetches and populates all 81 Turkish cities (`01` through `81`) directly from the database to the UI.

## 🚀 Setup & Installation Instructions

### 1. Database Setup
1. Open MySQL Workbench.
2. Run the provided `flyticket.sql` file to build the database schema and insert the initial 81 cities and default admin data.
3. *(Optional)* Run the sample data query provided during development to populate the database with 50 flights and 50 tickets.

### 2. Backend Setup
1. Open a terminal and navigate to the `backend` folder.
2. Install the required Node dependencies:
   ```bash
   npm install express mysql2 cors bcrypt
   ```
3. Open `server.js` and ensure the MySQL connection credentials (`user`, `password`) match your local MySQL environment setup.
4. Start the server:
   ```bash
   node server.js
   ```
   *The backend will run on `http://localhost:3000`.*

### 3. Frontend Setup
1. Open the `frontend/index.html` file in any modern web browser to access the user portal.
2. Open `frontend/admin-login.html` to access the Admin Panel.
3. **Default Admin Credentials:**
   * **Username:** `admin`
   * **Password:** `admin123` *(Note: This is verified against the bcrypt hash stored in the DB)*

## 📡 API Endpoints Reference

### Public Routes
* `GET /cities` - Fetches all 81 Turkish cities dynamically for dropdown menus, ordered alphabetically.
* `GET /flights` - Retrieves all currently scheduled flights.
* `GET /search?from=&to=&date=` - Filters flights based on search parameters (Origin, Destination, Date).
* `POST /flights/book` - Processes a new passenger ticket and automatically reduces the available seat count on the target flight.

### Admin Routes (Protected via Local Storage Token)
* `POST /admin/login` - Authenticates admin credentials using bcrypt comparison.
* `GET /admin/bookings` - Fetches all passenger tickets across all flights (Utilizes SQL `JOIN` across `Ticket`, `Flight`, and `City` tables).
* `POST /flights` - Creates a new flight (Enforces clash-prevention logic).
* `PUT /flights/:id` - Updates an existing flight's details.
* `DELETE /flights/:id` - Removes a flight and all associated tickets via SQL cascading.

---
*Developed for CENG-3502.*