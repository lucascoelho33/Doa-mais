import { describe, expect, it } from "@jest/globals";
import Fastify from "fastify";
import { doadoresRoutes } from "./doadores.js";

describe("Rotas do Doa+", () => {
    it("GET /health deve retornar status ok", async () => {
        const app = Fastify();
        app.get("/health", async () => ({ status: "ok", projeto: "Doa+" }));

        const response = await app.inject({
            method: "GET",
            url: "/health",
        });

        expect(response.statusCode).toBe(200);
        expect(response.json()).toEqual({ status: "ok", projeto: "Doa+" });

        await app.close();
    });

    it("POST /doadores deve retornar 400 se faltar nome ou email", async () => {
        const app = Fastify();
        await app.register(doadoresRoutes);

        const response = await app.inject({
            method: "POST",
            url: "/doadores",
            payload: { nome: "Lucas" },
        });

        expect(response.statusCode).toBe(400);

        await app.close();
    });
});
