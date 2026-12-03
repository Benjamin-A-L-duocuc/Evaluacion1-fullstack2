import React from "react";
import { Card, Row, Col } from "react-bootstrap";
import Boton from "../../components/Boton";
import EncabezadoPanel from "../../components/EncabezadoPanel";
import Precio from "../../components/Precio";
import SummaryCard from "../../components/SummaryCard";
import { esAdministrador } from "../../data/navegacion";

function AdminHome({ productos, ventas, sesion }) {
    const administrador = esAdministrador(sesion);
    const categorias = productos.reduce(function (lista, producto) {
        if (!lista.includes(producto.categoria)) lista.push(producto.categoria);
        return lista;
    }, []);

    const criticos = productos.filter(function (producto) {
        return Number(producto.stock) <= Number(producto.stockCritico || 0);
    });

    const totalRecaudado = ventas.reduce(function (total, venta) {
        return total + Number(venta.total);
    }, 0);

    const enTransito = ventas.filter(function (venta) {
        return venta.estado === "En tránsito";
    }).length;

    return (
        <>
            <h1 className="h3 mb-1">Panel de administración</h1>
            <p className="text-secondary mb-4">
                Gestiona el contenido de la tienda Athlex desde este panel.
            </p>

            <Row className="g-3 mb-4">
                <Col md={6} lg={4}>
                    <SummaryCard
                        numero={productos.length}
                        etiqueta="Productos en catálogo"
                        to="/admin/productos"
                    />
                </Col>
                <Col md={6} lg={4}>
                    <SummaryCard
                        numero={categorias.length}
                        etiqueta="Categorías activas"
                        to="/categorias"
                    />
                </Col>
                <Col md={6} lg={4}>
                    <SummaryCard
                        numero={criticos.length}
                        etiqueta="Alertas de stock crítico"
                        to="/admin/productos"
                    />
                </Col>
            </Row>

            <Card className="p-4 mb-4">
                <EncabezadoPanel
                    titulo="Gestión de productos"
                    tituloAs="h2"
                    tituloClassName="h5 mb-1"
                    subtitulo={
                        administrador
                            ? "Administra los productos disponibles en tu sitio: agrega, edita o desactiva artículos del catálogo."
                            : "Los productos los administra un usuario con perfil Administrador."
                    }
                    subtituloClassName="text-secondary small mb-0"
                    accion={
                        administrador ? (
                            <Boton to="/admin/productos">Ir a gestión</Boton>
                        ) : null
                    }
                />
            </Card>

            <Card className="p-4 mb-4">
                <EncabezadoPanel
                    titulo="Compras realizadas"
                    tituloAs="h2"
                    tituloClassName="h5 mb-1"
                    subtitulo="Consulta el historial de ventas y los pedidos de los clientes."
                    subtituloClassName="text-secondary small mb-0"
                    accion={
                        <Boton variante="outline" to="/admin/ventas">
                            Ver ventas
                        </Boton>
                    }
                >
                    <p className="text-secondary small mb-0 mt-2">
                        {ventas.length} ventas registradas ·{" "}
                        <Precio valor={totalRecaudado} /> recaudados · {enTransito}{" "}
                        pedidos en tránsito.
                    </p>
                </EncabezadoPanel>
            </Card>

            {criticos.length > 0 ? (
                <Card className="p-4 mb-4">
                    <h2 className="h5 mb-2">Productos con stock crítico</h2>
                    <ul className="mb-0">
                        {criticos.map(function (producto) {
                            return (
                                <li key={producto.id}>
                                    {producto.nombre} · {producto.stock} unidades disponibles
                                    (mínimo {producto.stockCritico})
                                </li>
                            );
                        })}
                    </ul>
                </Card>
            ) : null}

            <p className="text-secondary small mt-4 mb-0">
                Panel protegido con sesión y token JWT: los perfiles{" "}
                <strong>Administrador</strong> y <strong>Vendedor</strong> pueden ingresar. Solo el
                administrador puede modificar productos y ventas.
            </p>
        </>
    );
}

export default AdminHome;
