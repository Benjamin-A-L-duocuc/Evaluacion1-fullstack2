import {
    guardarSesion,
    obtenerSesion,
    guardarToken,
    obtenerToken,
    cerrarSesion
} from "../utils/sesion";

describe("Persistencia de sesión", function () {
    beforeEach(function () {
        localStorage.clear();
        sessionStorage.clear();
    });

    it("guarda y recupera la sesión del usuario", function () {
        const usuario = { nombre: "Ana", rol: "CLIENTE", tipo: "Cliente" };
        guardarSesion(usuario);

        expect(obtenerSesion()).toEqual(usuario);
    });

    it("devuelve null cuando no hay sesión", function () {
        expect(obtenerSesion()).toBeNull();
    });

    it("devuelve null cuando la sesión está corrupta", function () {
        localStorage.setItem("athlex_sesion_react", "{no-es-json");
        expect(obtenerSesion()).toBeNull();
    });

    it("guarda y recupera el token", function () {
        guardarToken("jwt-123");
        expect(obtenerToken()).toBe("jwt-123");
    });

    it("recupera el token desde sessionStorage si no está en localStorage", function () {
        sessionStorage.setItem("athlex_token", "jwt-session");
        expect(obtenerToken()).toBe("jwt-session");
    });

    it("cerrarSesion elimina sesión y token de ambos almacenamientos", function () {
        localStorage.setItem("athlex_sesion_react", "{}");
        localStorage.setItem("athlex_token", "a");
        sessionStorage.setItem("athlex_sesion_react", "{}");
        sessionStorage.setItem("athlex_token", "b");

        cerrarSesion();

        expect(localStorage.getItem("athlex_sesion_react")).toBeNull();
        expect(localStorage.getItem("athlex_token")).toBeNull();
        expect(sessionStorage.getItem("athlex_sesion_react")).toBeNull();
        expect(sessionStorage.getItem("athlex_token")).toBeNull();
    });
});
