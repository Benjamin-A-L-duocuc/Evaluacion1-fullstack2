import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import Categories from "../pages/Categories";

function producto(id, nombre, categoria) {
    return {
        id: id,
        codigo: "COD-" + id,
        nombre: nombre,
        categoria: categoria,
        precio: 1000,
        precioOferta: null,
        stock: 5,
        descripcionCorta: "Descripción breve",
        imagenes: [{ src: "https://img.test/" + id + ".jpg", alt: nombre }],
        tallas: []
    };
}

describe("Página Categories", function () {
    it("agrupa los productos por categoría", function () {
        render(
            <MemoryRouter>
                <Categories
                    productos={[
                        producto(1, "Zapatilla", "Calzado"),
                        producto(2, "Polera", "Ropa")
                    ]}
                    onAgregar={function () {}}
                />
            </MemoryRouter>
        );

        expect(screen.getByText("Categorías")).toBeTruthy();
        expect(screen.getByText("Calzado (1)")).toBeTruthy();
        expect(screen.getByText("Ropa (1)")).toBeTruthy();
        expect(screen.getByText("Zapatilla")).toBeTruthy();
        expect(screen.getAllByText("Ver en catálogo").length).toBe(2);
    });
});
