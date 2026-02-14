let todosLosProductos = []; 

async function cargarProductos() {
    try {
        const userId = localStorage.getItem('userId');
        // MANDAR EL USER_ID ES CLAVE PARA QUE EL CORAZÓN APAREZCA ROJO
        const url = userId ? `${BASE_URL}/productos?user_id=${userId}` : `${BASE_URL}/productos`;
        
        const response = await fetch(url);
        const data = await response.json();
        
        // FILTRO: Guardamos todos los productos excepto el ID 0 (que es para reseñas generales)
        todosLosProductos = data.productos.filter(p => p.id_productos !== 0); 
        
        renderizarProductos(todosLosProductos); 
    } catch (error) { 
        console.error("Error cargando productos:", error); 
    }
}

function renderizarProductos(lista) {
    const previewCont = document.getElementById('lista-productos-preview');
    const fullCont = document.getElementById('lista-productos-full');
    const target = previewCont || fullCont;

    if (!target) return;
    target.innerHTML = "";

    const userId = localStorage.getItem('userId');
    
    // Si estamos en el Index (preview), mostramos solo los primeros 3 reales
    const listaAMostrar = previewCont ? lista.slice(0, 3) : lista;

    if (listaAMostrar.length === 0) {
        target.innerHTML = `<div class="text-center py-5 w-100"><p class="text-muted">No hay proyectos disponibles.</p></div>`;
        return;
    }

    // Busca la parte donde generas el HTML de la card y reemplázala por esta:
listaAMostrar.forEach(p => {
    const claseFavorito = p.es_favorito ? 'active' : '';
    const iconoFavorito = p.es_favorito ? 'bi-heart-fill' : 'bi-heart';

    const btnFav = userId 
        ? `<button id="fav-${p.id_productos}" class="btn-fav ${claseFavorito}" onclick="event.stopPropagation(); toggleFavorito(${p.id_productos})">
            <i class="bi ${iconoFavorito}"></i>
           </button>` 
        : '';

    const card = document.createElement('div');
    card.className = "col-md-6 col-lg-4";
    card.innerHTML = `
        <div class="card h-100 border-0 shadow-sm hover-card">
            <div class="position-relative">
                ${btnFav}
                <img src="${p.url_imagen || 'https://via.placeholder.com/400x250'}" class="card-img-top" style="height:220px; object-fit:cover; border-radius: 15px 15px 0 0;">
                <span class="badge bg-dark position-absolute top-0 end-0 m-3 opacity-75">Cat #${p.id_categorias}</span>
            </div>
            <div class="card-body d-flex flex-column">
                <h5 class="fw-bold text-dark mb-2">${p.titulo}</h5>
                <p class="text-muted small flex-grow-1 text-truncate-2">${p.descripcion || 'Sin descripción.'}</p>
                <div class="d-flex gap-2 mb-2">
                    <a href="${p.url_github}" target="_blank" class="btn btn-sm btn-light border flex-grow-1">GitHub</a>
                    ${p.url_demo ? `<a href="${p.url_demo}" target="_blank" class="btn btn-sm btn-outline-info flex-grow-1">Demo</a>` : ''}
                </div>
                ${p.url_video 
                    ? `<button class="btn btn-sm btn-primary w-100 mb-2" onclick="abrirModal('${p.url_video}', '${p.titulo}')">Ver Video</button>`
                    : `<button class="btn btn-sm btn-secondary w-100 mb-2" disabled>Sin Video</button>`
                }
                <div class="d-flex gap-2 mt-2">
                    <button class="btn btn-sm btn-outline-secondary flex-grow-1" 
                            data-bs-toggle="modal" 
                            data-bs-target="#modalResena" 
                            onclick="prepararResena(${p.id_productos}, '${p.titulo}')">
                        <i class="bi bi-chat-left-text"></i> Opinar
                    </button>
                    
                    <button class="btn btn-sm btn-light border" 
                            title="Ver comentarios"
                            onclick="verComentariosProducto(${p.id_productos}, '${p.titulo}')">
                        <i class="bi bi-eye"></i>
                    </button>
                </div>
            </div>
        </div>`;
    target.appendChild(card);
});
}

async function toggleFavorito(idProducto) {
    const userId = localStorage.getItem('userId');
    const btn = document.getElementById(`fav-${idProducto}`);
    const icono = btn.querySelector('i');

    try {
        const res = await fetch(`${BASE_URL}/favoritos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                id_usuario: parseInt(userId), 
                id_producto: idProducto 
            })
        });
        const result = await res.json();

        if (res.ok) {
            if (result.action === "agregado") {
                btn.classList.add('active');
                icono.classList.replace('bi-heart', 'bi-heart-fill');
            } else {
                btn.classList.remove('active');
                icono.classList.replace('bi-heart-fill', 'bi-heart');
            }
        }
    } catch (e) { console.error("Error:", e); }
}

function abrirModal(url, titulo) {
    const modalEl = document.getElementById('videoModal');
    const player = document.getElementById('videoPlayer');
    const titleEl = document.getElementById('modalTitulo');

    if (!modalEl || !player) return;

    titleEl.innerText = titulo;
    player.src = url;
    
    const myModal = new bootstrap.Modal(modalEl);
    myModal.show();

    modalEl.addEventListener('hidden.bs.modal', () => {
        player.pause();
        player.src = "";
    }, { once: true });
}

function filtrarCategoria(id, btnElement) {
    document.querySelectorAll('.btn-outline-primary').forEach(btn => btn.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');

    if (id === null) {
        renderizarProductos(todosLosProductos);
    } else {
        // Al filtrar también nos aseguramos de que el ID 0 no se cuele (aunque ya lo filtramos en cargarProductos)
        const filtrados = todosLosProductos.filter(p => p.id_categorias === id && p.id_productos !== 0);
        renderizarProductos(filtrados);
    }
}

cargarProductos();