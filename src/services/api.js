const CONFIGURADA =
    typeof process !== "undefined" && process.env
        ? process.env.REACT_APP_API_URL
        : undefined;

const BASE_URL = (CONFIGURADA || "http://localhost:4040/api/v1").replace(/\/+$/, "");

const CLAVE_TOKEN = "athlex_token";

export class ApiError extends Error {
    constructor(mensaje, estado) {
        super(mensaje);
        this.name = "ApiError";
        this.estado = estado;
    }
}

function leerToken() {
    try {
        return (
            localStorage.getItem(CLAVE_TOKEN) ||
            sessionStorage.getItem(CLAVE_TOKEN) ||
            null
        );
    } catch (error) {
        return null;
    }
}

async function solicitar(ruta, opciones) {
    const config = opciones || {};
    const cabeceras = { Accept: "application/json", ...(config.headers || {}) };

    if (config.body !== undefined) {
        cabeceras["Content-Type"] = "application/json";
    }

    const token = leerToken();
    if (token) {
        cabeceras.Authorization = "Bearer " + token;
    }

    let respuesta;
    try {
        respuesta = await fetch(BASE_URL + ruta, {
            method: config.method || "GET",
            headers: cabeceras,
            body: config.body !== undefined ? JSON.stringify(config.body) : undefined
        });
    } catch (error) {
        throw new ApiError(
            "No se pudo conectar con el servidor en " + BASE_URL + ". Verifica que el backend esté iniciado.",
            0
        );
    }

    if (respuesta.status === 204) return null;

    const texto = await respuesta.text();
    let datos = null;
    if (texto) {
        try {
            datos = JSON.parse(texto);
        } catch (error) {
            datos = texto;
        }
    }

    if (!respuesta.ok) {
        const mensaje =
            (datos && (datos.message || datos.mensaje)) ||
            "La solicitud falló con el código " + respuesta.status + ".";
        const error = new ApiError(mensaje, respuesta.status);
        if (datos && datos.detalles) error.detalles = datos.detalles;
        throw error;
    }

    return datos;
}

export const api = {
    get: function (ruta) {
        return solicitar(ruta);
    },
    post: function (ruta, body) {
        return solicitar(ruta, { method: "POST", body: body });
    },
    put: function (ruta, body) {
        return solicitar(ruta, { method: "PUT", body: body });
    },
    patch: function (ruta, body) {
        return solicitar(ruta, { method: "PATCH", body: body });
    },
    eliminar: function (ruta) {
        return solicitar(ruta, { method: "DELETE" });
    }
};

export { BASE_URL };
