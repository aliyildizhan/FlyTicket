document.addEventListener('DOMContentLoaded', () => {
    // 1. Get the Flight ID from the URL (e.g., ?flight_id=TK-101)
    const urlParams = new URLSearchParams(window.location.search);
    const flightId = urlParams.get('flight_id');

    const flightDisplay = document.getElementById('flight-display');
    const bookingForm = document.getElementById('booking-form');
    const messageBox = document.getElementById('message-box');

    // If there is no flight ID in the URL, tell the user to go back
    if (!flightId) {
        flightDisplay.innerText = "Error: No flight selected.";
        bookingForm.style.display = 'none';
        return;
    }

    // Display the Flight ID on the screen
    flightDisplay.innerText = `Booking Flight: ${flightId}`;

    // 2. Handle the Form Submission
    bookingForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevent the page from reloading

        // Gather the data from the inputs
        const passengerData = {
            flight_id: flightId,
            passenger_name: document.getElementById('passenger-name').value,
            passenger_surname: document.getElementById('passenger-surname').value,
            passenger_email: document.getElementById('passenger-email').value,
            seat_number: document.getElementById('seat-number').value
        };

        try {
            // Send the POST request to your backend
            const response = await fetch('http://localhost:3000/tickets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(passengerData)
            });

            const result = await response.json();

            if (response.ok) {
                // Success! Show a green message
                messageBox.style.color = 'green';
                messageBox.innerHTML = `✅ ${result.message}<br>Your Ticket ID is: <strong>${result.ticket_id}</strong>`;
                bookingForm.reset(); // Clear the form
            } else {
                // Backend rejected it (e.g., fully booked)
                messageBox.style.color = 'red';
                messageBox.innerText = `❌ Error: ${result.error}`;
            }
        } catch (error) {
            console.error('Booking error:', error);
            messageBox.style.color = 'red';
            messageBox.innerText = '❌ Failed to connect to the server.';
        }
    });
});