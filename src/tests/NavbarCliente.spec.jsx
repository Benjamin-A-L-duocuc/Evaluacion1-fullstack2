import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import NavbarCliente from "../components/NavbarCliente";

const sesionCliente = { nombre: "Ana", tipo: "Cliente", rol: "CLIENTE" };
const sesionAdmin = { nombre: "Bea", tipo: "Administrador", rol: "ADMIN" };

describe("NavbarCliente", function () {
    it("saluda al cliente y muestra la navegación de tienda", function () {
        render(
            <MemoryRouter initialEntries={["/home"]}>
                <NavbarCliente sesion={sesionCliente} onCerrarSesion={function () {}} />
            </MemoryRouter>
        );

        expect(screen.getByText("Hola, Ana")).toBeTruthy();
        expect(screen.getByRole("link", { name: /Productos/ })).toBeTruthy();
        expect(screen.getByRole("link", { name: /Carrito/ })).toBeTruthy();
        expect(screen.getByRole("link", { name: /Athlex/ }).getAttribute("href")).toBe("/home");
    });

    it("muestra la navegación de administración sin carrito", function () {
        render(
            <MemoryRouter initialEntries={["/admin"]}>
                <NavbarCliente sesion={sesionAdmin} onCerrarSesion={function () {}} />
            </MemoryRouter>
        );

        expect(screen.getByRole("link", { name: /Panel/ })).toBeTruthy();
        expect(screen.getByRole("link", { name: /Ventas/ })).toBeTruthy();
        expect(screen.queryByRole("link", { name: /Carrito/ })).toBeNull();
        expect(screen.getByRole("link", { name: /Athlex/ }).getAttribute("href")).toBe("/admin");
    });

    it("cierra sesión cuando el usuario confirma", function () {
        const cerrar = jasmine.createSpy("cerrarSesion");
        spyOn(window, "confirm").and.returnValue(true);

        render(
            <MemoryRouter initialEntries={["/home"]}>
                <NavbarCliente sesion={sesionCliente} onCerrarSesion={cerrar} />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByText("Cerrar sesión"));

        expect(cerrar).toHaveBeenCalled();
    });
});
