import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import Products from "../pages/Products";

function producto(id, nombre, categoria, descripcionCorta) {
    return {
        id: id,
        codigo: "COD-" + id,
        nombre: nombre,
        categoria: categoria,
        precio: 1000,
        precioOferta: null,
        stock: 5,
        descripcionCorta: descripcionCorta,
        imagenes: [{ src: "https://img.test/" + id + ".jpg", alt: nombre }],
        tallas: []
    };
}

const productos = [
    producto(1, "Zapatilla Runner", "Calzado", "Zapatilla ligera para correr"),
    producto(2, "Polera Air", "Ropa", "Polera transpirable")
];

function renderizar(entrada) {
    return render(
        <MemoryRouter initialEntries={[entrada || "/productos"]}>
            <Products productos={productos} onAgregar={function () {}} />
        </MemoryRouter>
    );
}

describe("Página Products", function () {
    it("muestra el catálogo completo", function () {
        renderizar();

        expect(screen.getByText("Catálogo de productos")).toBeTruthy();
        expect(screen.getByText("Zapatilla Runner")).toBeTruthy();
        expect(screen.getByText("Polera Air")).toBeTruthy();
    });

    it("filtra por texto de búsqueda", function () {
        renderizar();

        fireEvent.change(screen.getByLabelText("Buscar producto"), {
            target: { value: "zap" }
        });

        expect(screen.getByText("Zapatilla Runner")).toBeTruthy();
        expect(screen.queryByText("Polera Air")).toBeNull();
    });

    it("filtra por categoría y limpia los filtros", function () {
        renderizar();

        fireEvent.change(screen.getByLabelText("Categoría"), {
            target: { value: "Ropa" }
        });

        expect(screen.queryByText("Zapatilla Runner")).toBeNull();
        expect(screen.getByText("Polera Air")).toBeTruthy();

        fireEvent.click(screen.getByRole("button", { name: "Limpiar" }));
        expect(screen.getByText("Zapatilla Runner")).toBeTruthy();
    });

    it("lee la categoría desde la URL", function () {
        renderizar("/productos?categoria=Ropa");

        expect(screen.queryByText("Zapatilla Runner")).toBeNull();
        expect(screen.getByText("Polera Air")).toBeTruthy();
    });

    it("muestra el estado vacío cuando no hay coincidencias", function () {
        renderizar();

        fireEvent.change(screen.getByLabelText("Buscar producto"), {
            target: { value: "inexistente" }
        });

        expect(screen.getByText(/No encontramos productos/)).toBeTruthy();
    });
});
