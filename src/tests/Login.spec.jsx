import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import Login from "../pages/Login";

function renderizar(props = {}) {
    return render(
        <MemoryRouter>
            <Login
                iniciarSesion={props.iniciarSesion || function () {}}
                registrarCuenta={props.registrarCuenta || function () {}}
            />
        </MemoryRouter>
    );
}

describe("Página Login", function () {
    it("muestra el formulario de inicio de sesión", function () {
        renderizar();

        expect(screen.getByText(/Tienda Deportiva/)).toBeTruthy();
        expect(screen.getByRole("button", { name: "Ingresar" })).toBeTruthy();
        expect(screen.getByText(/Cuentas de demostraci/)).toBeTruthy();
    });

    it("valida los campos vacíos al iniciar sesión", function () {
        renderizar();

        fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

        expect(screen.getByText("El correo es requerido.")).toBeTruthy();
        expect(screen.getByText("La contraseña es requerida.")).toBeTruthy();
    });

    it("inicia sesión y navega al home del cliente", async function () {
        const iniciar = jasmine.createSpy("iniciarSesion").and.returnValue(
            Promise.resolve({ nombre: "Ana", tipo: "Cliente" })
        );
        spyOn(window, "alert");
        renderizar({ iniciarSesion: iniciar });

        const login = document.querySelector("#formLogin");
        const campos = within(login);
        fireEvent.change(campos.getByLabelText("Correo electrónico"), {
            target: { value: "ana@duoc.cl" }
        });
        fireEvent.change(campos.getByLabelText("Contraseña"), {
            target: { value: "clave123" }
        });
        fireEvent.click(campos.getByRole("button", { name: "Ingresar" }));

        await waitFor(function () {
            expect(iniciar).toHaveBeenCalledWith("ana@duoc.cl", "clave123");
        });
        expect(window.alert).toHaveBeenCalled();
    });

    it("muestra el error cuando las credenciales fallan", async function () {
        const iniciar = jasmine
            .createSpy("iniciarSesion")
            .and.returnValue(Promise.reject(new Error("Credenciales inválidas")));
        renderizar({ iniciarSesion: iniciar });

        const login = document.querySelector("#formLogin");
        const campos = within(login);
        fireEvent.change(campos.getByLabelText("Correo electrónico"), {
            target: { value: "ana@duoc.cl" }
        });
        fireEvent.change(campos.getByLabelText("Contraseña"), {
            target: { value: "clave123" }
        });
        fireEvent.click(campos.getByRole("button", { name: "Ingresar" }));

        await waitFor(function () {
            expect(screen.getByText("Credenciales inválidas")).toBeTruthy();
        });
    });

    it("valida el formulario de creación de cuenta", function () {
        renderizar();

        fireEvent.click(screen.getAllByRole("button", { name: "Crear cuenta" })[0]);

        const registro = document.querySelector("#formRegistro");
        const campos = within(registro);
        fireEvent.click(campos.getByRole("button", { name: "Crear cuenta" }));

        expect(screen.getByText("El nombre es requerido.")).toBeTruthy();
        expect(screen.getByText("El RUT es requerido.")).toBeTruthy();
    });
});
