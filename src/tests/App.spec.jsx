import React from "react";
import { render, screen } from "@testing-library/react";
import App from "../App";

describe("Aplicación Athlex", function () {
    beforeEach(function () {
        localStorage.clear();
        sessionStorage.clear();
        window.history.pushState({}, "", "/");

        window.fetch = function () {
            const datos = [];
            return Promise.resolve({
                status: 200,
                ok: true,
                text: function () {
                    return Promise.resolve(JSON.stringify(datos));
                }
            });
        };
    });

    it("renderiza la portada de inicio de sesión en la ruta principal", function () {
        render(<App />);
        expect(screen.getByText("Tienda Deportiva · Inicia sesión")).toBeTruthy();
        expect(screen.getByRole("button", { name: "Ingresar" })).toBeTruthy();
    });
});
