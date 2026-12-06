import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import AdminProducts from "../pages/admin/AdminProducts";

const productos = [
    {
        id: 1,
        codigo: "ZAP-1",
        nombre: "Zapatilla",
        categoria: "Calzado",
        descripcion: "Descripción",
        precio: 1000,
        stock: 2,
        stockCritico: 5,
        tallas: []
    }
];

const categorias = [{ id: 1, nombre: "Calzado" }];

function renderizar(overrides) {
    const props = Object.assign(
        {
            productos: productos,
            categorias: categorias,
            onCrear: jasmine.createSpy("onCrear").and.returnValue(Promise.resolve()),
            onActualizar: jasmine
                .createSpy("onActualizar")
                .and.returnValue(Promise.resolve()),
            onEliminar: jasmine
                .createSpy("onEliminar")
                .and.returnValue(Promise.resolve()),
            recargarProductos: jasmine
                .createSpy("recargarProductos")
                .and.returnValue(Promise.resolve())
        },
        overrides || {}
    );

    render(
        <MemoryRouter>
            <AdminProducts {...props} />
        </MemoryRouter>
    );

    return props;
}

describe("Página AdminProducts", function () {
    it("lista los productos del catálogo", function () {
        renderizar();

        expect(screen.getByText("Gestión de productos")).toBeTruthy();
        expect(screen.getByText("ZAP-1")).toBeTruthy();
        expect(screen.getByText("Zapatilla")).toBeTruthy();
        expect(screen.getByText("1 productos")).toBeTruthy();
    });

    it("valida el formulario de creación", function () {
        renderizar();

        fireEvent.click(screen.getByRole("button", { name: "Agregar producto" }));

        expect(screen.getByText("El código es requerido.")).toBeTruthy();
        expect(screen.getByText("El nombre es requerido.")).toBeTruthy();
        expect(screen.getByText("Selecciona una categoría.")).toBeTruthy();
        expect(screen.getByText("El precio es requerido.")).toBeTruthy();
        expect(screen.getByText("El stock es requerido.")).toBeTruthy();
    });

    it("crea un producto con datos válidos", async function () {
        const props = renderizar();

        fireEvent.change(screen.getByLabelText("Código del producto"), {
            target: { value: "ZAP-9" }
        });
        fireEvent.change(screen.getByLabelText("Nombre"), {
            target: { value: "Zapatilla Nueva" }
        });
        fireEvent.change(screen.getByLabelText("Categoría"), {
            target: { value: "Calzado" }
        });
        fireEvent.change(screen.getByLabelText("Precio"), {
            target: { value: "1500" }
        });
        fireEvent.change(screen.getByLabelText("Stock"), {
            target: { value: "4" }
        });
        fireEvent.click(screen.getByRole("button", { name: "Agregar producto" }));

        await waitFor(function () {
            expect(props.onCrear).toHaveBeenCalled();
        });
        const payload = props.onCrear.calls.mostRecent().args[0];
        expect(payload.codigo).toBe("ZAP-9");
        expect(payload.nombre).toBe("Zapatilla Nueva");
        expect(payload.categoriaId).toBe(1);
        expect(payload.precio).toBe(1500);
        expect(payload.stock).toBe(4);
    });

    it("actualiza el catálogo desde el servidor", async function () {
        const props = renderizar();

        fireEvent.click(screen.getByRole("button", { name: "Actualizar catálogo" }));

        await waitFor(function () {
            expect(props.recargarProductos).toHaveBeenCalled();
        });
    });

    it("desactiva un producto cuando se confirma", async function () {
        const props = renderizar();
        spyOn(window, "confirm").and.returnValue(true);

        fireEvent.click(screen.getByTitle("Desactivar"));

        await waitFor(function () {
            expect(props.onEliminar).toHaveBeenCalledWith(1);
        });
    });

    it("abre y cierra el modal de edición", async function () {
        renderizar();

        fireEvent.click(screen.getByTitle("Editar"));
        expect(screen.getByText("Editar producto")).toBeTruthy();
        expect(document.querySelector(".modal.show")).not.toBeNull();

        fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));

        await waitFor(function () {
            expect(document.querySelector(".modal.show")).toBeNull();
        });
    });
});
