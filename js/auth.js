// js/auth.js
console.log("El archivo auth.js ha sido cargado correctamente");

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        console.log("Formulario encontrado, listo para escuchar el click");
        
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorMsg = document.getElementById('mensajeError');

            try {
                // Asegúrate que BASE_URL esté definido en api.js
                console.log("Enviando datos a:", `${BASE_URL}/login`);

                const response = await fetch(`${BASE_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();
                console.log("Respuesta:", data);

                if (response.ok) {
                    console.log("¡Login exitoso! Datos recibidos:", data);
            
                    // Verificamos si los datos existen antes de guardarlos
                    const nombreUsuario = data.user ? data.user.username : "Admin";
            
                    localStorage.setItem('is_admin', 'true');
                    localStorage.setItem('username', nombreUsuario);
            
                    console.log("Redirigiendo a dashboard...");
                    window.location.href = 'dashboard.html';
                } else {
                    errorMsg.style.display = 'block';
                    errorMsg.innerText = data.detail || "Error al iniciar sesión";
                }
            } catch (error) {
                console.error("Error en la petición:", error);
                alert("No se pudo conectar con la API de Render.");
            }
        });
    } else {
        console.error("ERROR: No se encontró el elemento con ID 'loginForm'");
    }
});