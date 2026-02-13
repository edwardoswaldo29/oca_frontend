let todosLosProductos = []; 

// 1. Carga inicial desde la API
async function cargarProductos() {
    try {
        const response = await fetch(`${BASE_URL}/productos`);
        const data = await response.json();
        todosLosProductos = data.productos; 
        
        renderizarProductos(todosLosProductos); 
    } catch (error) { 
        console.error("Error cargando productos:", error); 
    }
}

// 2. Función para dibujar las tarjetas
function renderizarProductos(lista) {
    const previewCont = document.getElementById('lista-productos-preview');
    const fullCont = document.getElementById('lista-productos-full');
    const target = previewCont || fullCont;

    if (!target) return;
    target.innerHTML = "";

    // Lógica de límite para el Index (solo 3)
    const listaAMostrar = previewCont ? lista.slice(0, 3) : lista;

    if (listaAMostrar.length === 0) {
        target.innerHTML = `<div class="text-center py-5 w-100"><p class="text-muted">No hay proyectos en esta categoría.</p></div>`;
        return;
    }

    listaAMostrar.forEach(p => {
        const card = document.createElement('div');
        card.className = "col-md-6 col-lg-4";
        card.innerHTML = `
            <div class="card h-100 border-0 shadow-sm hover-card">
                <div class="position-relative">
                    <img src="${p.url_imagen || 'https://via.placeholder.com/400x250'}" class="card-img-top" style="height:220px; object-fit:cover; border-radius: 15px 15px 0 0;">
                    <span class="badge bg-dark position-absolute top-0 end-0 m-3 opacity-75">Cat #${p.id_categorias}</span>
                </div>
                <div class="card-body d-flex flex-column">
                    <h5 class="fw-bold text-dark mb-2">${p.titulo}</h5>
                    <p class="text-muted small flex-grow-1 text-truncate-2">${p.descripcion || 'Sin descripción.'}</p>
                    <div class="d-flex gap-2 mb-3">
                        <a href="${p.url_github}" target="_blank" class="btn btn-sm btn-light border flex-grow-1">GitHub</a>
                        ${p.url_demo ? `<a href="${p.url_demo}" target="_blank" class="btn btn-sm btn-outline-info flex-grow-1">Demo</a>` : ''}
                    </div>
                    ${p.url_video 
                        ? `<button class="btn btn-sm btn-primary w-100" onclick="abrirModal('${p.url_video}', '${p.titulo}')">Ver Video</button>`
                        : `<button class="btn btn-sm btn-secondary w-100" disabled>Sin Video</button>`
                    }
                </div>
            </div>
        `;
        target.appendChild(card);
    });
}

// 3. LA FUNCIÓN QUE FALTABA: Abrir el Modal de Video
function abrirModal(url, titulo) {
    const modalEl = document.getElementById('videoModal');
    const player = document.getElementById('videoPlayer');
    const titleEl = document.getElementById('modalTitulo');

    if (!modalEl || !player) {
        console.error("Error: Elementos del modal no encontrados en el HTML.");
        return;
    }

    titleEl.innerText = titulo;
    player.src = url;
    
    const myModal = new bootstrap.Modal(modalEl);
    myModal.show();

    // Evento para limpiar el video cuando se cierre el modal
    modalEl.addEventListener('hidden.bs.modal', () => {
        player.pause();
        player.src = "";
    }, { once: true });
}

// 4. Lógica de Filtros
function filtrarCategoria(id, btnElement) {
    document.querySelectorAll('.btn-outline-primary').forEach(btn => btn.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');

    if (id === null) {
        renderizarProductos(todosLosProductos);
    } else {
        const filtrados = todosLosProductos.filter(p => p.id_categorias === id);
        renderizarProductos(filtrados);
    }
}

// Inicialización
cargarProductos();