const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 3000;

const bcrypt = require('bcrypt');

// Middleware
app.use(cors()); // Allows your HTML frontend to talk to this backend
app.use(express.json()); // Allows Express to understand JSON data 

// MySQL Database Connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '774885996', // <-- CHANGE THIS
    database: 'flyticket'
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Successfully connected to the FlyTicket MySQL database!');
});

// A simple test route to make sure it works
app.get('/', (req, res) => {
    res.send('FlyTicket Backend is running smoothly!');
});

// --- API ENDPOINTS ---

// GET /flights - List all flights
app.get('/flights', (req, res) => {
    // We want to join the Flight table with the City table so we get actual city names, not just IDs
    const sqlQuery = `
        SELECT 
            f.flight_id, 
            c1.city_name AS from_city, 
            c2.city_name AS to_city, 
            f.departure_time, 
            f.arrival_time, 
            f.price, 
            f.seats_available
        FROM Flight f
        JOIN City c1 ON f.from_city = c1.city_id
        JOIN City c2 ON f.to_city = c2.city_id
    `;

    db.query(sqlQuery, (err, results) => {
        if (err) {
            console.error('Error fetching flights:', err);
            return res.status(500).json({ error: 'Failed to fetch flights from database' });
        }
        res.json(results); // Send the results back as JSON
    });
});

// ---------------------

// POST /flights - Create a new flight (Admin)
app.post('/flights', (req, res) => {
    // Extract the flight details sent from the frontend
    const { flight_id, from_city, to_city, departure_time, arrival_time, price, seats_total } = req.body;
    
    // When creating a flight, available seats equal total seats initially
    const seats_available = seats_total; 

    // RULE 1 CHECK: Same origin city AND same departure hour
    // DATE_FORMAT checks the Year-Month-Day Hour matching
    const rule1Query = `
        SELECT * FROM Flight 
        WHERE from_city = ? 
        AND DATE_FORMAT(departure_time, '%Y-%m-%d %H') = DATE_FORMAT(?, '%Y-%m-%d %H')
    `;

    db.query(rule1Query, [from_city, departure_time], (err, results1) => {
        if (err) return res.status(500).json({ error: 'Database error on Rule 1' });
        
        if (results1.length > 0) {
            // We found a conflicting flight! Send back an error.
            return res.status(400).json({ error: 'Rule Violation: A flight from this city is already scheduled for this hour.' });
        }

        // RULE 2 CHECK: Same destination city AND same exact arrival time
        const rule2Query = `
            SELECT * FROM Flight 
            WHERE to_city = ? AND arrival_time = ?
        `;

        db.query(rule2Query, [to_city, arrival_time], (err, results2) => {
            if (err) return res.status(500).json({ error: 'Database error on Rule 2' });
            
            if (results2.length > 0) {
                // We found a conflicting arrival! Send back an error.
                return res.status(400).json({ error: 'Rule Violation: A flight is already arriving in this city at this exact time.' });
            }

            // SUCCESS: Both rules passed! Let's insert the new flight into the database.
            const insertQuery = `
                INSERT INTO Flight (flight_id, from_city, to_city, departure_time, arrival_time, price, seats_total, seats_available)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            `;

            db.query(insertQuery, [flight_id, from_city, to_city, departure_time, arrival_time, price, seats_total, seats_available], (err, result) => {
                if (err) {
                    console.error('Insert Error:', err);
                    return res.status(500).json({ error: 'Failed to create flight. Check if city IDs exist.' });
                }
                res.status(201).json({ message: 'Success! Flight created.' });
            });
        });
    });
});

// POST /tickets - Book a ticket
app.post('/tickets', (req, res) => {
    const { passenger_name, passenger_surname, passenger_email, flight_id, seat_number } = req.body;
    
    // Generate a simple random Ticket ID (e.g., TKT-84729)
    const ticket_id = 'TKT-' + Math.floor(Math.random() * 100000); 

    // Step 1: Check if the flight exists and has available seats
    db.query('SELECT seats_available FROM Flight WHERE flight_id = ?', [flight_id], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        if (results.length === 0) return res.status(404).json({ error: 'Flight not found' });

        if (results[0].seats_available <= 0) {
            return res.status(400).json({ error: 'Sorry, this flight is fully booked!' });
        }

        // Step 2: Insert the new ticket into the database
        const insertTicket = `
            INSERT INTO Ticket (ticket_id, passenger_name, passenger_surname, passenger_email, flight_id, seat_number) 
            VALUES (?, ?, ?, ?, ?, ?)
        `;
        
        db.query(insertTicket, [ticket_id, passenger_name, passenger_surname, passenger_email, flight_id, seat_number || null], (err, result) => {
            if (err) return res.status(500).json({ error: 'Failed to book ticket' });

            // Step 3: Decrease the available seats on the flight by 1
            db.query('UPDATE Flight SET seats_available = seats_available - 1 WHERE flight_id = ?', [flight_id], (err, updateResult) => {
                if (err) console.error('Error updating seat count:', err);
                
                res.status(201).json({ 
                    message: 'Ticket booked successfully!', 
                    ticket_id: ticket_id 
                });
            });
        });
    });
});

// GET /tickets/:email - List tickets by user email
app.get('/tickets/:email', (req, res) => {
    const userEmail = req.params.email;
    
    const query = `
        SELECT t.ticket_id, t.passenger_name, t.seat_number, f.from_city, f.to_city, f.departure_time 
        FROM Ticket t
        JOIN Flight f ON t.flight_id = f.flight_id
        WHERE t.passenger_email = ?
    `;

    db.query(query, [userEmail], (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        res.json(results);
    });
});

// DELETE /flights/:id - Delete a flight (Admin only)
app.delete('/flights/:id', (req, res) => {
    const flight_id = req.params.id;
    
    // Note: Because we used "ON DELETE CASCADE" when making the Ticket table, 
    // deleting a flight will automatically delete all tickets associated with it!
    db.query('DELETE FROM Flight WHERE flight_id = ?', [flight_id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Flight not found' });
        }
        res.json({ message: 'Flight deleted successfully' });
    });
});

// POST /admin/login - Secure Admin authentication using bcrypt
app.post('/admin/login', (req, res) => {
    const { username, password } = req.body;

    // Notice we only ask for the username now!
    const query = 'SELECT * FROM Admin WHERE username = ?';
    
    db.query(query, [username], async (err, results) => {
        if (err) return res.status(500).json({ error: 'Database error' });

        if (results.length > 0) {
            // We found the user. Now we use bcrypt to compare the passwords
            const databaseHash = results[0].password;
            const match = await bcrypt.compare(password, databaseHash);

            if (match) {
                res.json({ success: true, message: 'Login successful!' });
            } else {
                // Passwords did not match
                res.status(401).json({ success: false, error: 'Invalid username or password' });
            }
        } else {
            // Username was not found
            res.status(401).json({ success: false, error: 'Invalid username or password' });
        }
    });
});

// GET /admin/bookings - View all ticket bookings (Admin)
app.get('/admin/bookings', (req, res) => {
    // We join Ticket and Flight so the admin knows where the passenger is actually going
    const query = `
        SELECT 
            t.ticket_id, 
            t.passenger_name, 
            t.passenger_surname, 
            t.passenger_email, 
            t.seat_number,
            f.flight_id, 
            c1.city_name AS from_city, 
            c2.city_name AS to_city
        FROM Ticket t
        JOIN Flight f ON t.flight_id = f.flight_id
        JOIN City c1 ON f.from_city = c1.city_id
        JOIN City c2 ON f.to_city = c2.city_id
        ORDER BY t.ticket_id DESC
    `;

    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching bookings:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// GET /search - Search flights by origin, destination, and date
app.get('/search', (req, res) => {
    const { from, to, date } = req.query;

    console.log(`Backend received Search -> From: ${from}, To: ${to}, Date: ${date}`);

    // We use DATE() to ignore the exact time and just match the Year-Month-Day
    const query = `
        SELECT 
            f.flight_id, 
            c1.city_name AS from_city, 
            c2.city_name AS to_city, 
            f.departure_time, 
            f.arrival_time, 
            f.price, 
            f.seats_available
        FROM Flight f
        JOIN City c1 ON f.from_city = c1.city_id
        JOIN City c2 ON f.to_city = c2.city_id
        WHERE f.from_city = ? AND f.to_city = ? AND DATE(f.departure_time) = ?
    `;

    db.query(query, [from, to, date], (err, results) => {
        if (err) {
            console.error('Error searching flights:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// GET /cities - List all cities for the dropdown menus
app.get('/cities', (req, res) => {
    // ORDER BY city_name ASC puts them in alphabetical order!
    db.query('SELECT * FROM City ORDER BY city_name ASC', (err, results) => {
        if (err) {
            console.error('Error fetching cities:', err);
            return res.status(500).json({ error: 'Database error' });
        }
        res.json(results);
    });
});

// PUT /flights/:id - Update an existing flight (Admin)
app.put('/flights/:id', (req, res) => {
    const flight_id = req.params.id;
    const { from_city, to_city, departure_time, arrival_time, price, seats_total } = req.body;

    const query = `
        UPDATE Flight 
        SET from_city = ?, to_city = ?, departure_time = ?, arrival_time = ?, price = ?, seats_total = ?
        WHERE flight_id = ?
    `;

    db.query(query, [from_city, to_city, departure_time, arrival_time, price, seats_total, flight_id], (err, result) => {
        if (err) {
            console.error('Error updating flight:', err);
            return res.status(500).json({ error: 'Database error while updating flight' });
        }
        res.json({ message: 'Flight updated successfully!' });
    });
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});