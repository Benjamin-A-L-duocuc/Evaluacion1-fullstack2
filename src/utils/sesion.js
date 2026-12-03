/* =========================================================
   Athlex Store React - utils/sesion.js
   Persistencia de la sesión y del token JWT en localStorage
   para que la sesión sobreviva a recargas del navegador.
   ========================================================= */

const CLAVE_SESION = "athlex_sesion_react";
const CLAVE_TOKEN = "athlex_token";

function leer(clave) {
    try {
        return localStorage.getItem(clave) || sessionStorage.getItem(clave);
    } catch (error) {
        return null;
    }
}

export function guardarSesion(usuario) {
    try {
        localStorage.setItem(CLAVE_SESION, JSON.stringify(usuario));
    } catch (error) {
        // Sin almacenamiento disponible: la sesión se mantiene solo en memoria.
    }
}

export function obtenerSesion() {
    try {
        const dato = leer(CLAVE_SESION);
        return dato ? JSON.parse(dato) : null;
    } catch (error) {
        return null;
    }
}

export function guardarToken(token) {
    try {
        localStorage.setItem(CLAVE_TOKEN, token);
    } catch (error) {
        // Sin almacenamiento disponible.
    }
}

export function obtenerToken() {
    return leer(CLAVE_TOKEN);
}

export function cerrarSesion() {
    try {
        localStorage.removeItem(CLAVE_SESION);
        localStorage.removeItem(CLAVE_TOKEN);
        sessionStorage.removeItem(CLAVE_SESION);
        sessionStorage.removeItem(CLAVE_TOKEN);
    } catch (error) {
        // Sin almacenamiento disponible.
    }
}
