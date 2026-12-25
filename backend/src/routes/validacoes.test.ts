import { describe, expect, it } from "@jest/globals";
import Fastify from "fastify";
import { despesasRoutes } from "./despesas.js";
import { doacoesRoutes } from "./doacoes.js";
import { projetosRoutes } from "./projetos.js";

describe("Validações das rotas do Doa+", () => {
    it("POST /projetos deve retornar 400 se faltar nome", async () => {
        const app = Fastify();
        await app.register(projetosRoutes);

        const response = await app.inject({
            method: "POST",
            url: "/projetos",
            payload: {
                descricao: "Projeto sem nome",
                metaValor: 1000,
            },
        });

        expect(response.statusCode).toBe(400);
        await app.close();
    });

    it("POST /doacoes deve retornar 400 se valor for <= 0", async () => {
        const app = Fastify();
        await app.register(doacoesRoutes);

        const response = await app.inject({
            method: "POST",
            url: "/doacoes",
            payload: {
                valor: 0,
                doadorId: 1,
                projetoId: 1,
            },
        });

        expect(response.statusCode).toBe(400);
        await app.close();
    });

    it("POST /doacoes deve retornar 400 se faltar doadorId ou projetoId", async () => {
        const app = Fastify();
        await app.register(doacoesRoutes);

        const response = await app.inject({
            method: "POST",
            url: "/doacoes",
            payload: {
                valor: 100,
                doadorId: 1,
            },
        });

        expect(response.statusCode).toBe(400);
        await app.close();
    });

    it("POST /despesas deve retornar 400 se valor for <= 0", async () => {
        const app = Fastify();
        await app.register(despesasRoutes);

        const response = await app.inject({
            method: "POST",
            url: "/despesas",
            payload: {
                descricao: "Compra teste",
                valor: -50,
                projetoId: 1,
            },
        });

        expect(response.statusCode).toBe(400);
        await app.close();
    });

    it("POST /despesas deve retornar 400 se faltar descricao ou projetoId", async () => {
        const app = Fastify();
        await app.register(despesasRoutes);

        const response = await app.inject({
            method: "POST",
            url: "/despesas",
            payload: {
                valor: 200,
                projetoId: 1,
            },
        });

        expect(response.statusCode).toBe(400);
        await app.close();
    });
});
