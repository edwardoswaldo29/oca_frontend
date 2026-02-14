let ratingSeleccionado = 0;
let productoSeleccionadoId = 0; // Por defecto 0 (General)

// 1. Escuchar clicks en estrellas de forma delegada
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('rating-star')) {
        ratingSeleccionado = parseInt(e.target.getAttribute('data-value'));
        actualizarEstrellas();
    }
});

// 2. Pintar las estrellas en el modal
function actualizarEstrellas() {
    document.querySelectorAll('.rating-star').forEach(star => {
        const val = parseInt(star.getAttribute('data-value'));
        if (val <= ratingSeleccionado) {
            star.classList.remove('bi-star');
            star.classList.add('bi-star-fill', 'text-warning');
        } else {
            star.classList.remove('bi-star-fill', 'text-warning');
            star.classList.add('bi-star');
        }
    });
}

/**
 * Función nueva para abrir el modal desde cualquier botón (General o de Producto)
 * @param {number} id - ID del producto (usa 0 para general)
 * @param {string} titulo - Título que aparecerá en el modal
 */
function prepararResena(id = 0, titulo = "nuestro servicio") {
    productoSeleccionadoId = id;
    const modalTitulo = document.querySelector('#modalResena .fw-bold');
    if(modalTitulo) modalTitulo.innerText = `Opinar sobre ${titulo}`;
    
    // Resetear estrellas y texto
    ratingSeleccionado = 0;
    actualizarEstrellas();
    document.getElementById('resena-texto').value = "";
}

// 3. Cargar los testimonios en el Index
async function cargarTestimonios() {
    const container = document.getElementById('testimonios-container');
    if (!container) return;

    try {
        const res = await fetch(`${BASE_URL}/comentarios/0`); 
        const data = await res.json();
        
        // IMPORTANTE: Según tu main.py, esto devuelve {"status": "success", "comentarios": [...]}
        const lista = data.comentarios || [];

        if (lista.length === 0) {
            container.innerHTML = '<p class="text-muted">No hay testimonios aún.</p>';
            return;
        }

        container.innerHTML = lista.map(t => `
            <div class="col-md-4 mb-3">
                <div class="card h-100 border-0 shadow-sm p-4 text-center">
                    <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(t.username)}&background=random" class="rounded-circle mx-auto mb-3" width="60">
                    <h6 class="fw-bold mb-1">${t.username}</h6>
                    <div class="mb-2">
                        ${renderizarEstrellas(t.estrellas)} 
                    </div>
                    <p class="text-muted small">"${t.contenido}"</p>
                </div>
            </div>`).join('');
    } catch (e) { console.error("Error visualizando:", e); }
}
// Función auxiliar para dibujar estrellas fijas
function renderizarEstrellas(n) {
    let estrellasHtml = '';
    // Si n es null o undefined, ponemos 0. Así verás 5 estrellas grises si hay error.
    let num = parseInt(n);
    if (isNaN(num)) num = 0; 

    for (let i = 1; i <= 5; i++) {
        if (i <= num) {
            estrellasHtml += '<i class="bi bi-star-fill text-warning"></i> ';
        } else {
            estrellasHtml += '<i class="bi bi-star text-muted"></i> ';
        }
    }
    return estrellasHtml;
}
// 4. Enviar la reseña al servidor
async function enviarResenaGeneral() {
    const textoArea = document.getElementById('resena-texto');
    const texto = textoArea.value.trim();
    const userId = localStorage.getItem('userId');

    if (!userId) return alert("Inicia sesión primero");
    if (ratingSeleccionado === 0) return alert("Por favor selecciona una calificación");
    if (!texto) return alert("Escribe un comentario");

    const datos = {
        id_usuario: parseInt(userId),
        id_producto: productoSeleccionadoId, // Usa el ID que se seteó al abrir el modal
        contenido: texto,
        estrellas: parseInt(ratingSeleccionado)
    };

    try {
        const res = await fetch(`${BASE_URL}/comentarios`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });

        if (res.ok) {
            alert("¡Reseña enviada con éxito!");
            location.reload();
        } else {
            const errorDetalle = await res.json();
            // Si el error es por la FK del producto 0, avisar al admin
            if (errorDetalle.detail && errorDetalle.detail.includes("foreign key")) {
                alert("Error técnico: No existe el registro base en la base de datos.");
            } else {
                alert("Error: " + (errorDetalle.detail || "No se pudo guardar"));
            }
        }
    } catch (e) {
        alert("Error de conexión con el servidor.");
    }
}

async function verComentariosProducto(id, titulo) {
    const cuerpo = document.getElementById('cuerpoComentarios');
    if(!cuerpo) return;

    // Mostrar modal (Asegúrate de tener el ID correcto en el HTML)
    const modalEl = document.getElementById('modalVerComentarios');
    const myModal = bootstrap.Modal.getOrCreateInstance(modalEl);
    document.getElementById('tituloComentarios').innerText = `Opiniones: ${titulo}`;
    cuerpo.innerHTML = '<div class="text-center p-4"><div class="spinner-border text-primary spinner-border-sm"></div></div>';
    myModal.show();

    try {
        const res = await fetch(`${BASE_URL}/comentarios/${id}`);
        const data = await res.json();

        // Accedemos a la lista dentro de data.comentarios
        const listaComentarios = data.comentarios || [];

        if (listaComentarios.length === 0) {
            cuerpo.innerHTML = '<p class="text-center text-muted my-4">Aún no hay opiniones.</p>';
            return;
        }

        cuerpo.innerHTML = listaComentarios.map(c => `
            <div class="border-bottom pb-3 mb-3 text-start">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <span class="fw-bold small text-dark">${c.username}</span>
                    <div class="text-warning" style="font-size: 0.8rem;">
                        ${renderizarEstrellas(c.estrellas)}
                    </div>
                </div>
                <p class="mb-0 small text-muted">"${c.contenido}"</p>
            </div>
        `).join('');

    } catch (e) {
        cuerpo.innerHTML = '<p class="text-center text-danger">Error al cargar.</p>';
    }
}

document.addEventListener('DOMContentLoaded', cargarTestimonios);