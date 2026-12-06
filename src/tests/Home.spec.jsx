import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import Home from "../pages/Home";

function producto(extra) {
    return Object.assign(
        {
            id: 1,
            codigo: "ZAP-1",
            nombre: "Zapatilla Runner",
            categoria: "Calzado",
            precio: 1000,
            precioOferta: null,
            stock: 5,
            descripcionCorta: "Zapatilla ligera",
            descripcionDestacada: "Zapatilla destacada",
            imagenes: [{ src: "https://img.test/zap.jpg", alt: "Zapatilla" }],
            tallas: []
        },
        extra
    );
}

function renderizar(componente) {
    return render(<MemoryRouter>{componente}</MemoryRouter>);
}

describe("Página Home", function () {
    it("muestra el hero y la propuesta de valor", function () {
        renderizar(<Home productos={[producto()]} onAgregar={function () {}} />);

        expect(screen.getByText(/Viste tu mejor/)).toBeTruthy();
        expect(screen.getByText("Envío a todo Chile")).toBeTruthy();
        expect(screen.getByText("Pago seguro")).toBeTruthy();
    });

    it("destaca ofertas y permite agregarlas al carrito", function () {
        const agregar = jasmine.createSpy("onAgregar");
        renderizar(
            <Home
                productos={[producto({ id: 1, precioOferta: 800 })]}
                onAgregar={agregar}
            />
        );

        expect(screen.getByText("Ofertas destacadas")).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "Añadir" }));

        expect(agregar).toHaveBeenCalledWith(1, 1, 800);
    });

    it("muestra precios destacados cuando no hay ofertas", function () {
        renderizar(<Home productos={[producto()]} onAgregar={function () {}} />);

        expect(screen.getByText("Precios destacados")).toBeTruthy();
    });

    it("registra la suscripción al newsletter", function () {
        renderizar(<Home productos={[]} onAgregar={function () {}} />);

        const input = screen.getByPlaceholderText("tucorreo@duoc.cl");
        fireEvent.change(input, { target: { value: "ana@duoc.cl" } });
        fireEvent.click(screen.getByRole("button", { name: "Suscribirme" }));

        expect(screen.getByText(/Suscripci/)).toBeTruthy();
    });
});
