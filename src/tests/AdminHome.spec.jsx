import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import AdminHome from "../pages/admin/AdminHome";

const productos = [
    { id: 1, nombre: "Zap", categoria: "Calzado", stock: 2, stockCritico: 5 },
    { id: 2, nombre: "Polera", categoria: "Ropa", stock: 10, stockCritico: 5 }
];

const ventas = [{ id: 1, total: 1000, estado: "En tránsito" }];

const sesionAdmin = { nombre: "Bea", tipo: "Administrador", rol: "ADMIN" };
const sesionVendedor = { nombre: "Vic", tipo: "Vendedor", rol: "VENDEDOR" };

function renderizar(sesion) {
    return render(
        <MemoryRouter>
            <AdminHome
                productos={productos}
                ventas={ventas}
                sesion={sesion || sesionAdmin}
            />
        </MemoryRouter>
    );
}

describe("Página AdminHome", function () {
    it("muestra los indicadores del panel", function () {
        renderizar();

        expect(screen.getByText("Panel de administración")).toBeTruthy();
        expect(screen.getByText("Productos en catálogo")).toBeTruthy();
        expect(screen.getByText("Categorías activas")).toBeTruthy();
        expect(screen.getByText("Alertas de stock crítico")).toBeTruthy();
        expect(screen.getByText("Compras realizadas")).toBeTruthy();
        expect(screen.getByText("Productos con stock crítico")).toBeTruthy();
        expect(screen.getByText(/Zap/)).toBeTruthy();
        expect(screen.getAllByText("$1.000").length).toBeGreaterThan(0);
    });

    it("permite al administrador ir a la gestión de productos", function () {
        renderizar();

        expect(screen.getByRole("link", { name: "Ir a gestión" })).toBeTruthy();
    });

    it("indica al vendedor que no administra productos", function () {
        renderizar(sesionVendedor);

        expect(screen.getByText(/Los productos los administra/)).toBeTruthy();
        expect(screen.queryByRole("link", { name: "Ir a gestión" })).toBeNull();
    });
});
