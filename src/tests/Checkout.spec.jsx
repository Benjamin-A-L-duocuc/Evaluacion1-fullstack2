import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Checkout from "../pages/Checkout";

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

const sesion = {
    nombre: "Ana Pérez",
    correo: "ana@duoc.cl",
    direccion: "Calle 1"
};

function renderizar(props = {}) {
    return render(
        <MemoryRouter>
            <Checkout
                sesion={props.sesion === undefined ? sesion : props.sesion}
                carrito={props.carrito || [{ productoId: 1, cantidad: 1, precioUnitario: 1000 }]}
                productos={props.productos || [producto]}
                registrarCompra={props.registrarCompra || function () {}}
                vaciarCarrito={props.vaciarCarrito || function () {}}
            />
        </MemoryRouter>
    );
}

describe("Página Checkout", function () {
    it("exige iniciar sesión", function () {
        renderizar({ sesion: null });

        expect(screen.getByText(/Inicia sesi/)).toBeTruthy();
    });

    it("avisa cuando el carrito está vacío", function () {
        renderizar({ carrito: [] });

        expect(screen.getByText("No hay productos para pagar")).toBeTruthy();
    });

    it("muestra el formulario y el resumen del pedido", function () {
        renderizar();

        expect(screen.getByText("Finalizar compra")).toBeTruthy();
        expect(screen.getByText("Resumen del pedido")).toBeTruthy();
        expect(screen.getAllByText("Zapatilla Runner").length).toBeGreaterThan(0);
        expect(screen.getByRole("button", { name: "Confirmar y pagar" })).toBeTruthy();
    });

    it("valida los datos obligatorios antes de enviar", function () {
        renderizar({ sesion: { nombre: "Ana", correo: "ana@duoc.cl", direccion: "" } });

        fireEvent.click(screen.getByRole("button", { name: "Confirmar y pagar" }));

        expect(screen.getByText("La dirección de envío es requerida.")).toBeTruthy();
        expect(screen.getByText("La comuna es requerida.")).toBeTruthy();
        expect(screen.getByText("El número de tarjeta es requerido.")).toBeTruthy();
    });

    it("registra la compra con datos válidos", async function () {
        const registrar = jasmine
            .createSpy("registrarCompra")
            .and.returnValue(Promise.resolve({ id: 7, fecha: "01/01/2026", total: 1000 }));
        const vaciar = jasmine.createSpy("vaciarCarrito");

        renderizar({ registrarCompra: registrar, vaciarCarrito: vaciar });

        fireEvent.change(screen.getByLabelText("Comuna"), {
            target: { value: "Santiago" }
        });
        fireEvent.change(screen.getByLabelText("Número de tarjeta"), {
            target: { value: "4111111111111111" }
        });
        fireEvent.change(screen.getByLabelText("Vencimiento"), {
            target: { value: "12/30" }
        });
        fireEvent.change(screen.getByLabelText("CVV"), {
            target: { value: "123" }
        });
        fireEvent.click(screen.getByRole("button", { name: "Confirmar y pagar" }));

        await waitFor(function () {
            expect(registrar).toHaveBeenCalled();
        });
        expect(registrar.calls.mostRecent().args[0].length).toBe(1);
        expect(registrar.calls.mostRecent().args[0][0].productoId).toBe(1);
        expect(registrar.calls.mostRecent().args[0][0].cantidad).toBe(1);
        expect(vaciar).toHaveBeenCalled();
    });

    it("oculta los datos de tarjeta al elegir transferencia", function () {
        renderizar();

        fireEvent.click(screen.getByLabelText("Transferencia bancaria"));

        expect(screen.queryByLabelText("Número de tarjeta")).toBeNull();
        expect(screen.getByText(/datos bancarios/)).toBeTruthy();
    });
});
