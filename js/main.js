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

    const btnResenaGeneral = document.getElementById('btn-dejar-resena-container');
    const formContacto = document.getElementById('contactoForm');

    if (userId) {
        // Navbar para logueados con DESPLEGABLE (Dropdown)
        let links = `
            <li class="nav-item dropdown">
                <a class="nav-link dropdown-toggle d-flex align-items-center gap-2" href="#" id="userDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <i class="bi bi-person-circle"></i> Hola, <b>${username}</b>
                </a>
                <ul class="dropdown-menu dropdown-menu-end shadow border-0" aria-labelledby="userDropdown" style="border-radius: 15px;">
                    <li><h6 class="dropdown-header text-dark">Mi Cuenta</h6></li>
                    <li><a class="dropdown-item" href="user.html"><i class="bi bi-gear me-2"></i> Ajustes de Cuenta</a></li>
                    <li><a class="dropdown-item" href="user.html#productos"><i class="bi bi-bag-check me-2"></i> Mis Productos</a></li>
        `;

        // Si es admin, añadimos la opción al menú desplegable
        if (rol === 'admin') {
            links += `
                    <li><hr class="dropdown-divider"></li>
                    <li><a class="dropdown-item text-info fw-bold" href="dashboard.html"><i class="bi bi-speedometer2 me-2"></i> Panel Admin</a></li>
            `;
        }

        // Botón de cerrar sesión dentro del menú
        links += `
                    <li><hr class="dropdown-divider"></li>
                    <li><button onclick="logout()" class="dropdown-item text-danger"><i class="bi bi-box-arrow-right me-2"></i> Salir</button></li>
                </ul>
            </li>
        `;
        
        navLinks.innerHTML = links; // Usamos '=' para limpiar y poner el nuevo diseño

        if (btnResenaGeneral) btnResenaGeneral.classList.remove('d-none');
    } else {
        // Navbar para visitantes
        navLinks.innerHTML = `<li class="nav-item"><a class="nav-link btn btn-outline-info text-info px-4" href="login.html">Iniciar Sesión</a></li>`;
        if (btnResenaGeneral) btnResenaGeneral.classList.add('d-none');
    }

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