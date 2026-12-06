import { api, ApiError, BASE_URL } from "../services/api";

function crearRespuesta(status, cuerpo) {
    return {
        status: status,
        ok: status >= 200 && status < 300,
        text: function () {
            return Promise.resolve(cuerpo);
        }
    };
}

describe("Cliente api", function () {
    beforeEach(function () {
        localStorage.clear();
        sessionStorage.clear();
        window.fetch = jasmine.createSpy("fetch");
    });

    it("apunta a la URL base del backend", function () {
        expect(BASE_URL.endsWith("/api/v1")).toBe(true);
    });

    it("realiza peticiones GET y devuelve el JSON", async function () {
        window.fetch.and.returnValue(Promise.resolve(crearRespuesta(200, '{"ok":true}')));

        const datos = await api.get("/productos");

        expect(datos).toEqual({ ok: true });
        const llamada = window.fetch.calls.mostRecent().args;
        expect(llamada[0]).toBe(BASE_URL + "/productos");
        expect(llamada[1].method).toBe("GET");
        expect(llamada[1].body).toBeUndefined();
        expect(llamada[1].headers.Accept).toBe("application/json");
    });

    it("envía el cuerpo como JSON en POST", async function () {
        window.fetch.and.returnValue(Promise.resolve(crearRespuesta(201, '{"id":1}')));

        await api.post("/productos", { nombre: "Zap" });

        const opciones = window.fetch.calls.mostRecent().args[1];
        expect(opciones.method).toBe("POST");
        expect(opciones.body).toBe(JSON.stringify({ nombre: "Zap" }));
        expect(opciones.headers["Content-Type"]).toBe("application/json");
    });

    it("agrega el token de localStorage como Bearer", async function () {
        localStorage.setItem("athlex_token", "abc123");
        window.fetch.and.returnValue(Promise.resolve(crearRespuesta(200, "{}")));

        await api.get("/auth/me");

        const opciones = window.fetch.calls.mostRecent().args[1];
        expect(opciones.headers.Authorization).toBe("Bearer abc123");
    });

    it("usa el token de sessionStorage cuando no hay en localStorage", async function () {
        sessionStorage.setItem("athlex_token", "sess456");
        window.fetch.and.returnValue(Promise.resolve(crearRespuesta(200, "{}")));

        await api.get("/auth/me");

        const opciones = window.fetch.calls.mostRecent().args[1];
        expect(opciones.headers.Authorization).toBe("Bearer sess456");
    });

    it("devuelve null cuando la respuesta es 204", async function () {
        window.fetch.and.returnValue(Promise.resolve(crearRespuesta(204, "")));

        const datos = await api.eliminar("/productos/1");

        expect(datos).toBeNull();
    });

    it("devuelve el texto cuando la respuesta no es JSON", async function () {
        window.fetch.and.returnValue(Promise.resolve(crearRespuesta(200, "texto-plano")));

        const datos = await api.get("/x");

        expect(datos).toBe("texto-plano");
    });

    it("lanza ApiError con el mensaje y estado del backend", async function () {
        window.fetch.and.returnValue(
            Promise.resolve(crearRespuesta(400, '{"message":"Error de prueba"}'))
        );

        let error = null;
        try {
            await api.get("/x");
        } catch (excepcion) {
            error = excepcion;
        }

        expect(error instanceof ApiError).toBe(true);
        expect(error.estado).toBe(400);
        expect(error.message).toBe("Error de prueba");
    });

    it("adjunta los detalles de validación del backend", async function () {
        window.fetch.and.returnValue(
            Promise.resolve(crearRespuesta(422, '{"mensaje":"Fallo","detalles":"campo"}'))
        );

        let error = null;
        try {
            await api.post("/x", {});
        } catch (excepcion) {
            error = excepcion;
        }

        expect(error.message).toBe("Fallo");
        expect(error.detalles).toBe("campo");
    });

    it("usa un mensaje por defecto cuando el error no trae texto", async function () {
        window.fetch.and.returnValue(Promise.resolve(crearRespuesta(500, "boom")));

        let error = null;
        try {
            await api.get("/x");
        } catch (excepcion) {
            error = excepcion;
        }

        expect(error.estado).toBe(500);
        expect(error.message).toContain("500");
    });

    it("lanza ApiError con estado 0 cuando falla la conexión", async function () {
        window.fetch.and.returnValue(Promise.reject(new Error("offline")));

        let error = null;
        try {
            await api.get("/x");
        } catch (excepcion) {
            error = excepcion;
        }

        expect(error.estado).toBe(0);
        expect(error.message).toContain(BASE_URL);
    });

    it("usa los métodos PUT, PATCH y DELETE", async function () {
        window.fetch.and.returnValue(Promise.resolve(crearRespuesta(200, "{}")));

        await api.put("/x/1", { a: 1 });
        expect(window.fetch.calls.mostRecent().args[1].method).toBe("PUT");

        await api.patch("/x/1", { b: 2 });
        expect(window.fetch.calls.mostRecent().args[1].method).toBe("PATCH");

        await api.eliminar("/x/1");
        expect(window.fetch.calls.mostRecent().args[1].method).toBe("DELETE");
    });
});
