import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import Offers from "../pages/Offers";

function producto(id, nombre, oferta) {
    return {
        id: id,
        codigo: "COD-" + id,
        nombre: nombre,
        categoria: "Calzado",
        precio: 1000,
        precioOferta: oferta,
        stock: 5,
        descripcionCorta: "Descripción breve",
        imagenes: [{ src: "https://img.test/" + id + ".jpg", alt: nombre }],
        tallas: []
    };
}

describe("Página Offers", function () {
    it("lista los productos con descuento", function () {
        render(
            <MemoryRouter>
                <Offers
                    productos={[producto(1, "Zapatilla Oferta", 800)]}
                    onAgregar={function () {}}
                />
            </MemoryRouter>
        );

        expect(screen.getByText("Ofertas de la temporada")).toBeTruthy();
        expect(screen.getByText("Zapatilla Oferta")).toBeTruthy();
        expect(screen.getByText("Oferta")).toBeTruthy();
        expect(screen.getByText("$800")).toBeTruthy();
    });

    it("muestra el estado vacío cuando no hay ofertas", function () {
        render(
            <MemoryRouter>
                <Offers productos={[producto(2, "Sin Oferta", null)]} onAgregar={function () {}} />
            </MemoryRouter>
        );

        expect(screen.getByText(/No hay ofertas disponibles/)).toBeTruthy();
    });
});
