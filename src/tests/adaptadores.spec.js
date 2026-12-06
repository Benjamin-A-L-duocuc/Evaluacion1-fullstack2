import {
    ENVIO_ESTANDAR,
    ESTADOS_BOLETA,
    tipoDesdeRol,
    usuarioDesdeApi,
    estrellasDe,
    adaptarProducto,
    etiquetaEstado,
    estadoApi,
    adaptarBoleta,
    filaVentaDesdeBoleta
} from "../services/adaptadores";

describe("Adaptadores de datos", function () {
    it("traduce el rol a un tipo legible", function () {
        expect(tipoDesdeRol("ADMIN")).toBe("Administrador");
        expect(tipoDesdeRol("VENDEDOR")).toBe("Vendedor");
        expect(tipoDesdeRol("CLIENTE")).toBe("Cliente");
        expect(tipoDesdeRol(undefined)).toBe("Cliente");
    });

    it("adapta el usuario de la API", function () {
        const usuario = usuarioDesdeApi({
            id: 1,
            nombre: "Ana",
            correo: "ana@duoc.cl",
            rol: "ADMIN"
        });

        expect(usuario.tipo).toBe("Administrador");
        expect(usuario.correo).toBe("ana@duoc.cl");
    });

    it("calcula las estrellas redondeando y acotando", function () {
        expect(estrellasDe(4.8)).toBe(estrellasDe(5));
        expect(estrellasDe(-2)).toBe(estrellasDe(0));
        expect(estrellasDe(9)).toBe(estrellasDe(5));
    });

    it("adapta un producto con todos sus campos", function () {
        const producto = adaptarProducto({
            id: 1,
            codigo: "ZAP-1",
            nombre: "Zapatilla",
            descripcion: "Descripción larga",
            descripcionCorta: "Corta",
            categoriaNombre: "Calzado",
            precio: "1000",
            precioOferta: "800",
            stock: "3",
            stockCritico: "2",
            rating: 4,
            tallas: "S, M",
            urlImagen: "https://img.test/1.jpg",
            altImagen: "Zapatilla"
        });

        expect(producto.categoria).toBe("Calzado");
        expect(producto.precio).toBe(1000);
        expect(producto.precioOferta).toBe(800);
        expect(producto.stock).toBe(3);
        expect(producto.stockCritico).toBe(2);
        expect(producto.descripcionCorta).toBe("Corta");
        expect(producto.tallas).toEqual(["S", "M"]);
        expect(producto.imagenes[0].src).toBe("https://img.test/1.jpg");
        expect(producto.caracteristicas).toEqual(["Descripción larga"]);
        expect(producto.envio).toBe(ENVIO_ESTANDAR);
        expect(producto.relacionadoId).toBeNull();
    });

    it("aplica valores por defecto al adaptar un producto", function () {
        const producto = adaptarProducto({ id: 2, codigo: "POL-1", precio: 500, stock: 1 });

        expect(producto.categoria).toBe("Sin categoría");
        expect(producto.precioOferta).toBeNull();
        expect(producto.stockCritico).toBe(5);
        expect(producto.descripcionCorta).toContain("Producto deportivo Athlex");
        expect(producto.tallas).toEqual([]);
        expect(producto.caracteristicas).toEqual([]);
        expect(producto.imagenes[0].src).toContain("athlex-POL-1");
    });

    it("traduce los estados de boleta en ambos sentidos", function () {
        expect(etiquetaEstado("PENDIENTE")).toBe("Pendiente");
        expect(etiquetaEstado("ENTREGADO")).toBe("Entregado");
        expect(etiquetaEstado(null)).toBe("Pendiente");
        expect(estadoApi("Entregado")).toBe("ENTREGADO");
        expect(estadoApi("desconocido")).toBe("PENDIENTE");
        expect(ESTADOS_BOLETA.length).toBe(4);
    });

    it("adapta una boleta con detalles", function () {
        const boleta = adaptarBoleta({
            id: 9,
            fecha: "2026-01-15T12:00:00",
            clienteNombre: "Ana",
            clienteCorreo: "ana@duoc.cl",
            total: "2500",
            estado: "ENTREGADO",
            detalles: [
                { nombre: "Zapatilla", cantidad: 2 },
                { nombre: "Polera", cantidad: 1 }
            ]
        });

        expect(boleta.id).toBe(9);
        expect(boleta.fechaISO).toBe("2026-01-15T12:00:00");
        expect(boleta.fecha).toBeTruthy();
        expect(boleta.cliente).toBe("ana@duoc.cl");
        expect(boleta.producto).toBe("Zapatilla, Polera");
        expect(boleta.cantidad).toBe(3);
        expect(boleta.total).toBe(2500);
        expect(boleta.estado).toBe("Entregado");
        expect(boleta.estadoApi).toBe("ENTREGADO");
    });

    it("adapta una boleta sin detalles", function () {
        const boleta = adaptarBoleta({
            id: 10,
            clienteNombre: "Ana",
            total: "0",
            estado: "PENDIENTE"
        });

        expect(boleta.producto).toBe("Sin productos");
        expect(boleta.cantidad).toBe(0);
        expect(boleta.cliente).toBe("Ana");
    });

    it("convierte una boleta en fila de venta", function () {
        const boleta = {
            id: 1,
            fecha: "2026-01-01T00:00:00",
            clienteCorreo: "ana@duoc.cl",
            total: 1000,
            estado: "PENDIENTE",
            detalles: []
        };

        expect(filaVentaDesdeBoleta(boleta)).toEqual(adaptarBoleta(boleta));
    });
});
