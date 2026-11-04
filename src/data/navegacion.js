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

export const menuAdmin = [
    { to: "/admin", label: "Inicio", clave: "inicio" },
    { to: "/admin/productos", label: "Productos", clave: "productos" },
    { to: "/admin/ventas", label: "Ventas", clave: "ventas" }
];

export function esAdministrador(sesion) {
    return Boolean(sesion && sesion.tipo === "Administrador");
}

export function obtenerNavegacion(sesion) {
    return esAdministrador(sesion) ? navegacionAdmin : navegacionCliente;
}

export function obtenerFooter(sesion, rutaActual) {
    const enlaces = esAdministrador(sesion) ? footerAdmin : footerCliente;
    return enlaces.filter(function (enlace) {
        return enlace.to !== rutaActual;
    });
}

export function obtenerMenuAdmin() {
    return menuAdmin;
}
