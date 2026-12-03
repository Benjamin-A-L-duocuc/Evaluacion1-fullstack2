export const ENVIO_ESTANDAR = [
    "Despacho a domicilio en 2 a 4 días hábiles en la Región Metropolitana y hasta 6 días hábiles en regiones.",
    "También puedes retirar tu pedido gratis en nuestra tienda física."
];

const ESTADOS = {
    PENDIENTE: "Pendiente",
    EN_TRANSITO: "En tránsito",
    ENTREGADO: "Entregado",
    CANCELADO: "Cancelado"
};

export const ESTADOS_BOLETA = ["Pendiente", "En tránsito", "Entregado", "Cancelado"];

export function tipoDesdeRol(rol) {
    if (rol === "ADMIN") return "Administrador";
    if (rol === "VENDEDOR") return "Vendedor";
    return "Cliente";
}

export function usuarioDesdeApi(usuario) {
    return {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rut: usuario.rut,
        direccion: usuario.direccion,
        rol: usuario.rol,
        tipo: tipoDesdeRol(usuario.rol)
    };
}

export function estrellasDe(rating) {
    const valor = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    return "★".repeat(valor) + "☆".repeat(5 - valor);
}

function textoDescripcion(producto) {
    return (
        producto.descripcionCorta ||
        producto.descripcion ||
        "Producto deportivo Athlex disponible en nuestra tienda."
    );
}

export function adaptarProducto(producto) {
    const descripcionCorta = textoDescripcion(producto);
    const imagen =
        producto.urlImagen ||
        "https://picsum.photos/seed/athlex-" +
            encodeURIComponent(producto.codigo || producto.id) +
            "/600/400";

    return {
        ...producto,
        categoria: producto.categoriaNombre || "Sin categoría",
        precio: Number(producto.precio),
        precioOferta:
            producto.precioOferta === null || producto.precioOferta === undefined
                ? null
                : Number(producto.precioOferta),
        stock: Number(producto.stock),
        stockCritico:
            producto.stockCritico === null || producto.stockCritico === undefined
                ? 5
                : Number(producto.stockCritico),
        descripcionCorta: descripcionCorta,
        descripcionDestacada: descripcionCorta,
        estrellas: estrellasDe(producto.rating),
        tallas: producto.tallas
            ? String(producto.tallas)
                  .split(",")
                  .map(function (talla) { return talla.trim(); })
                  .filter(Boolean)
            : [],
        imagenes: [
            {
                src: imagen,
                alt: producto.altImagen || producto.nombre || "Producto Athlex"
            }
        ],
        caracteristicas: producto.descripcion ? [producto.descripcion] : [],
        envio: ENVIO_ESTANDAR,
        relacionadoId: null
    };
}

export function etiquetaEstado(estado) {
    return ESTADOS[estado] || estado || "Pendiente";
}

export function estadoApi(etiqueta) {
    const encontrado = Object.keys(ESTADOS).find(function (clave) {
        return ESTADOS[clave] === etiqueta;
    });
    return encontrado || "PENDIENTE";
}

function formatearFecha(fecha) {
    if (!fecha) return "";
    const valor = new Date(fecha);
    if (isNaN(valor.getTime())) return String(fecha);
    return valor.toLocaleDateString("es-CL");
}

export function adaptarBoleta(boleta) {
    const detalles = Array.isArray(boleta.detalles) ? boleta.detalles : [];
    const nombres = detalles.map(function (detalle) { return detalle.nombre; });

    return {
        id: boleta.id,
        fecha: formatearFecha(boleta.fecha),
        fechaISO: boleta.fecha,
        cliente: boleta.clienteCorreo || boleta.clienteNombre,
        clienteNombre: boleta.clienteNombre,
        clienteCorreo: boleta.clienteCorreo,
        producto: nombres.length > 0 ? nombres.join(", ") : "Sin productos",
        cantidad: detalles.reduce(function (total, detalle) {
            return total + Number(detalle.cantidad || 0);
        }, 0),
        total: Number(boleta.total),
        estado: etiquetaEstado(boleta.estado),
        estadoApi: boleta.estado,
        detalles: detalles
    };
}

export function filaVentaDesdeBoleta(boleta) {
    return adaptarBoleta(boleta);
}
