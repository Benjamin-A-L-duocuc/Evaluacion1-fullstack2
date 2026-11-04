import { obtenerNavegacion, obtenerFooter } from "../data/navegacion";

describe("Navegación dinámica", function () {
    const cliente = { tipo: "Cliente" };
    const administrador = { tipo: "Administrador" };

    it("entrega enlaces de tienda para un cliente", function () {
        const destinos = obtenerNavegacion(cliente).map(function (enlace) {
            return enlace.to;
        });

        expect(destinos).toContain("/productos");
        expect(destinos).toContain("/ofertas");
        expect(destinos).not.toContain("/admin");
    });

    it("entrega enlaces de gestión para un administrador", function () {
        const destinos = obtenerNavegacion(administrador).map(function (enlace) {
            return enlace.to;
        });

        expect(destinos).toEqual([
            "/admin",
            "/admin/productos",
            "/admin/ventas",
            "/home"
        ]);
    });

    it("filtra el enlace de la ruta actual en el footer", function () {
        const destinos = obtenerFooter(cliente, "/productos").map(function (enlace) {
            return enlace.to;
        });

        expect(destinos).not.toContain("/productos");
        expect(destinos).toContain("/carrito");
    });
});
