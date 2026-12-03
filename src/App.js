import React, { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Layout from "./components/Layout";
import AdminLayout from "./components/AdminLayout";
import AlertMessage from "./components/AlertMessage";

import Login from "./pages/Login";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetail from "./pages/ProductDetail";
import Categories from "./pages/Categories";
import Offers from "./pages/Offers";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Success from "./pages/Success";
import Failure from "./pages/Failure";
import ProductTemplate from "./pages/ProductTemplate";

import AdminHome from "./pages/admin/AdminHome";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminSales from "./pages/admin/AdminSales";

import {
    leerCarrito,
    guardarCarrito,
    agregarItem,
    cambiarCantidad,
    quitarItem,
    vaciarCarrito
} from "./data/carrito";
import { esAdministrador } from "./data/navegacion";
import {
    obtenerSesion,
    guardarSesion,
    cerrarSesion,
    obtenerToken,
    guardarToken
} from "./utils/sesion";
import { authApi, productosApi, categoriasApi, boletasApi } from "./services/athlexApi";
import { adaptarProducto, adaptarBoleta, usuarioDesdeApi } from "./services/adaptadores";

function App() {
    const [sesion, setSesion] = useState(function () {
        return obtenerToken() ? obtenerSesion() : null;
    });
    const [productos, setProductos] = useState([]);
    const [categorias, setCategorias] = useState([]);
    const [carrito, setCarrito] = useState(leerCarrito());
    const [ventas, setVentas] = useState([]);
    const [error, setError] = useState("");

    const cargarCatalogo = useCallback(async function () {
        const [listaProductos, listaCategorias] = await Promise.all([
            productosApi.listar(),
            categoriasApi.listar()
        ]);
        setProductos(listaProductos.map(adaptarProducto));
        setCategorias(listaCategorias);
    }, []);

    const cargarVentas = useCallback(
        async function () {
            if (!sesion) {
                setVentas([]);
                return;
            }
            const lista = await boletasApi.listar();
            setVentas(lista.map(adaptarBoleta));
        },
        [sesion]
    );

    useEffect(
        function () {
            let cancelado = false;

            async function iniciar() {
                try {
                    await cargarCatalogo();
                } catch (excepcion) {
                    if (!cancelado) setError(excepcion.message);
                }

                if (obtenerToken()) {
                    try {
                        const datos = await authApi.me();
                        const usuario = usuarioDesdeApi(datos);
                        guardarSesion(usuario);
                        if (!cancelado) setSesion(usuario);
                    } catch (excepcion) {
                        cerrarSesion();
                        if (!cancelado) setSesion(null);
                    }
                }
            }

            iniciar();
            return function () {
                cancelado = true;
            };
        },
        [cargarCatalogo]
    );

    useEffect(
        function () {
            cargarVentas().catch(function (excepcion) {
                setError(excepcion.message);
            });
        },
        [cargarVentas]
    );

    useEffect(
        function () {
            if (productos.length === 0) return;

            setCarrito(function (actual) {
                let cambio = false;

                const siguiente = actual.map(function (item) {
                    const producto = productos.find(function (candidato) {
                        return candidato.id === item.productoId;
                    });
                    if (!producto) return item;

                    const enOferta =
                        producto.precioOferta !== null &&
                        producto.precioOferta !== undefined;
                    const precio = enOferta ? producto.precioOferta : producto.precio;

                    if (precio !== item.precioUnitario) {
                        cambio = true;
                        return { ...item, precioUnitario: precio };
                    }
                    return item;
                });

                if (!cambio) return actual;
                guardarCarrito(siguiente);
                return siguiente;
            });
        },
        [productos]
    );

    async function recargarProductos() {
        try {
            await cargarCatalogo();
            setError("");
        } catch (excepcion) {
            setError(excepcion.message);
        }
    }

    async function recargarVentas() {
        try {
            await cargarVentas();
            setError("");
        } catch (excepcion) {
            setError(excepcion.message);
        }
    }

    async function completarSesion(datos) {
        guardarToken(datos.token);

        let usuario = usuarioDesdeApi(datos);
        try {
            const perfil = await authApi.me();
            usuario = usuarioDesdeApi(perfil);
        } catch (excepcion) {
            // Si /auth/me falla, mantenemos los datos mínimos del login.
        }

        guardarSesion(usuario);
        setSesion(usuario);
        return usuario;
    }

    async function iniciarSesion(correo, clave) {
        const datos = await authApi.login(correo, clave);
        return completarSesion(datos);
    }

    async function registrarCuenta(formulario) {
        const datos = await authApi.registrar(formulario);
        return completarSesion(datos);
    }

    function cerrarSesionApp() {
        cerrarSesion();
        setSesion(null);
        setVentas([]);
    }

    function agregarAlCarrito(productoId, cantidad, precioUnitario) {
        const nuevoCarrito = agregarItem(carrito, productoId, cantidad, precioUnitario);
        guardarCarrito(nuevoCarrito);
        setCarrito(nuevoCarrito);
    }

    function actualizarCantidadCarrito(indice, cantidad) {
        const nuevoCarrito = cambiarCantidad(carrito, indice, cantidad);
        guardarCarrito(nuevoCarrito);
        setCarrito(nuevoCarrito);
    }

    function quitarDelCarrito(indice) {
        const nuevoCarrito = quitarItem(carrito, indice);
        guardarCarrito(nuevoCarrito);
        setCarrito(nuevoCarrito);
    }

    function vaciarCarritoApp() {
        const nuevoCarrito = vaciarCarrito();
        setCarrito(nuevoCarrito);
    }

    async function registrarCompra(items) {
        const boleta = await boletasApi.crear(
            items.map(function (item) {
                return { productoId: item.productoId, cantidad: item.cantidad };
            })
        );

        try {
            await Promise.all([cargarCatalogo(), cargarVentas()]);
        } catch (excepcion) {
            setError(excepcion.message);
        }

        return adaptarBoleta(boleta);
    }

    async function crearProductoApp(datos) {
        await productosApi.crear(datos);
        await cargarCatalogo();
    }

    async function actualizarProductoApp(id, datos) {
        await productosApi.actualizar(id, datos);
        await cargarCatalogo();
    }

    async function eliminarProductoApp(id) {
        await productosApi.desactivar(id);
        await cargarCatalogo();
    }

    async function cambiarEstadoVenta(id, estado) {
        await boletasApi.cambiarEstado(id, estado);
        await cargarVentas();
    }

    async function eliminarVenta(id) {
        await boletasApi.eliminar(id);
        await cargarVentas();
    }

    function conLayout(elemento) {
        return (
            <Layout sesion={sesion} onCerrarSesion={cerrarSesionApp}>
                {elemento}
            </Layout>
        );
    }

    function rutaAdmin(contenido, active) {
        return (
            <AdminLayout sesion={sesion} onCerrarSesion={cerrarSesionApp} active={active}>
                {contenido}
            </AdminLayout>
        );
    }

    function rutaProductosAdmin() {
        if (!sesion) return <Navigate to="/" replace />;
        if (!esAdministrador(sesion)) return <Navigate to="/admin/ventas" replace />;
        return rutaAdmin(
            <AdminProducts
                productos={productos}
                categorias={categorias}
                onCrear={crearProductoApp}
                onActualizar={actualizarProductoApp}
                onEliminar={eliminarProductoApp}
                recargarProductos={recargarProductos}
            />,
            "productos"
        );
    }

    const destinoSesion =
        sesion && (sesion.tipo === "Administrador" || sesion.tipo === "Vendedor")
            ? "/admin"
            : "/home";

    return (
        <BrowserRouter>
            {error ? (
                <div className="container pt-3">
                    <AlertMessage tipo="error" show={true}>
                        {error}
                    </AlertMessage>
                </div>
            ) : null}

            <Routes>
                <Route
                    path="/"
                    element={
                        sesion ? (
                            <Navigate to={destinoSesion} replace />
                        ) : (
                            <Login
                                iniciarSesion={iniciarSesion}
                                registrarCuenta={registrarCuenta}
                            />
                        )
                    }
                />

                <Route
                    path="/home"
                    element={conLayout(
                        <Home productos={productos} onAgregar={agregarAlCarrito} />
                    )}
                />
                <Route
                    path="/productos"
                    element={conLayout(
                        <Products productos={productos} onAgregar={agregarAlCarrito} />
                    )}
                />
                <Route
                    path="/productos/:id"
                    element={conLayout(
                        <ProductDetail productos={productos} onAgregar={agregarAlCarrito} />
                    )}
                />
                <Route
                    path="/categorias"
                    element={conLayout(
                        <Categories productos={productos} onAgregar={agregarAlCarrito} />
                    )}
                />
                <Route
                    path="/ofertas"
                    element={conLayout(
                        <Offers productos={productos} onAgregar={agregarAlCarrito} />
                    )}
                />
                <Route path="/nosotros" element={conLayout(<About />)} />
                <Route path="/contacto" element={conLayout(<Contact />)} />
                <Route
                    path="/carrito"
                    element={conLayout(
                        <Cart
                            carrito={carrito}
                            productos={productos}
                            onCantidad={actualizarCantidadCarrito}
                            onQuitar={quitarDelCarrito}
                            onVaciar={vaciarCarritoApp}
                        />
                    )}
                />
                <Route
                    path="/checkout"
                    element={conLayout(
                        <Checkout
                            sesion={sesion}
                            carrito={carrito}
                            productos={productos}
                            registrarCompra={registrarCompra}
                            vaciarCarrito={vaciarCarritoApp}
                        />
                    )}
                />
                <Route
                    path="/compra-exitosa"
                    element={conLayout(<Success />)}
                />
                <Route
                    path="/compra-fallida"
                    element={conLayout(<Failure />)}
                />
                <Route
                    path="/producto-plantilla"
                    element={conLayout(<ProductTemplate />)}
                />

                <Route
                    path="/admin"
                    element={rutaAdmin(
                        <AdminHome productos={productos} ventas={ventas} sesion={sesion} />,
                        "inicio"
                    )}
                />
                <Route path="/admin/productos" element={rutaProductosAdmin()} />
                <Route
                    path="/admin/ventas"
                    element={rutaAdmin(
                        <AdminSales
                            ventas={ventas}
                            sesion={sesion}
                            onCambiarEstado={cambiarEstadoVenta}
                            onEliminar={eliminarVenta}
                            recargarVentas={recargarVentas}
                        />,
                        "ventas"
                    )}
                />

                <Route path="*" element={<Navigate to="/home" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
