async function cargarComponentes() {
    // 1. Cargar Navbar
    const navResponse = await fetch('components/navbar.html');
    const navHtml = await navResponse.text();
    document.body.insertAdjacentHTML('afterbegin', navHtml);

    // 2. Cargar Footer
    const footerResponse = await fetch('components/footer.html');
    const footerHtml = await footerResponse.text();
    document.body.insertAdjacentHTML('beforeend', footerHtml);

    // 3. Lógica dinámica del Navbar
    const navLinks = document.getElementById('nav-links');
    const isAdmin = localStorage.getItem('is_admin') === 'true';

    if (isAdmin) {
        navLinks.innerHTML += `
            <li class="nav-item"><a class="nav-link fw-bold text-info" href="dashboard.html">Panel Admin</a></li>
            <li class="nav-item"><button onclick="logout()" class="btn btn-sm btn-outline-danger ms-2">Salir</button></li>
        `;
    } else {
        navLinks.innerHTML += `
            <li class="nav-item"><a class="nav-link btn btn-outline-info ms-lg-3 text-info" href="login.html">Admin</a></li>
        `;
    }
}

function logout() {
    localStorage.clear();
    window.location.href = 'index.html';
}

// Ejecutar al cargar la página
document.addEventListener('DOMContentLoaded', cargarComponentes);