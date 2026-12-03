import React, { useState } from "react";
import { Card, Table, Modal } from "react-bootstrap";
import AlertMessage from "../../components/AlertMessage";
import Boton from "../../components/Boton";
import EncabezadoPanel from "../../components/EncabezadoPanel";
import EstadoVacio from "../../components/EstadoVacio";
import Precio from "../../components/Precio";
import ProductoCampos from "../../components/ProductoCampos";
import {
    validarRequerido,
    validarRangoLargo,
    validarLargoMax,
    validarPrecio,
    validarEnteroNoNegativo
} from "../../utils/validaciones";

const FORM_VACIO = {
    codigo: "",
    nombre: "",
    categoria: "",
    descripcion: "",
    precio: "",
    stock: "",
    stockCritico: ""
};

function reglaCodigo(valor) {
    if (!validarRequerido(valor)) return "El código es requerido.";
    if (!validarRangoLargo(valor, 3, 20)) return "El código debe tener entre 3 y 20 caracteres.";
    return null;
}

function reglaNombre(valor) {
    if (!validarRequerido(valor)) return "El nombre es requerido.";
    if (!validarLargoMax(valor, 100)) return "Máximo 100 caracteres.";
    return null;
}

function reglaCategoria(valor) {
    if (!validarRequerido(valor)) return "Selecciona una categoría.";
    return null;
}

function reglaPrecio(valor) {
    if (!validarRequerido(valor)) return "El precio es requerido.";
    if (!validarPrecio(valor)) return "El precio debe ser un número mayor o igual a 0.";
    return null;
}

function reglaStock(valor) {
    if (!validarRequerido(valor)) return "El stock es requerido.";
    if (!validarEnteroNoNegativo(valor)) return "El stock debe ser un entero mayor o igual a 0.";
    return null;
}

function reglaStockCritico(valor) {
    if (String(valor).trim() === "") return null;
    if (!validarEnteroNoNegativo(valor)) {
        return "El stock crítico debe ser un entero mayor o igual a 0.";
    }
    return null;
}

const REGLAS = {
    codigo: reglaCodigo,
    nombre: reglaNombre,
    categoria: reglaCategoria,
    precio: reglaPrecio,
    stock: reglaStock,
    stockCritico: reglaStockCritico
};

function validarFormulario(datos) {
    const errores = {};
    Object.keys(REGLAS).forEach(function (campo) {
        errores[campo] = REGLAS[campo](datos[campo]) || "";
    });
    return errores;
}

function hayErrores(errores) {
    return Object.keys(errores).some(function (campo) {
        return errores[campo] !== "";
    });
}

function AdminProducts({
    productos,
    categorias,
    onCrear,
    onActualizar,
    onEliminar,
    recargarProductos
}) {
    const [nuevo, setNuevo] = useState({ ...FORM_VACIO });
    const [erroresNuevo, setErroresNuevo] = useState({});
    const [aviso, setAviso] = useState("");
    const [error, setError] = useState("");

    const [productoEditar, setProductoEditar] = useState(null);
    const [editar, setEditar] = useState({ ...FORM_VACIO });
    const [erroresEditar, setErroresEditar] = useState({});

    const nombresCategorias = (categorias || []).map(function (categoria) {
        return categoria.nombre;
    });

    function limpiarAvisos() {
        setAviso("");
        setError("");
    }

    function construirPayload(datos, base) {
        const categoria = (categorias || []).find(function (item) {
            return item.nombre === datos.categoria;
        });
        const codigo = String(datos.codigo).trim();

        return {
            codigo: codigo,
            nombre: String(datos.nombre).trim(),
            descripcion: datos.descripcion,
            descripcionCorta: datos.descripcion || "Producto Athlex.",
            categoriaId: categoria ? categoria.id : null,
            precio: Number(datos.precio),
            precioOferta: base ? base.precioOferta : null,
            stock: Number(datos.stock),
            stockCritico:
                String(datos.stockCritico).trim() === ""
                    ? 5
                    : Number(datos.stockCritico),
            urlImagen:
                (base && base.urlImagen) ||
                "https://picsum.photos/seed/athlex-" + encodeURIComponent(codigo) + "/600/400",
            altImagen: String(datos.nombre).trim(),
            tallas: base && Array.isArray(base.tallas) ? base.tallas.join(",") : "",
            rating: base ? base.rating : 5,
            resenas: base ? base.resenas : 0,
            activo: base ? base.activo : true
        };
    }

    function cambiarNuevo(campo, valor) {
        const datos = { ...nuevo, [campo]: valor };
        setNuevo(datos);
        if (erroresNuevo[campo]) {
            setErroresNuevo({ ...erroresNuevo, [campo]: REGLAS[campo](valor) || "" });
        }
        limpiarAvisos();
    }

    function enviarNuevo(evento) {
        evento.preventDefault();
        const errores = validarFormulario(nuevo);
        setErroresNuevo(errores);
        if (hayErrores(errores)) return;

        limpiarAvisos();
        onCrear(construirPayload(nuevo, null))
            .then(function () {
                setNuevo({ ...FORM_VACIO });
                setErroresNuevo({});
                setAviso("Producto agregado correctamente al catálogo.");
            })
            .catch(function (excepcion) {
                setError(excepcion.message || "No se pudo crear el producto.");
            });
    }

    function limpiarNuevo() {
        setNuevo({ ...FORM_VACIO });
        setErroresNuevo({});
        limpiarAvisos();
    }

    function abrirEditar(producto) {
        setProductoEditar(producto);
        setEditar({
            codigo: producto.codigo,
            nombre: producto.nombre,
            categoria: producto.categoria,
            descripcion: producto.descripcion || "",
            precio: String(producto.precio),
            stock: String(producto.stock),
            stockCritico: String(producto.stockCritico || "")
        });
        setErroresEditar({});
    }

    function cerrarEditar() {
        setProductoEditar(null);
        setEditar({ ...FORM_VACIO });
        setErroresEditar({});
    }

    function cambiarEditar(campo, valor) {
        const datos = { ...editar, [campo]: valor };
        setEditar(datos);
        if (erroresEditar[campo]) {
            setErroresEditar({ ...erroresEditar, [campo]: REGLAS[campo](valor) || "" });
        }
    }

    function guardarEditar(evento) {
        evento.preventDefault();
        const errores = validarFormulario(editar);
        setErroresEditar(errores);
        if (hayErrores(errores)) return;

        limpiarAvisos();
        onActualizar(productoEditar.id, construirPayload(editar, productoEditar))
            .then(function () {
                setAviso("Producto actualizado correctamente.");
                cerrarEditar();
            })
            .catch(function (excepcion) {
                setError(excepcion.message || "No se pudo actualizar el producto.");
            });
    }

    function eliminar(producto) {
        if (!window.confirm("¿Desactivar el producto " + producto.nombre + "?")) return;
        limpiarAvisos();
        onEliminar(producto.id)
            .then(function () {
                setAviso("Producto desactivado del catálogo.");
            })
            .catch(function (excepcion) {
                setError(excepcion.message || "No se pudo desactivar el producto.");
            });
    }

    function actualizarCatalogo() {
        limpiarAvisos();
        recargarProductos()
            .then(function () {
                setAviso("Catálogo actualizado desde el servidor.");
            })
            .catch(function (excepcion) {
                setError(excepcion.message || "No se pudo actualizar el catálogo.");
            });
    }

    return (
        <>
            <EncabezadoPanel
                className="mb-4"
                titulo="Gestión de productos"
                tituloAs="h1"
                tituloClassName="h3 mb-1"
                subtitulo="Administra los productos disponibles en tu sitio."
                accion={
                    <Boton type="button" variante="outline" onClick={actualizarCatalogo}>
                        Actualizar catálogo
                    </Boton>
                }
            />

            <AlertMessage show={Boolean(aviso)}>{aviso}</AlertMessage>
            <AlertMessage tipo="error" show={Boolean(error)}>{error}</AlertMessage>

            <Card className="p-3 mb-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                    <h2 className="h5 mb-0">Productos en el catálogo</h2>
                    <span className="text-secondary small">
                        {productos.length} productos
                    </span>
                </div>
                <div className="table-responsive">
                    <Table className="tabla-admin align-middle">
                        <thead>
                            <tr>
                                <th>Código</th>
                                <th>Nombre</th>
                                <th>Categoría</th>
                                <th>Precio</th>
                                <th>Stock</th>
                                <th>Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {productos.map(function (producto) {
                                const critico =
                                    Number(producto.stock) <= Number(producto.stockCritico || 0);
                                return (
                                    <tr key={producto.id}>
                                        <td>{producto.codigo}</td>
                                        <td>{producto.nombre}</td>
                                        <td>{producto.categoria}</td>
                                        <Precio
                                            as="td"
                                            className="clave-precio"
                                            valor={producto.precio}
                                        />
                                        <td>
                                            {critico ? (
                                                <span className="alerta-stock">
                                                    {producto.stock}
                                                </span>
                                            ) : (
                                                producto.stock
                                            )}
                                        </td>
                                        <td>
                                            <Boton
                                                type="button"
                                                variante="outline"
                                                tamano="sm"
                                                className="me-2"
                                                title="Editar"
                                                onClick={function () {
                                                    abrirEditar(producto);
                                                }}
                                            >
                                                ✏️
                                            </Boton>
                                            <Boton
                                                type="button"
                                                variante="outline"
                                                tamano="sm"
                                                title="Desactivar"
                                                onClick={function () {
                                                    eliminar(producto);
                                                }}
                                            >
                                                🗑️
                                            </Boton>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </Table>
                </div>
                {productos.length === 0 ? (
                    <EstadoVacio
                        variante="texto"
                        mensaje="No hay productos. Usa el formulario de abajo para agregar el primero."
                    />
                ) : null}
            </Card>

            <Card className="p-4">
                <h2 className="h5 mb-3">Agregar producto al catálogo</h2>

                <form id="formProducto" noValidate onSubmit={enviarNuevo}>
                    <ProductoCampos
                        datos={nuevo}
                        errores={erroresNuevo}
                        onCambiar={cambiarNuevo}
                        conPlaceholders
                        categorias={nombresCategorias}
                    />

                    <div className="d-flex gap-2">
                        <Boton type="submit" variante="acento">
                            Agregar producto
                        </Boton>
                        <Boton type="button" variante="outline" onClick={limpiarNuevo}>
                            Limpiar
                        </Boton>
                    </div>
                </form>
            </Card>

            <Modal show={Boolean(productoEditar)} onHide={cerrarEditar} size="lg">
                <form noValidate onSubmit={guardarEditar}>
                    <Modal.Header closeButton>
                        <Modal.Title as="h2" className="h5">
                            Editar producto
                        </Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <ProductoCampos
                            idPrefix="editar"
                            datos={editar}
                            errores={erroresEditar}
                            onCambiar={cambiarEditar}
                            categorias={nombresCategorias}
                        />
                    </Modal.Body>
                    <Modal.Footer>
                        <Boton type="button" variante="outline" onClick={cerrarEditar}>
                            Cancelar
                        </Boton>
                        <Boton type="submit" variante="acento">
                            Guardar cambios
                        </Boton>
                    </Modal.Footer>
                </form>
            </Modal>
        </>
    );
}

export default AdminProducts;
