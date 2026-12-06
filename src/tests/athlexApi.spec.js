import { api } from "../services/api";
import {
    authApi,
    productosApi,
    categoriasApi,
    boletasApi,
    usuariosApi
} from "../services/athlexApi";

describe("Servicios athlexApi", function () {
    beforeEach(function () {
        spyOn(api, "get");
        spyOn(api, "post");
        spyOn(api, "put");
        spyOn(api, "patch");
        spyOn(api, "eliminar");
    });

    describe("authApi", function () {
        it("inicia sesión con correo y clave", function () {
            authApi.login("ana@duoc.cl", "clave");
            expect(api.post).toHaveBeenCalledWith("/auth/login", {
                correo: "ana@duoc.cl",
                clave: "clave"
            });
        });

        it("registra una cuenta", function () {
            const datos = { nombre: "Ana", correo: "ana@duoc.cl" };
            authApi.registrar(datos);
            expect(api.post).toHaveBeenCalledWith("/auth/register", datos);
        });

        it("obtiene el perfil del usuario", function () {
            authApi.me();
            expect(api.get).toHaveBeenCalledWith("/auth/me");
        });
    });

    describe("productosApi", function () {
        it("lista sin filtros", function () {
            productosApi.listar();
            expect(api.get).toHaveBeenCalledWith("/productos");
        });

        it("lista con filtros de búsqueda, categoría y ofertas", function () {
            productosApi.listar({ buscar: "zap", categoriaId: 2, soloOfertas: true });
            expect(api.get).toHaveBeenCalledWith(
                "/productos?buscar=zap&categoriaId=2&soloOfertas=true"
            );
        });

        it("lista todos los productos", function () {
            productosApi.listarTodos();
            expect(api.get).toHaveBeenCalledWith("/productos/todos");
        });

        it("obtiene un producto por id", function () {
            productosApi.obtener(5);
            expect(api.get).toHaveBeenCalledWith("/productos/5");
        });

        it("crea, actualiza y desactiva productos", function () {
            const datos = { codigo: "ZAP-1" };
            productosApi.crear(datos);
            expect(api.post).toHaveBeenCalledWith("/productos", datos);

            productosApi.actualizar(5, datos);
            expect(api.put).toHaveBeenCalledWith("/productos/5", datos);

            productosApi.desactivar(5);
            expect(api.eliminar).toHaveBeenCalledWith("/productos/5");
        });
    });

    describe("categoriasApi", function () {
        it("cubre el CRUD de categorías", function () {
            categoriasApi.listar();
            expect(api.get).toHaveBeenCalledWith("/categorias");

            categoriasApi.obtener(1);
            expect(api.get).toHaveBeenCalledWith("/categorias/1");

            const datos = { nombre: "Calzado" };
            categoriasApi.crear(datos);
            expect(api.post).toHaveBeenCalledWith("/categorias", datos);

            categoriasApi.actualizar(1, datos);
            expect(api.put).toHaveBeenCalledWith("/categorias/1", datos);

            categoriasApi.eliminar(1);
            expect(api.eliminar).toHaveBeenCalledWith("/categorias/1");
        });
    });

    describe("boletasApi", function () {
        it("cubre el CRUD de boletas", function () {
            boletasApi.listar();
            expect(api.get).toHaveBeenCalledWith("/boletas");

            boletasApi.obtener(3);
            expect(api.get).toHaveBeenCalledWith("/boletas/3");

            const items = [{ productoId: 1, cantidad: 2 }];
            boletasApi.crear(items);
            expect(api.post).toHaveBeenCalledWith("/boletas", { items: items });

            boletasApi.cambiarEstado(3, "ENTREGADO");
            expect(api.patch).toHaveBeenCalledWith("/boletas/3/estado", {
                estado: "ENTREGADO"
            });

            boletasApi.eliminar(3);
            expect(api.eliminar).toHaveBeenCalledWith("/boletas/3");
        });
    });

    describe("usuariosApi", function () {
        it("cubre el CRUD de usuarios", function () {
            usuariosApi.listar();
            expect(api.get).toHaveBeenCalledWith("/usuarios");

            usuariosApi.obtener(7);
            expect(api.get).toHaveBeenCalledWith("/usuarios/7");

            const datos = { rol: "VENDEDOR" };
            usuariosApi.actualizar(7, datos);
            expect(api.patch).toHaveBeenCalledWith("/usuarios/7", datos);

            usuariosApi.eliminar(7);
            expect(api.eliminar).toHaveBeenCalledWith("/usuarios/7");
        });
    });
});
