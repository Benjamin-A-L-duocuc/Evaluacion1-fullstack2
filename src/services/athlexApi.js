import { api } from "./api";

export const authApi = {
    login: function (correo, clave) {
        return api.post("/auth/login", { correo: correo, clave: clave });
    },
    registrar: function (datos) {
        return api.post("/auth/register", datos);
    },
    me: function () {
        return api.get("/auth/me");
    }
};

export const productosApi = {
    listar: function (filtros) {
        const opciones = filtros || {};
        const parametros = new URLSearchParams();
        if (opciones.buscar) parametros.set("buscar", opciones.buscar);
        if (opciones.categoriaId) parametros.set("categoriaId", opciones.categoriaId);
        if (opciones.soloOfertas) parametros.set("soloOfertas", "true");
        const consulta = parametros.toString();
        return api.get("/productos" + (consulta ? "?" + consulta : ""));
    },
    listarTodos: function () {
        return api.get("/productos/todos");
    },
    obtener: function (id) {
        return api.get("/productos/" + id);
    },
    crear: function (datos) {
        return api.post("/productos", datos);
    },
    actualizar: function (id, datos) {
        return api.put("/productos/" + id, datos);
    },
    desactivar: function (id) {
        return api.eliminar("/productos/" + id);
    }
};

export const categoriasApi = {
    listar: function () {
        return api.get("/categorias");
    },
    obtener: function (id) {
        return api.get("/categorias/" + id);
    },
    crear: function (datos) {
        return api.post("/categorias", datos);
    },
    actualizar: function (id, datos) {
        return api.put("/categorias/" + id, datos);
    },
    eliminar: function (id) {
        return api.eliminar("/categorias/" + id);
    }
};

export const boletasApi = {
    listar: function () {
        return api.get("/boletas");
    },
    obtener: function (id) {
        return api.get("/boletas/" + id);
    },
    crear: function (items) {
        return api.post("/boletas", { items: items });
    },
    cambiarEstado: function (id, estado) {
        return api.patch("/boletas/" + id + "/estado", { estado: estado });
    },
    eliminar: function (id) {
        return api.eliminar("/boletas/" + id);
    }
};

export const usuariosApi = {
    listar: function () {
        return api.get("/usuarios");
    },
    obtener: function (id) {
        return api.get("/usuarios/" + id);
    },
    actualizar: function (id, datos) {
        return api.patch("/usuarios/" + id, datos);
    },
    eliminar: function (id) {
        return api.eliminar("/usuarios/" + id);
    }
};
