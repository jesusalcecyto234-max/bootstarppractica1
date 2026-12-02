var btnSave = document.getElementById("btnSave");
var btnEdit = document.getElementById("btnEdit");
var productos = [];

const normalizarTexto = (texto) => String(texto || "").trim().toLowerCase();

const obtenerListaCategorias = (listaProductos) => {
    const mapa = new Map();

    try {
        const rawCats = localStorage.getItem("categorias");
        const parsedCats = rawCats ? JSON.parse(rawCats) : [];
        if (Array.isArray(parsedCats)) {
            parsedCats.forEach((item) => {
                const nombre = (typeof item === "string" ? item : (item.categoria || item.nombre || "")).trim();
                const clave = normalizarTexto(nombre);
                if (clave && !mapa.has(clave)) {
                    mapa.set(clave, nombre);
                }
            });
        }
    } catch (e) {
        console.error("Error al leer categorías:", e);
    }

    (listaProductos || []).forEach((prod) => {
        const nombre = String(prod.categoria || "").trim();
        const clave = normalizarTexto(nombre);
        if (clave && !mapa.has(clave)) {
            mapa.set(clave, nombre);
        }
    });

    return Array.from(mapa.values()).sort((a, b) => a.localeCompare(b, "es", { sensitivity: "base" }));
};

const cargarSelectCategorias = (listaProductos = productos) => {
    const categoriasDisponibles = obtenerListaCategorias(listaProductos);

    ["categoria", "categoriae"].forEach((id) => {
        const select = document.getElementById(id);
        if (!select) return;
        const valorPrevio = select.value;
        let opciones = '<option value="">Seleccione una categoría</option>';

        categoriasDisponibles.forEach((nombreCat) => {
            opciones += `<option value="${nombreCat}">${nombreCat.toUpperCase()}</option>`;
        });

        select.innerHTML = opciones;
        if (valorPrevio) {
            const match = Array.from(select.options).find(
                (opt) => normalizarTexto(opt.value) === normalizarTexto(valorPrevio)
            );
            if (match) select.value = match.value;
        }
    });

    const filtroSelect = document.getElementById("filtroCategoria");
    if (filtroSelect) {
        const filtroPrevio = filtroSelect.value;
        let opcionesFiltro = '<option value="">Todas las categorías</option>';

        categoriasDisponibles.forEach((nombreCat) => {
            opcionesFiltro += `<option value="${nombreCat}">${nombreCat.toUpperCase()}</option>`;
        });

        filtroSelect.innerHTML = opcionesFiltro;
        if (filtroPrevio) {
            const match = Array.from(filtroSelect.options).find(
                (opt) => normalizarTexto(opt.value) === normalizarTexto(filtroPrevio)
            );
            if (match) filtroSelect.value = match.value;
        }
    }
};

const convertirBase64 = (event, targetId) => {
    let archivo = event.target.files[0];
    if (archivo) {
        let lector = new FileReader();
        lector.onload = (e) => {
            let inputImg = document.getElementById(targetId);
            if (inputImg) {
                inputImg.value = e.target.result;
            }
        };
        lector.readAsDataURL(archivo);
    }
};

if (btnSave) {
    btnSave.onclick = () => {
        let txtNombre = document.getElementById("nombre");
        let txtPrecio = document.getElementById("precio");
        let txtCantidad = document.getElementById("cantidad");
        let txtCategoria = document.getElementById("categoria");
        let txtImagen = document.getElementById("imagen");

        if (txtNombre.value == "" || txtPrecio.value == "" || txtCantidad.value == "" || txtCategoria.value == "" || txtImagen.value == "") {
            alert("ERROR: CAMPOS VACIOS");
            return;
        }

        const producto = {
            nombre: txtNombre.value,
            precio: txtPrecio.value,
            cantidad: txtCantidad.value,
            categoria: txtCategoria.value,
            imagen: txtImagen.value
        };

        productos.push(producto);
        localStorage.setItem("productos", JSON.stringify(productos));

        cerrarModal("addProducto");
        cargarProductos();

        txtNombre.value = "";
        txtPrecio.value = "";
        txtCantidad.value = "";
        txtCategoria.value = "";
        txtImagen.value = "";
        let fileAdd = document.getElementById("imageFileAdd");
        if (fileAdd) fileAdd.value = "";
    };
}

if (btnEdit) {
    btnEdit.onclick = () => {
        let txtNombre = document.getElementById("nombree");
        let txtPrecio = document.getElementById("precioe");
        let txtCantidad = document.getElementById("cantidade");
        let txtCategoria = document.getElementById("categoriae");
        let txtImagen = document.getElementById("image");
        let posicion = document.getElementById("posicion");

        if (txtNombre.value == "" || txtPrecio.value == "" || txtCantidad.value == "" || txtCategoria.value == "" || txtImagen.value == "") {
            alert("ERROR: CAMPOS VACIOS");
            return;
        }

        const idx = parseInt(posicion.value, 10);
        productos[idx].nombre = txtNombre.value;
        productos[idx].precio = txtPrecio.value;
        productos[idx].cantidad = txtCantidad.value;
        productos[idx].categoria = txtCategoria.value;
        productos[idx].imagen = txtImagen.value;
        localStorage.setItem("productos", JSON.stringify(productos));

        document.getElementById("editProducto").close();

        txtNombre.value = "";
        txtPrecio.value = "";
        txtCantidad.value = "";
        txtCategoria.value = "";
        txtImagen.value = "";
        let fileEdit = document.getElementById("imageFile");
        if (fileEdit) fileEdit.value = "";
        cargarProductos();
    };
}

const cargarProductos = () => {
    let datos = localStorage.getItem("productos");
    productos = datos ? JSON.parse(datos) : [];

    cargarSelectCategorias(productos);

    const filtroSelect = document.getElementById("filtroCategoria");
    const categoriaSeleccionada = filtroSelect ? normalizarTexto(filtroSelect.value) : "";

    const registrosFiltrados = productos
        .map((producto, indexReal) => ({ producto, indexReal }))
        .filter(({ producto }) => {
            if (!categoriaSeleccionada) return true;
            return normalizarTexto(producto.categoria) === categoriaSeleccionada;
        });

    if (window.$ && $.fn && $.fn.DataTable && $.fn.DataTable.isDataTable("#miTabla")) {
        window.tablaProductos.destroy();
    }

    let tbody = document.getElementById("productos");
    let tabla = "";

    registrosFiltrados.forEach(({ producto, indexReal }) => {
        let nombre = producto.nombre || "";
        let precio = producto.precio || 0;
        let cantidad = producto.cantidad || 0;
        let categoria = producto.categoria || "";
        let imagen = (producto.imagen && producto.imagen !== "undefined") ? producto.imagen : "";

        tabla += `<tr class="text-center">
            <td><b>${nombre.toUpperCase()}</b></td>
            <td><b>$ ${parseFloat(precio).toFixed(2)}</b></td>
            <td><b>${cantidad}</b></td>
            <td><b>${categoria.toUpperCase()}</b></td>
            <td>
                ${imagen ? `<img src="${imagen}" alt="${nombre}" width="50" height="50">` : '<span>Sin imagen</span>'}
            </td>
            <td>
                <button type="button" class="btn-solid btn-styled theme-danger" onclick="eliminarProducto(${indexReal})"><i class="bi bi-trash3"></i></button>
                <button type="button" class="btn-solid btn-styled theme-warning" onclick="editarProducto(${indexReal})"><i class="bi bi-pencil"></i></button>
            </td>
        </tr>`;
    });

    if (tbody) {
        tbody.innerHTML = tabla;
    }

    totalPrecioProducto(registrosFiltrados.map((item) => item.producto));

    if (typeof window.refrescarDataTable === "function") {
        window.refrescarDataTable();
    }
};

const cerrarModal = (idModal) => {
    const modalElement = document.getElementById(idModal);
    if (modalElement) {
        modalElement.close();
    }
};

const editarProducto = (posicion) => {
    const producto = productos[posicion];
    if (!producto) return;

    document.getElementById("nombree").value = producto.nombre;
    document.getElementById("precioe").value = producto.precio;
    document.getElementById("cantidade").value = producto.cantidad;
    cargarSelectCategorias(productos);
    document.getElementById("categoriae").value = producto.categoria;
    document.getElementById("image").value = producto.imagen;
    document.getElementById("posicion").value = posicion;

    const modal = document.getElementById("editProducto");
    if (modal) {
        modal.showModal();
    }
};

const swalWithBootstrapButtons = Swal.mixin({
    customClass: {
        confirmButton: "btn-solid btn-styled theme-success mx-5",
        cancelButton: "btn-solid btn-styled theme-danger"
    },
    buttonsStyling: false
});

const negro = Swal.mixin({
    customClass: {
        confirmButton: "btn-solid btn-styled theme-dark",
    },
    buttonsStyling: false
});

function totalPrecioProducto(lista = productos) {
    let sumaTotalPrecio = 0;
    let sumaTotalCantidad = 0;
    let sumaTotalGeneral = 0;

    lista.forEach((p) => {
        let pPrecio = parseFloat(p.precio) || 0;
        let pCantidad = parseFloat(p.cantidad) || 0;
        sumaTotalPrecio += pPrecio;
        sumaTotalCantidad += pCantidad;
        sumaTotalGeneral += pPrecio * pCantidad;
    });

    let tPrecio = document.getElementById("totalPrecio");
    let tCantidad = document.getElementById("totalCantidad");
    let tPrecioProducto = document.getElementById("totalPrecioProducto");

    if (tPrecio) tPrecio.textContent = `$ ${sumaTotalPrecio.toFixed(2)}`;
    if (tCantidad) tCantidad.textContent = sumaTotalCantidad;
    if (tPrecioProducto) tPrecioProducto.textContent = `$ ${sumaTotalGeneral.toFixed(2)}`;
}

const eliminarProducto = (posicion) => {
    swalWithBootstrapButtons.fire({
        title: "ELIMINAR REGISTRO",
        text: "Estas seguro de eliminar este registro?",
        icon: "error",
        showCancelButton: true,
        confirmButtonText: "SI",
        cancelButtonText: "NO",
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            productos.splice(posicion, 1);
            localStorage.setItem("productos", JSON.stringify(productos));
            cargarProductos();

            negro.fire({ title: "ELIMINADO", text: "Registro eliminado correctamente", icon: "success" });
        }
    });
};

document.addEventListener("DOMContentLoaded", () => {
    const filtroSelect = document.getElementById("filtroCategoria");
    if (filtroSelect) {
        filtroSelect.addEventListener("change", () => {
            cargarProductos();
        });
    }
    cargarProductos();
});