import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import Layout from "../components/Layout";

describe("Layout", function () {
    it("renderiza la barra, el contenido hijo y el footer", function () {
        render(
            <MemoryRouter initialEntries={["/home"]}>
                <Layout sesion={null} onCerrarSesion={function () {}}>
                    <p>Contenido hijo</p>
                </Layout>
            </MemoryRouter>
        );

        expect(screen.getByText("Contenido hijo")).toBeTruthy();
        expect(screen.getByText(/2026 Athlex/)).toBeTruthy();
        expect(screen.getAllByRole("link").length).toBeGreaterThan(0);
    });
});
