document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registroForm = document.getElementById('registroForm');

    // --- LÓGICA DE LOGIN ---
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorMsg = document.getElementById('mensajeError');

            try {
                const response = await fetch(`${BASE_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok) {
                    // Guardamos la info completa del usuario
                    localStorage.setItem('userId', data.user.id);
                    localStorage.setItem('username', data.user.username);
                    localStorage.setItem('rol', data.user.rol);
                    localStorage.setItem('is_admin', data.user.rol === 'admin' ? 'true' : 'false');
            
                    // Redirección inteligente
                    window.location.href = data.user.rol === 'admin' ? 'dashboard.html' : 'index.html';
                } else {
                    errorMsg.style.display = 'block';
                    errorMsg.innerText = data.detail || "Credenciales incorrectas";
                }
            } catch (error) {
                console.error("Error:", error);
                alert("Error de conexión con el servidor.");
            }
        });
    }

    // --- LÓGICA DE REGISTRO ---
    if (registroForm) {
        registroForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('reg_username').value;
            const email = document.getElementById('reg_email').value;
            const password = document.getElementById('reg_password').value;

            try {
                const response = await fetch(`${BASE_URL}/registro`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password })
                });

                if (response.ok) {
                    alert("¡Cuenta creada! Ya puedes iniciar sesión.");
                    location.reload(); // Para que el usuario vea el formulario de login
                } else {
                    const data = await response.json();
                    alert(data.detail || "Error al registrar usuario");
                }
            } catch (error) {
                console.error("Error:", error);
            }
        });
    }
});