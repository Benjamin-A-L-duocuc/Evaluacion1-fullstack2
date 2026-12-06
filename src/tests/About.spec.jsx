import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render, screen } from "@testing-library/react";
import About from "../pages/About";

describe("Página About", function () {
    it("presenta la empresa y el equipo", function () {
        render(
            <MemoryRouter>
                <About />
            </MemoryRouter>
        );

        expect(screen.getByText("Sobre Nosotros")).toBeTruthy();
        expect(screen.getByText("Benjamin Astudillo")).toBeTruthy();
        expect(screen.getByText("Williams Contreras")).toBeTruthy();
        expect(screen.getByText("Jonathan Garrido")).toBeTruthy();
        expect(screen.getByRole("link", { name: "Ir a la tienda" })).toBeTruthy();
    });
});
