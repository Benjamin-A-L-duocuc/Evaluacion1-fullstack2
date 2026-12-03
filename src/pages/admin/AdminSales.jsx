import React, { useState } from "react";
import { Card, Table } from "react-bootstrap";
import AlertMessage from "../../components/AlertMessage";
import Boton from "../../components/Boton";
import EncabezadoPanel from "../../components/EncabezadoPanel";
import EstadoVacio from "../../components/EstadoVacio";
import Precio from "../../components/Precio";
import SummaryCard from "../../components/SummaryCard";
import { esAdministrador } from "../../data/navegacion";
import { ESTADOS_BOLETA, estadoApi } from "../../services/adaptadores";

function AdminSales({ ventas, sesion, onCambiarEstado, onEliminar, recargarVentas }) {
    const [aviso, setAviso] = useState("");
    const [error, setError] = useState("");
    const administrador = esAdministrador(sesion);

    const totalRecaudado = ventas.reduce(function (total, venta) {
        return total + Number(venta.total);
    }, 0);

    const enTransito = ventas.filter(function (venta) {
        return venta.estado === "En tránsito";
    }).length;

    const pendientes = ventas.filter(function (venta) {
        return venta.estado === "Pendiente";
    }).length;

    function cambiarEstado(id, etiqueta) {
        setAviso("");
        setError("");
        onCambiarEstado(id, estadoApi(etiqueta))
            .then(function () {
                setAviso("Estado del pedido actualizado.");
            })
            .catch(function (excepcion) {
                setError(excepcion.message || "No se pudo actualizar el estado.");
            });
    }

    function eliminar(id) {
        if (!window.confirm("¿Eliminar este registro de venta?")) return;
        setAviso("");
        setError("");
        onEliminar(id)
            .then(function () {
                setAviso("Registro de venta eliminado.");
            })
            .catch(function (excepcion) {
                setError(excepcion.message || "No se pudo eliminar la venta.");
            });
    }

    function actualizar() {
        setAviso("");
        setError("");
        recargarVentas()
            .then(function () {
                setAviso("Historial actualizado desde el servidor.");
            })
            .catch(function (excepcion) {
                setError(excepcion.message || "No se pudo actualizar el historial.");
            });
    }

    return (
        <>
            <EncabezadoPanel
                className="mb-4"
                titulo="Compras realizadas"
                tituloAs="h1"
                tituloClassName="h3 mb-1"
                subtitulo="Consulta el historial de ventas de la tienda."
                accion={
                    <Boton type="button" variante="outline" onClick={actualizar}>
                        Actualizar historial
                    </Boton>
                }
            />

            <AlertMessage show={Boolean(aviso)}>{aviso}</AlertMessage>
            <AlertMessage tipo="error" show={Boolean(error)}>{error}</AlertMessage>

            <div className="row g-3 mb-4">
                <div className="col-md-4">
                    <SummaryCard numero={ventas.length} etiqueta="Ventas registradas" />
                </div>
                <div className="col-md-4">
                    <SummaryCard
                        numero={<Precio valor={totalRecaudado} />}
                        etiqueta="Total recaudado"
                    />
                </div>
                <div className="col-md-4">
                    <SummaryCard numero={enTransito} etiqueta="Pedidos en tránsito" />
                </div>
            </div>

            <Card className="p-3">
                <div className="d-flex justify-content-between align-items-center mb-2">
                    <h2 className="h5 mb-0">Historial de compras</h2>
                    <span className="text-secondary small">
                        {ventas.length} registros · {pendientes} pendientes
                    </span>
                </div>

                <div className="table-responsive">
                    <Table className="tabla-admin align-middle">
                        <thead>
                            <tr>
                                <th>N° Pedido</th>
                                <th>Fecha</th>
                                <th>Cliente</th>
                                <th>Producto</th>
                                <th>Cant.</th>
                                <th>Total</th>
                                <th>Estado</th>
                                {administrador ? <th>Acciones</th> : null}
                            </tr>
                        </thead>
                        <tbody>
                            {ventas.map(function (venta) {
                                return (
                                    <tr key={venta.id}>
                                        <td>#{venta.id}</td>
                                        <td>{venta.fecha}</td>
                                        <td>{venta.cliente}</td>
                                        <td>{venta.producto}</td>
                                        <td>{venta.cantidad}</td>
                                        <Precio
                                            as="td"
                                            className="clave-precio"
                                            valor={venta.total}
                                        />
                                        <td>
                                            <select
                                                className="form-select form-select-sm"
                                                value={venta.estado}
                                                disabled={!administrador}
                                                onChange={function (e) {
                                                    cambiarEstado(venta.id, e.target.value);
                                                }}
                                            >
                                                {ESTADOS_BOLETA.map(function (estado) {
                                                    return (
                                                        <option key={estado} value={estado}>
                                                            {estado}
                                                        </option>
                                                    );
                                                })}
                                            </select>
                                        </td>
                                        {administrador ? (
                                            <td>
                                                <Boton
                                                    type="button"
                                                    variante="outline"
                                                    tamano="sm"
                                                    title="Eliminar registro"
                                                    onClick={function () {
                                                        eliminar(venta.id);
                                                    }}
                                                >
                                                    🗑️
                                                </Boton>
                                            </td>
                                        ) : null}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </Table>
                </div>

                {ventas.length === 0 ? (
                    <EstadoVacio
                        variante="texto"
                        mensaje="No hay ventas registradas. Los pedidos de los clientes aparecerán aquí."
                    />
                ) : null}

                {administrador ? null : (
                    <p className="text-secondary small mb-0 mt-3">
                        Perfil Vendedor: puedes revisar los pedidos, pero solo un administrador
                        puede cambiar su estado o eliminarlos.
                    </p>
                )}
            </Card>
        </>
    );
}

export default AdminSales;
