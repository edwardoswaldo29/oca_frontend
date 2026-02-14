async function cargarComponentes() {
    // 1. Cargar Navbar y Footer
    try {
        const [navRes, footRes] = await Promise.all([
            fetch('components/navbar.html'),
            fetch('components/footer.html')
        ]);
        
        const navHtml = await navRes.text();
        const footHtml = await footRes.text();
        
        document.body.insertAdjacentHTML('afterbegin', navHtml);
        document.body.insertAdjacentHTML('beforeend', footHtml);

        // 2. Lógica de Identidad
        configurarNavbarYPrivacidad();
    } catch (e) { console.error("Error cargando componentes", e); }
}

function configurarNavbarYPrivacidad() {
    const navLinks = document.getElementById('nav-links');
    const userId = localStorage.getItem('userId');
    const username = localStorage.getItem('username');
    const rol = localStorage.getItem('rol');

    // Elementos de la UI que deben ocultarse si no hay login
    const btnResenaGeneral = document.getElementById('btn-dejar-resena-container');
    const formContacto = document.getElementById('contactoForm');

    if (userId) {
        // Navbar para logueados
        let links = `<li class="nav-item"><span class="nav-link text-white">Hola, <b>${username}</b></span></li>`;
        if (rol === 'admin') {
            links += `<li class="nav-item"><a class="nav-link fw-bold text-info" href="dashboard.html">Panel Admin</a></li>`;
        }
        links += `<li class="nav-item"><button onclick="logout()" class="btn btn-sm btn-outline-danger ms-2">Salir</button></li>`;
        navLinks.innerHTML += links;

        // Mostrar botón de reseña si estamos en el index
        if (btnResenaGeneral) btnResenaGeneral.classList.remove('d-none');
    } else {
        // Navbar para visitantes
        navLinks.innerHTML += `<li class="nav-item"><a class="nav-link btn btn-outline-info text-info" href="login.html">Iniciar Sesión</a></li>`;
        
        // Ocultar botón de reseña si no está logueado
        if (btnResenaGeneral) btnResenaGeneral.classList.add('d-none');
    }

    // Configurar el envío de contacto si existe el formulario
    formContacto?.addEventListener('submit', enviarContacto);
}

async function enviarContacto(e) {
    e.preventDefault();
    const data = {
        nombre: document.getElementById('cont_nombre').value,
        email: document.getElementById('cont_email').value,
        asunto: document.getElementById('cont_asunto').value,
        mensaje: document.getElementById('cont_mensaje').value
    };
    const res = await fetch(`${BASE_URL}/contacto`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
    });
    if (res.ok) { alert("¡Mensaje enviado!"); e.target.reset(); }
}

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}

document.addEventListener('DOMContentLoaded', cargarComponentes);