import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import Cart from "../pages/Cart";

const producto = {
    id: 1,
    codigo: "ZAP-1",
    nombre: "Zapatilla Runner",
    categoria: "Calzado",
    precio: 1000,
    precioOferta: null,
    stock: 5,
    imagenes: [{ src: "https://img.test/zap.jpg", alt: "Zapatilla" }]
};

function renderizar(props = {}) {
    return render(
        <MemoryRouter>
            <Cart
                carrito={props.carrito || []}
                productos={props.productos || []}
                onCantidad={props.onCantidad || function () {}}
                onQuitar={props.onQuitar || function () {}}
                onVaciar={props.onVaciar || function () {}}
            />
        </MemoryRouter>
    );
}

describe("Página Cart", function () {
    it("muestra el estado vacío cuando no hay productos", function () {
        renderizar();

        expect(screen.getByText(/Tu carrito est/)).toBeTruthy();
        expect(screen.getByRole("link", { name: "Ir al catálogo" })).toBeTruthy();
    });

    it("lista los productos y calcula el total", function () {
        renderizar({
            carrito: [{ productoId: 1, cantidad: 2, precioUnitario: 1000 }],
            productos: [producto]
        });

        expect(screen.getByText("Zapatilla Runner")).toBeTruthy();
        expect(screen.getAllByText("$2.000").length).toBeGreaterThan(0);
    });

    it("permite cambiar cantidad, quitar y vaciar el carrito", function () {
        const onCantidad = jasmine.createSpy("onCantidad");
        const onQuitar = jasmine.createSpy("onQuitar");
        const onVaciar = jasmine.createSpy("onVaciar");

        renderizar({
            carrito: [{ productoId: 1, cantidad: 2, precioUnitario: 1000 }],
            productos: [producto],
            onCantidad: onCantidad,
            onQuitar: onQuitar,
            onVaciar: onVaciar
        });

        fireEvent.click(screen.getByLabelText("Agregar uno"));
        expect(onCantidad).toHaveBeenCalledWith(0, 3);

        fireEvent.click(screen.getByTitle("Quitar este producto del carrito"));
        expect(onQuitar).toHaveBeenCalledWith(0);

        fireEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));
        expect(onVaciar).toHaveBeenCalled();
    });

    it("avisa cuando el producto ya no está disponible", function () {
        renderizar({
            carrito: [{ productoId: 99, cantidad: 1, precioUnitario: 1000 }],
            productos: [producto]
        });

        expect(screen.getByText("Producto no disponible.")).toBeTruthy();
    });
});
