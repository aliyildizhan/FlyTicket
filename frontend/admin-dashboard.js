document.addEventListener('DOMContentLoaded', () => {
    // --- 1. SECURITY CHECK ---
    const isLoggedIn = localStorage.getItem('flyticket_admin_logged_in');
    if (isLoggedIn !== 'true') {
        alert('Unauthorized access. Please log in.');
        window.location.href = 'admin-login.html';
        return; // Stop running the rest of the script
    }

    loadCities();

    // --- 2. LOGOUT LOGIC ---
    document.getElementById('logout-btn').addEventListener('click', () => {
        localStorage.removeItem('flyticket_admin_logged_in');
        window.location.href = 'admin-login.html';
    });

    // Load flights and bookings immediately
    loadAdminFlights();
    loadAdminBookings();
    

    // --- 3. ADD NEW FLIGHT LOGIC ---
    document.getElementById('add-flight-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const messageBox = document.getElementById('add-message');

        const priceInput = document.getElementById('new-price').value;
        if (parseFloat(priceInput) < 0 || priceInput.includes('-')) {
            messageBox.style.color = 'red';
            messageBox.innerText = '❌ Price cannot be negative!';
            return; // Stop the form from submitting!
        }

        // Note: HTML datetime-local uses "T" between date and time. MySQL wants a space. We replace it.
        const flightData = {
            flight_id: document.getElementById('new-flight-id').value,
            from_city: document.getElementById('new-from-city').value,
            to_city: document.getElementById('new-to-city').value,
            departure_time: document.getElementById('new-depart').value.replace('T', ' ') + ':00',
            arrival_time: document.getElementById('new-arrive').value.replace('T', ' ') + ':00',
            price: document.getElementById('new-price').value,
            seats_total: parseInt(document.getElementById('new-seats').value)
        };

        try {
            const response = await fetch('http://localhost:3000/flights', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(flightData)
            });

            const result = await response.json();

            if (response.ok) {
                messageBox.style.color = 'green';
                messageBox.innerText = '✅ ' + result.message;
                document.getElementById('add-flight-form').reset();
                loadAdminFlights(); // Refresh the table automatically!
            } else {
                messageBox.style.color = 'red';
                messageBox.innerText = '❌ ' + result.error;
            }
        } catch (error) {
            console.error('Error adding flight:', error);
        }
    });
});

// --- 4. LOAD AND DELETE FLIGHTS ---
async function loadAdminFlights() {
    try {
        const response = await fetch('http://localhost:3000/flights');
        const flights = await response.json();
        
        const tbody = document.getElementById('admin-flights-table');
        tbody.innerHTML = ''; // Clear old rows

        flights.forEach(flight => {
            const depTime = new Date(flight.departure_time).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' });
            const arrTime = new Date(flight.arrival_time).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' });

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${flight.flight_id}</td>
                <td>${flight.from_city}</td>
                <td>${flight.to_city}</td>
                <td>${depTime}</td>
                <td>${arrTime}</td>
                <td>${flight.price} TRY</td>
                <td>
                    <button style="background-color: #ffc107; color: black; border: none; padding: 5px 10px; cursor: pointer; border-radius: 3px; margin-right: 5px;" 
                            onclick="openEditForm('${flight.flight_id}', '${flight.from_city}', '${flight.to_city}', '${flight.departure_time}', '${flight.arrival_time}', ${flight.price}, ${flight.seats_available})">
                        Edit
                    </button>
                    <button class="danger-btn" onclick="deleteFlight('${flight.flight_id}')">Delete</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error fetching flights:', error);
    }
}

async function deleteFlight(flightId) {
    if (!confirm(`Are you sure you want to delete flight ${flightId}? All associated tickets will also be deleted!`)) {
        return; 
    }

    try {
        const response = await fetch(`http://localhost:3000/flights/${flightId}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Flight deleted successfully.');
            loadAdminFlights(); // Refresh the table
            loadAdminBookings();
        } else {
            alert('Failed to delete flight.');
        }
    } catch (error) {
        console.error('Error deleting flight:', error);
    }
}

// --- LOAD PASSENGER BOOKINGS ---
async function loadAdminBookings() {
    try {
        const response = await fetch('http://localhost:3000/admin/bookings');
        const bookings = await response.json();
        
        const tbody = document.getElementById('admin-bookings-table');
        tbody.innerHTML = ''; // Clear old rows

        if (bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No bookings found.</td></tr>';
            return;
        }

        bookings.forEach(ticket => {
            const tr = document.createElement('tr');
            // If seat_number is null, show "Unassigned"
            const seat = ticket.seat_number ? ticket.seat_number : '<span style="color: gray;">Unassigned</span>';
            
            tr.innerHTML = `
                <td><strong>${ticket.ticket_id}</strong></td>
                <td>${ticket.passenger_name} ${ticket.passenger_surname}</td>
                <td>${ticket.passenger_email}</td>
                <td>${ticket.flight_id}</td>
                <td>${ticket.from_city} / ${ticket.to_city}</td>
                <td>${seat}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error fetching bookings:', error);
    }
}

// --- DYNAMIC CITY LOADER ---
async function loadCities() {
    try {
        const response = await fetch('http://localhost:3000/cities');
        const cities = await response.json();

        // Target the specific dropdowns on this page
        const fromDropdown = document.getElementById('new-from-city');
        const toDropdown = document.getElementById('new-to-city');

        cities.forEach(city => {
            // Create options for the 'From' dropdown
            const fromOption = document.createElement('option');
            fromOption.value = city.city_id;
            fromOption.textContent = city.city_name;
            fromDropdown.appendChild(fromOption);

            // Create options for the 'To' dropdown
            const toOption = document.createElement('option');
            toOption.value = city.city_id;
            toOption.textContent = city.city_name;
            toDropdown.appendChild(toOption);

            document.getElementById('edit-from-city').appendChild(fromOption.cloneNode(true));
            document.getElementById('edit-to-city').appendChild(toOption.cloneNode(true));
        });
    } catch (error) {
        console.error('Error loading cities:', error);
    }
}

// --- EDIT FLIGHT LOGIC ---

// 1. Open the form and fill it with the current data
function openEditForm(id, from, to, depart, arrive, price, seats) {
    document.getElementById('edit-flight-section').style.display = 'block';
    document.getElementById('edit-flight-id-display').innerText = id;
    document.getElementById('edit-flight-id').value = id;
    
    // We have to format the dates back to YYYY-MM-DDThh:mm for the HTML input
    const formatForInput = (dateString) => {
        const d = new Date(dateString);
        return d.toISOString().slice(0, 16); // Keeps the YYYY-MM-DDThh:mm part
    };

    document.getElementById('edit-depart').value = formatForInput(depart);
    document.getElementById('edit-arrive').value = formatForInput(arrive);
    document.getElementById('edit-price').value = price;
    document.getElementById('edit-seats').value = seats;
    
    // Scroll down to the edit form
    document.getElementById('edit-flight-section').scrollIntoView({ behavior: 'smooth' });
}

// 2. Hide the form if they click cancel
document.getElementById('cancel-edit-btn').addEventListener('click', () => {
    document.getElementById('edit-flight-section').style.display = 'none';
});

// 3. Handle the Save Changes submission
document.getElementById('edit-flight-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const flightId = document.getElementById('edit-flight-id').value;
    const messageBox = document.getElementById('edit-message');

    const editPriceInput = document.getElementById('edit-price').value;
    if (parseFloat(editPriceInput) < 0 || editPriceInput.includes('-')) {
        messageBox.style.color = 'red';
        messageBox.innerText = '❌ Price cannot be negative!';
        return; // Stop the form from submitting!
    }

    const updatedData = {
        from_city: document.getElementById('edit-from-city').value,
        to_city: document.getElementById('edit-to-city').value,
        departure_time: document.getElementById('edit-depart').value.replace('T', ' ') + ':00',
        arrival_time: document.getElementById('edit-arrive').value.replace('T', ' ') + ':00',
        price: document.getElementById('edit-price').value,
        seats_total: parseInt(document.getElementById('edit-seats').value)
    };

    try {
        const response = await fetch(`http://localhost:3000/flights/${flightId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        });

        const result = await response.json();

        if (response.ok) {
            messageBox.style.color = 'green';
            messageBox.innerText = '✅ ' + result.message;
            loadAdminFlights(); // Refresh the table
            loadAdminBookings();
            
            // Hide the form after 1.5 seconds
            setTimeout(() => {
                document.getElementById('edit-flight-section').style.display = 'none';
                messageBox.innerText = '';
            }, 1500);
        } else {
            messageBox.style.color = 'red';
            messageBox.innerText = '❌ ' + result.error;
        }
    } catch (error) {
        console.error('Error updating flight:', error);
    }
});