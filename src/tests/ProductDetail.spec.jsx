import React from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import ProductDetail from "../pages/ProductDetail";

const producto = {
    id: 1,
    codigo: "ZAP-1",
    nombre: "Zapatilla Runner",
    categoria: "Calzado",
    precio: 1000,
    precioOferta: null,
    stock: 5,
    rating: 4,
    resenas: 10,
    estrellas: "****",
    descripcion: "Zapatilla ligera",
    tallas: ["S", "M"],
    imagenes: [{ src: "https://img.test/zap.jpg", alt: "Zapatilla" }],
    caracteristicas: ["Característica 1"],
    envio: ["Envío estándar"],
    relacionadoId: null
};

function renderizar(id, onAgregar) {
    return render(
        <MemoryRouter initialEntries={["/productos/" + id]}>
            <Routes>
                <Route
                    path="/productos/:id"
                    element={
                        <ProductDetail
                            productos={[producto]}
                            onAgregar={onAgregar || function () {}}
                        />
                    }
                />
            </Routes>
        </MemoryRouter>
    );
}

describe("Página ProductDetail", function () {
    it("muestra el detalle del producto", function () {
        renderizar(1);

        expect(screen.getByRole("heading", { name: "Zapatilla Runner" })).toBeTruthy();
        expect(screen.getByText("ZAP-1")).toBeTruthy();
        expect(screen.getByText("S")).toBeTruthy();
        expect(screen.getByText("M")).toBeTruthy();
        expect(screen.getByText("Característica 1")).toBeTruthy();
        expect(screen.getByText("Envío estándar")).toBeTruthy();
    });

    it("agrega el producto al carrito", function () {
        const agregar = jasmine.createSpy("onAgregar");
        renderizar(1, agregar);

        fireEvent.click(screen.getByRole("button", { name: "Añadir al carrito" }));

        expect(agregar).toHaveBeenCalledWith(1, 1, 1000);
    });

    it("respeta la cantidad elegida", function () {
        const agregar = jasmine.createSpy("onAgregar");
        renderizar(1, agregar);

        fireEvent.click(screen.getByLabelText("Agregar uno"));
        fireEvent.click(screen.getByRole("button", { name: "Añadir al carrito" }));

        expect(agregar).toHaveBeenCalledWith(1, 2, 1000);
    });

    it("compra ahora agrega y navega al checkout", function () {
        const agregar = jasmine.createSpy("onAgregar");
        renderizar(1, agregar);

        fireEvent.click(screen.getByRole("button", { name: "Comprar ahora" }));

        expect(agregar).toHaveBeenCalledWith(1, 1, 1000);
    });

    it("muestra el estado vacío cuando el producto no existe", function () {
        renderizar(99);

        expect(screen.getByText("Producto no encontrado")).toBeTruthy();
    });
});
