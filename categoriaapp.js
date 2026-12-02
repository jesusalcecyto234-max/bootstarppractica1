var btnSave = document.getElementById("btnSave");
var categorias = [];
var editando = -1;

const extraerNombreCategoria = (item) => {
    if (!item) return "";
    if (typeof item === "string") return item.trim();
    if (typeof item === "object") {
        return String(item.categoria ?? item.nombre ?? item.name ?? "").trim();
    }
    return "";
};

const normalizarListaCategorias = (raw) => {
    if (!raw) return [];
    let parsed;
    try {
        parsed = JSON.parse(raw);
    } catch (e) {
        console.error("JSON inválido en localStorage.categorias:", e);
        return [];
    }

    const arreglo = Array.isArray(parsed)
        ? parsed
        : (parsed && typeof parsed === "object" ? Object.values(parsed) : []);

    return arreglo
        .map((item) => ({ categoria: extraerNombreCategoria(item) }))
        .filter((item) => item.categoria.length > 0);
};

if (btnSave) {
    btnSave.onclick = () => {
        const txtCategoria = document.getElementById("categoria");
        const valorLimpio = txtCategoria ? txtCategoria.value.trim() : "";

        if (!valorLimpio) {
            alert("ERROR: CAMPO VACIO");
            return;
        }

        if (editando >= 0 && categorias[editando]) {
            const nombreAnterior = categorias[editando].categoria.toLowerCase();
            categorias[editando].categoria = valorLimpio;

            const rawProductos = localStorage.getItem("productos");
            if (rawProductos) {
                try {
                    const listaProductos = JSON.parse(rawProductos);
                    if (Array.isArray(listaProductos)) {
                        let huboCambios = false;
                        listaProductos.forEach((prod) => {
                            if (String(prod.categoria || "").trim().toLowerCase() === nombreAnterior) {
                                prod.categoria = valorLimpio;
                                huboCambios = true;
                            }
                        });
                        if (huboCambios) {
                            localStorage.setItem("productos", JSON.stringify(listaProductos));
                        }
                    }
                } catch (e) {
                    console.error("Error al sincronizar categoría en productos:", e);
                }
            }

            editando = -1;
        } else {
            categorias.push({ categoria: valorLimpio });
        }

        localStorage.setItem("categorias", JSON.stringify(categorias));

        cerrarModal("addProducto");
        cargarCategorias();

        if (txtCategoria) txtCategoria.value = "";
    };
}

const cargarCategorias = () => {
    const datos = localStorage.getItem("categorias");
    categorias = normalizarListaCategorias(datos);

    if (window.$ && $.fn && $.fn.DataTable && $.fn.DataTable.isDataTable("#miTabla") && window.tablaCategorias) {
        window.tablaCategorias.destroy();
    }

    const tbody = document.getElementById("productos");
    let tabla = "";

    categorias.forEach((item, posicion) => {
        const nombreCat = item.categoria;
        tabla += `<tr class="text-center">
            <td><b>${nombreCat.toUpperCase()}</b></td>
            <td>
                <button type="button" class="btn-solid btn-styled theme-danger" onclick="eliminarCategoria(${posicion})"><i class="bi bi-trash3"></i></button>
                <button type="button" class="btn-solid btn-styled theme-warning" onclick="editarCategoria(${posicion})"><i class="bi bi-pencil"></i></button>
            </td>
        </tr>`;
    });

    if (tbody) {
        tbody.innerHTML = tabla;
    }

    if (typeof window.refrescarDataTable === "function") {
        window.refrescarDataTable();
    }
};

const cerrarModal = (idModal) => {
    const modalElement = document.getElementById(idModal);
    if (modalElement) {
        modalElement.close();
    }
    editando = -1;
    const txtCategoria = document.getElementById("categoria");
    if (txtCategoria) {
        txtCategoria.value = "";
    }
};

const editarCategoria = (posicion) => {
    editando = posicion;
    const categoriaSeleccionada = categorias[posicion];
    const txtCategoria = document.getElementById("categoria");
    if (txtCategoria && categoriaSeleccionada) {
        txtCategoria.value = categoriaSeleccionada.categoria;
    }
    const modalElement = document.getElementById("addProducto");
    if (modalElement) {
        modalElement.showModal();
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

const eliminarCategoria = (posicion) => {
    swalWithBootstrapButtons.fire({
        title: "ELIMINAR REGISTRO",
        text: "¿Estás seguro de eliminar este registro?",
        icon: "error",
        showCancelButton: true,
        confirmButtonText: "SI",
        cancelButtonText: "NO",
        reverseButtons: true
    }).then((result) => {
        if (result.isConfirmed) {
            categorias.splice(posicion, 1);
            localStorage.setItem("categorias", JSON.stringify(categorias));
            cargarCategorias();

            negro.fire({ title: "ELIMINADO", text: "Registro eliminado correctamente", icon: "success" });
        }
    });
};

document.addEventListener("DOMContentLoaded", () => {
    cargarCategorias();
});