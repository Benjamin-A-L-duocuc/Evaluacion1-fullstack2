import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import Failure from "../pages/Failure";

function renderizar(state) {
    return render(
        <MemoryRouter
            initialEntries={[
                { pathname: "/compra-fallida", state: state }
            ]}
        >
            <Routes>
                <Route path="/compra-fallida" element={<Failure />} />
            </Routes>
        </MemoryRouter>
    );
}

describe("Página Failure", function () {
    it("muestra el motivo del pago rechazado", function () {
        renderizar({
            numeroPedido: "A-8",
            motivo: "El banco emisor rechazó el pago.",
            total: 1500
        });

        expect(screen.getByText("No pudimos completar tu compra")).toBeTruthy();
        expect(screen.getByText("El banco emisor rechazó el pago.")).toBeTruthy();
        expect(screen.getByText("A-8")).toBeTruthy();
        expect(screen.getByText("$1.500")).toBeTruthy();
    });

    it("muestra un mensaje por defecto cuando no hay datos", function () {
        renderizar(undefined);

        expect(screen.getByText(/problema al procesar el pago/)).toBeTruthy();
    });
});
