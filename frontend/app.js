document.addEventListener('DOMContentLoaded', () => {
    loadCities();
    // Fetch all flights when the page loads
    fetchAllFlights();
});

// Listen for the search form submission
document.getElementById('search-form').addEventListener('submit', async (e) => {
    e.preventDefault(); // Stop the page from reloading

    const fromCity = document.getElementById('from-city').value;
    const toCity = document.getElementById('to-city').value;
    const flightDate = document.getElementById('flight-date').value;

    try {
        // Send the search parameters to our new backend route
        const response = await fetch(`http://localhost:3000/search?from=${fromCity}&to=${toCity}&date=${flightDate}`);
        const searchResults = await response.json();
        
        console.log("Search Results from Backend:", searchResults);
        // We can reuse the exact same display function we wrote earlier!
        displayFlights(searchResults); 
    } catch (error) {
        console.error('Error searching:', error);
        document.getElementById('flights-container').innerHTML = '<p style="color:red;">Error performing search.</p>';
    }
});

// Function to pull data from our backend API
async function fetchAllFlights() {
    try {
        const response = await fetch('http://localhost:3000/flights');
        const flights = await response.json();
        displayFlights(flights);
    } catch (error) {
        console.error('Error fetching flights:', error);
        document.getElementById('flights-container').innerHTML = '<p>Error loading flights.</p>';
    }
}

// Function to draw the flights on the screen
function displayFlights(flights) {
    const container = document.getElementById('flights-container');
    container.innerHTML = ''; // Clear existing content

    if (flights.length === 0) {
        container.innerHTML = '<p>No flights currently available.</p>';
        return;
    }

    flights.forEach(flight => {
        // Format the dates to be readable
        const depTime = new Date(flight.departure_time).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' });
        const arrTime = new Date(flight.arrival_time).toLocaleString('en-GB', { dateStyle: 'short', timeStyle: 'short' });
        // Create the card structure
        const card = document.createElement('div');
        card.className = 'flight-card';
        card.innerHTML = `
            <h3>${flight.from_city} / ${flight.to_city}</h3>
            <p><strong>Flight ID:</strong> ${flight.flight_id}</p>
            <p><strong>Depart:</strong> ${depTime}</p>
            <p><strong>Arrive:</strong> ${arrTime}</p>
            <p><strong>Seats Available:</strong> ${flight.seats_available}</p>
            <div class="price">${flight.price} TRY</div>
            <button class="book-btn" onclick="openBookingForm('${flight.flight_id}')">Book Now</button>
        `;
        container.appendChild(card);
    });
}

function openBookingForm(flightId) {
    // Redirect the user to the booking page and pass the flight ID in the URL
    window.location.href = `booking.html?flight_id=${flightId}`;
}

// --- DYNAMIC CITY LOADER ---
async function loadCities() {
    try {
        const response = await fetch('http://localhost:3000/cities');
        const cities = await response.json();

        // Target the specific dropdowns on this page
        const fromDropdown = document.getElementById('from-city');
        const toDropdown = document.getElementById('to-city');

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
        });
    } catch (error) {
        console.error('Error loading cities:', error);
    }
}