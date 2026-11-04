import React from "react";
import NavbarCliente from "./NavbarCliente";
import Footer from "./Footer";

function Layout({ sesion, onCerrarSesion, children }) {
    return (
        <>
            <NavbarCliente sesion={sesion} onCerrarSesion={onCerrarSesion} />
            {children}
            <Footer sesion={sesion} />
        </>
    );
}

export default Layout;
