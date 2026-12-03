import { obtenerDestacados } from "../utils/destacados";

describe("Destacados de la portada", function () {
    const productos = [
        { id: 1, precio: 20000, precioOferta: null },
        { id: 2, precio: 30000, precioOferta: 15000 },
        { id: 3, precio: 10000, precioOferta: null },
        { id: 4, precio: 25000, precioOferta: 12000 }
    ];

    it("selecciona las ofertas más económicas cuando existen", function () {
        const resultado = obtenerDestacados(productos, 2);

        expect(resultado.modo).toBe("ofertas");
        expect(resultado.productos.map(function (producto) {
            return producto.id;
        })).toEqual([4, 2]);
    });

    it("selecciona los precios más bajos cuando no hay ofertas", function () {
        const sinOfertas = productos.map(function (producto) {
            return { ...producto, precioOferta: null };
        });

        const resultado = obtenerDestacados(sinOfertas, 2);

        expect(resultado.modo).toBe("precios");
        expect(resultado.productos.map(function (producto) {
            return producto.id;
        })).toEqual([3, 1]);
    });
});
