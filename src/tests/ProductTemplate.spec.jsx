import React from "react";
import { MemoryRouter } from "react-router-dom";
import { render } from "@testing-library/react";
import ProductTemplate from "../pages/ProductTemplate";

describe("Página ProductTemplate", function () {
    it("renderiza la plantilla base", function () {
        render(
            <MemoryRouter>
                <ProductTemplate />
            </MemoryRouter>
        );

        expect(document.querySelector("main")).toBeTruthy();
    });
});
