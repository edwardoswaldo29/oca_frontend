let editandoID = null;

// 1. Cargar la tabla con diseño mejorado
async function cargarTabla() {
    try {
        const res = await fetch(`${BASE_URL}/productos`);
        const data = await res.json();
        const tabla = document.getElementById('tabla-cuerpo');
        const count = document.getElementById('totalCount');
        
        if (count) count.innerText = data.productos.length;
        if (!tabla) return;
        
        tabla.innerHTML = "";

        data.productos.forEach(p => {
            const pString = JSON.stringify(p).replace(/'/g, "&apos;");
            
            // Badges visuales para saber qué recursos tiene el proyecto
            const badgeVideo = p.url_video ? '<span class="badge bg-primary-subtle text-primary p-1"><i class="bi bi-play-fill"></i></span>' : '';
            const badgeDemo = p.url_demo ? '<span class="badge bg-info-subtle text-info p-1"><i class="bi bi-globe"></i></span>' : '';

            tabla.innerHTML += `
                <tr class="align-middle">
                    <td class="px-4">
                        <div class="d-flex align-items-center">
                            <div class="bg-light rounded-3 p-2 me-3 shadow-sm">
                                <i class="bi bi-code-square fs-4 text-primary"></i>
                            </div>
                            <div>
                                <div class="fw-bold text-dark">${p.titulo}</div>
                                <div class="d-flex gap-1 mt-1">
                                    <code class="x-small text-muted">#${p.id_productos}</code>
                                    ${badgeVideo} ${badgeDemo}
                                </div>
                            </div>
                        </div>
                    </td>
                    <td>
                        <div class="text-muted small text-truncate" style="max-width: 250px;">
                            ${p.descripcion || '<em class="opacity-50">Sin descripción</em>'}
                        </div>
                    </td>
                    <td>
                        <div class="d-flex gap-2">
                            <button onclick='prepararEdicion(${pString})' class="btn btn-sm btn-white border shadow-sm text-info" title="Editar">
                                <i class="bi bi-pencil-square"></i>
                            </button>
                            <a href="${p.url_github}" target="_blank" class="btn btn-sm btn-white border shadow-sm text-dark" title="Ver Código">
                                <i class="bi bi-github"></i>
                            </a>
                        </div>
                    </td>
                    <td class="text-end px-4">
                        <button class="btn btn-sm btn-outline-danger border-0" onclick="eliminarProducto(${p.id_productos})">
                            <i class="bi bi-trash3-fill"></i>
                        </button>
                    </td>
                </tr>
            `;
        });
    } catch (e) { 
        console.error("Error al cargar tabla:", e); 
    }
}

// 2. Preparar Edición
function prepararEdicion(p) {
    editandoID = p.id_productos;
    
    document.getElementById('titulo').value = p.titulo;
    document.getElementById('descripcion').value = p.descripcion || "";
    document.getElementById('url_video').value = p.url_video || "";
    document.getElementById('url_imagen').value = p.url_imagen || "";
    document.getElementById('url_github').value = p.url_github || "";
    document.getElementById('url_demo').value = p.url_demo || "";
    // Usamos id_categorias (con S) porque así viene de tu SQL
    document.getElementById('id_categoria').value = p.id_categorias || 1;

    document.getElementById('modalTitle').innerText = "Editar Proyecto";
    
    const modalElement = document.getElementById('modalNuevoProducto');
    const modal = new bootstrap.Modal(modalElement);
    modal.show();
}

// 3. Submit Unificado (POST/PUT)
// ... (cargarTabla y prepararEdicion se mantienen igual)

const formProducto = document.getElementById('formProducto');
if (formProducto) {
    formProducto.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const btnGuardar = e.target.querySelector('button[type="submit"]');
        btnGuardar.disabled = true;
        btnGuardar.innerHTML = `<span class="spinner-border spinner-border-sm"></span> Procesando...`;

        // Construimos el objeto EXACTO como lo espera el ProductoCreate de FastAPI
        const productoData = {
            titulo: document.getElementById('titulo').value,
            descripcion: document.getElementById('descripcion').value || "", 
            url_video: document.getElementById('url_video').value || "",    
            url_github: document.getElementById('url_github').value,
            url_demo: document.getElementById('url_demo').value || "",      
            url_imagen: document.getElementById('url_imagen').value,
            id_categoria: parseInt(document.getElementById('id_categoria').value)
        };

        const url = editandoID ? `${BASE_URL}/productos/${editandoID}` : `${BASE_URL}/productos`;
        const metodo = editandoID ? 'PUT' : 'POST';

        try {
            const res = await fetch(url, {
                method: metodo,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(productoData)
            });

            const dataRes = await res.json(); // Leemos la respuesta siempre

            if (res.ok) {
                const modal = bootstrap.Modal.getInstance(document.getElementById('modalNuevoProducto'));
                if (modal) modal.hide();
                e.target.reset();
                editandoID = null;
                cargarTabla();
                alert(metodo === 'PUT' ? "¡Actualizado!" : "¡Creado!");
            } else {
                // Aquí corregimos el [object Object]: Mostramos el detalle del error
                console.error("Error del servidor:", dataRes);
                alert("Error: " + JSON.stringify(dataRes.detail || dataRes));
            }
        } catch (error) {
            console.error("Error de red:", error);
            alert("Error de conexión con el servidor.");
        } finally {
            btnGuardar.disabled = false;
            btnGuardar.innerText = "Guardar Cambios";
        }
    });
}

// 4. Eliminar Producto
async function eliminarProducto(id) {
    if (confirm("¿Seguro que deseas eliminar este proyecto de forma permanente?")) {
        try {
            const res = await fetch(`${BASE_URL}/productos/${id}`, { method: 'DELETE' });
            if (res.ok) {
                cargarTabla();
            }
        } catch (e) { console.error("Error al eliminar:", e); }
    }
}

// Limpiar al cerrar modal
document.getElementById('modalNuevoProducto').addEventListener('hidden.bs.modal', () => {
    editandoID = null;
    formProducto.reset();
    document.getElementById('modalTitle').innerText = "Nuevo Proyecto";
});

cargarTabla();