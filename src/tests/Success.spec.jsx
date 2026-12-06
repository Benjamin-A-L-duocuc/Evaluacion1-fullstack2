import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import Success from "../pages/Success";

const resumen = {
    numeroPedido: "A-7",
    fecha: "01/01/2026",
    cliente: "Ana Pérez",
    entrega: "domicilio",
    direccion: "Calle 1, Santiago",
    items: [
        {
            productoId: 1,
            precioUnitario: 1000,
            nombre: "Zapatilla Runner",
            cantidad: 2,
            subtotal: 2000
        }
    ],
    subtotal: 2000,
    envio: 0,
    total: 2000
};

function renderizar(state) {
    return render(
        <MemoryRouter
            initialEntries={[
                { pathname: "/compra-exitosa", state: state }
            ]}
        >
            <Routes>
                <Route path="/compra-exitosa" element={<Success />} />
            </Routes>
        </MemoryRouter>
    );
}

describe("Página Success", function () {
    it("muestra el resumen de la compra exitosa", function () {
        renderizar(resumen);

        expect(screen.getByText(/Gracias por tu compra/)).toBeTruthy();
        expect(screen.getByText("A-7")).toBeTruthy();
        expect(screen.getByText("Ana Pérez")).toBeTruthy();
        expect(screen.getByText("Zapatilla Runner")).toBeTruthy();
        expect(screen.getByText("Gratis")).toBeTruthy();
        expect(screen.getAllByText("$2.000").length).toBeGreaterThan(0);
    });

    it("avisa cuando no hay detalle de la compra", function () {
        renderizar(undefined);

        expect(screen.getByText(/No encontramos el detalle/)).toBeTruthy();
    });
});
