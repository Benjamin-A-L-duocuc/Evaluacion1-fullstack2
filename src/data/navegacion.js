export const navegacionCliente = [
    { to: "/home", label: "Inicio" },
    { to: "/productos", label: "Productos" },
    { to: "/categorias", label: "Categorías" },
    { to: "/ofertas", label: "Ofertas" },
    { to: "/nosotros", label: "Nosotros" },
    { to: "/contacto", label: "Contacto" }
];

export const navegacionAdmin = [
    { to: "/admin", label: "Panel" },
    { to: "/admin/productos", label: "Productos" },
    { to: "/admin/ventas", label: "Ventas" },
    { to: "/home", label: "Ver tienda" }
];

export const navegacionVendedor = [
    { to: "/admin", label: "Panel" },
    { to: "/admin/ventas", label: "Ventas" },
    { to: "/home", label: "Ver tienda" }
];

export const footerCliente = [
    { to: "/home", label: "Inicio" },
    { to: "/productos", label: "Productos" },
    { to: "/categorias", label: "Categorías" },
    { to: "/ofertas", label: "Ofertas" },
    { to: "/nosotros", label: "Nosotros" },
    { to: "/contacto", label: "Contacto" },
    { to: "/carrito", label: "Carrito" }
];

export const footerAdmin = [
    { to: "/admin", label: "Panel" },
    { to: "/admin/productos", label: "Productos" },
    { to: "/admin/ventas", label: "Ventas" },
    { to: "/home", label: "Ver tienda" }
];

export const footerVendedor = [
    { to: "/admin", label: "Panel" },
    { to: "/admin/ventas", label: "Ventas" },
    { to: "/home", label: "Ver tienda" }
];

export const menuAdmin = [
    { to: "/admin", label: "Inicio", clave: "inicio" },
    { to: "/admin/productos", label: "Productos", clave: "productos" },
    { to: "/admin/ventas", label: "Ventas", clave: "ventas" }
];

export const menuVendedor = [
    { to: "/admin", label: "Inicio", clave: "inicio" },
    { to: "/admin/ventas", label: "Ventas", clave: "ventas" }
];

export function esAdministrador(sesion) {
    return Boolean(sesion && (sesion.tipo === "Administrador" || sesion.rol === "ADMIN"));
}

export function esVendedor(sesion) {
    return Boolean(sesion && (sesion.tipo === "Vendedor" || sesion.rol === "VENDEDOR"));
}

export function esPersonal(sesion) {
    return esAdministrador(sesion) || esVendedor(sesion);
}

export function obtenerNavegacion(sesion) {
    if (esAdministrador(sesion)) return navegacionAdmin;
    if (esVendedor(sesion)) return navegacionVendedor;
    return navegacionCliente;
}

export function obtenerFooter(sesion, rutaActual) {
    let enlaces = footerCliente;
    if (esAdministrador(sesion)) enlaces = footerAdmin;
    else if (esVendedor(sesion)) enlaces = footerVendedor;

    return enlaces.filter(function (enlace) {
        return enlace.to !== rutaActual;
    });
}

export function obtenerMenuAdmin(sesion) {
    return esVendedor(sesion) ? menuVendedor : menuAdmin;
}
