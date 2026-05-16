document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('admin-login-form');
    const messageBox = document.getElementById('login-message');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const usernameInput = document.getElementById('username').value;
        const passwordInput = document.getElementById('password').value;

        try {
            const response = await fetch('http://localhost:3000/admin/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username: usernameInput, password: passwordInput })
            });

            const result = await response.json();

            if (result.success) {
                // Change text to green and notify user
                messageBox.style.color = 'green';
                messageBox.innerText = 'Login successful! Redirecting...';

                // Save a simple flag in localStorage to prove we are logged in
                localStorage.setItem('flyticket_admin_logged_in', 'true');

                // Redirect to the dashboard after 1 second
                setTimeout(() => {
                    window.location.href = 'admin-dashboard.html';
                }, 1000);
            } else {
                // Change text to red and show error
                messageBox.style.color = 'red';
                messageBox.innerText = '❌ ' + result.error;
            }
        } catch (error) {
            console.error('Login error:', error);
            messageBox.style.color = 'red';
            messageBox.innerText = '❌ Could not connect to server.';
        }
    });
});