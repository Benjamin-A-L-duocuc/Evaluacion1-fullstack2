export function obtenerDestacados(productos, cantidad) {
    const limite = cantidad || 2;
    const lista = Array.isArray(productos) ? productos : [];
    const ofertas = lista.filter(function (producto) {
        return producto.precioOferta !== null && producto.precioOferta !== undefined;
    });

    if (ofertas.length > 0) {
        return {
            modo: "ofertas",
            productos: ofertas
                .slice()
                .sort(function (a, b) {
                    return a.precioOferta - b.precioOferta || a.id - b.id;
                })
                .slice(0, limite)
        };
    }

    return {
        modo: "precios",
        productos: lista
            .slice()
            .sort(function (a, b) {
                return a.precio - b.precio || a.id - b.id;
            })
            .slice(0, limite)
    };
}
