import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AdminSales from "../pages/admin/AdminSales";

const ventas = [
    {
        id: 1,
        fecha: "01/01/2026",
        cliente: "Ana",
        producto: "Zapatilla",
        cantidad: 1,
        total: 1000,
        estado: "Pendiente"
    }
];

const sesionAdmin = { nombre: "Bea", tipo: "Administrador", rol: "ADMIN" };
const sesionVendedor = { nombre: "Vic", tipo: "Vendedor", rol: "VENDEDOR" };

function renderizar(overrides) {
    const props = Object.assign(
        {
            ventas: ventas,
            sesion: sesionAdmin,
            onCambiarEstado: jasmine
                .createSpy("onCambiarEstado")
                .and.returnValue(Promise.resolve()),
            onEliminar: jasmine
                .createSpy("onEliminar")
                .and.returnValue(Promise.resolve()),
            recargarVentas: jasmine
                .createSpy("recargarVentas")
                .and.returnValue(Promise.resolve())
        },
        overrides || {}
    );

    render(
        <MemoryRouter>
            <AdminSales {...props} />
        </MemoryRouter>
    );

    return props;
}

describe("Página AdminSales", function () {
    it("lista el historial de ventas", function () {
        renderizar();

        expect(screen.getByText("Compras realizadas")).toBeTruthy();
        expect(screen.getByText("#1")).toBeTruthy();
        expect(screen.getByText("Ana")).toBeTruthy();
        expect(screen.getByText("Zapatilla")).toBeTruthy();
        expect(screen.getAllByText("$1.000").length).toBeGreaterThan(0);
    });

    it("cambia el estado de una venta", async function () {
        const props = renderizar();

        fireEvent.change(screen.getByRole("combobox"), {
            target: { value: "Entregado" }
        });

        await waitFor(function () {
            expect(props.onCambiarEstado).toHaveBeenCalledWith(1, "ENTREGADO");
        });
    });

    it("actualiza el historial desde el servidor", async function () {
        const props = renderizar();

        fireEvent.click(screen.getByRole("button", { name: "Actualizar historial" }));

        await waitFor(function () {
            expect(props.recargarVentas).toHaveBeenCalled();
        });
    });

    it("elimina una venta cuando se confirma", async function () {
        const props = renderizar();
        spyOn(window, "confirm").and.returnValue(true);

        fireEvent.click(screen.getByTitle("Eliminar registro"));

        await waitFor(function () {
            expect(props.onEliminar).toHaveBeenCalledWith(1);
        });
    });

    it("muestra la vista restringida del vendedor", function () {
        renderizar({ sesion: sesionVendedor });

        expect(screen.getByRole("combobox").disabled).toBe(true);
        expect(screen.queryByTitle("Eliminar registro")).toBeNull();
        expect(screen.getByText(/solo un administrador/)).toBeTruthy();
    });

    it("muestra el estado vacío cuando no hay ventas", function () {
        renderizar({ ventas: [] });

        expect(screen.getByText(/No hay ventas registradas/)).toBeTruthy();
    });
});
