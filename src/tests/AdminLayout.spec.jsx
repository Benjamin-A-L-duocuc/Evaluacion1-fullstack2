import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import AdminLayout from "../components/AdminLayout";

const sesionAdmin = { nombre: "Bea", tipo: "Administrador", rol: "ADMIN" };

describe("AdminLayout", function () {
    it("renderiza el panel, el menú y el contenido", function () {
        render(
            <MemoryRouter initialEntries={["/admin/ventas"]}>
                <AdminLayout
                    sesion={sesionAdmin}
                    onCerrarSesion={function () {}}
                    active="ventas"
                >
                    <p>Panel hijo</p>
                </AdminLayout>
            </MemoryRouter>
        );

        expect(screen.getByText("Panel hijo")).toBeTruthy();
        expect(screen.getByText("Hola, Bea")).toBeTruthy();
        expect(screen.getByText("Administrador")).toBeTruthy();
        expect(screen.getByText("Ventas").className).toContain("activo");
        expect(screen.getByText(/Gesti/)).toBeTruthy();
    });

    it("redirige cuando el usuario no es personal", function () {
        render(
            <MemoryRouter initialEntries={["/admin"]}>
                <AdminLayout
                    sesion={{ tipo: "Cliente", rol: "CLIENTE" }}
                    onCerrarSesion={function () {}}
                    active="inicio"
                >
                    <p>Panel hijo</p>
                </AdminLayout>
            </MemoryRouter>
        );

        expect(screen.queryByText("Panel hijo")).toBeNull();
        expect(screen.queryByText(/Gesti/)).toBeNull();
    });

    it("cierra sesión cuando el usuario confirma", function () {
        const cerrar = jasmine.createSpy("cerrarSesion");
        spyOn(window, "confirm").and.returnValue(true);

        render(
            <MemoryRouter initialEntries={["/admin"]}>
                <AdminLayout
                    sesion={sesionAdmin}
                    onCerrarSesion={cerrar}
                    active="inicio"
                >
                    <p>Panel hijo</p>
                </AdminLayout>
            </MemoryRouter>
        );

        fireEvent.click(screen.getByText("Cerrar sesión"));

        expect(cerrar).toHaveBeenCalled();
    });
});
