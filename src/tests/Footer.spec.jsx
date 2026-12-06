import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import Footer from "../components/Footer";

describe("Footer", function () {
    it("muestra enlaces de cliente y oculta la ruta actual", function () {
        render(
            <MemoryRouter initialEntries={["/home"]}>
                <Footer sesion={null} />
            </MemoryRouter>
        );

        expect(screen.getByText("Productos")).toBeTruthy();
        expect(screen.getByText("Carrito")).toBeTruthy();
        expect(screen.queryByText("Inicio")).toBeNull();
    });

    it("muestra los enlaces de administración", function () {
        render(
            <MemoryRouter initialEntries={["/home"]}>
                <Footer sesion={{ tipo: "Administrador", rol: "ADMIN" }} />
            </MemoryRouter>
        );

        expect(screen.getByText("Panel")).toBeTruthy();
        expect(screen.getByText("Ventas")).toBeTruthy();
        expect(screen.getByText(/2026 Athlex/)).toBeTruthy();
    });
});
