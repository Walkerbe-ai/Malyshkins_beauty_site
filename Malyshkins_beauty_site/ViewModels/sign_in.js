document.addEventListener('DOMContentLoaded', function() {
    const loginButton = document.getElementById('loginButton');
    const emailInput = document.getElementById('login');
    const passwordInput = document.getElementById('password');
    const messageDiv = document.getElementById('message');

    loginButton.addEventListener('click', async function(event) {
        event.preventDefault();

        const Login = emailInput.value;
        const Password = passwordInput.value;

        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ Login, Password })
            });

            if (response.ok) {
                const {user} = await response.json();
                localStorage.setItem('user', JSON.stringify(user));
                if (user.IdRole.toString() === "66132bf2e47ad6455e35ebe5") {
                    window.location.href = "admin_panel.html";
                } else if (user.IdRole.toString() === "66132c1ce47ad6455e35ebe6" && user.Status) {
                    window.location.href = "employee_panel.html";
                } else {
                    window.location.href = "create_order.html";
                }
                
            } else {
                const errorMessage = await response.json();
                messageDiv.textContent = errorMessage.message;
            }
        } catch (error) {
            console.error('Ошибка при отправке запроса:', error);
            messageDiv.textContent = 'Ошибка сервера';
        }
    });
});

