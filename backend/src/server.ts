import Fastify from "fastify";
import cors from "@fastify/cors";
import { doadoresRoutes } from "./routes/doadores.js";
import { projetosRoutes } from "./routes/projetos.js";
import { doacoesRoutes } from "./routes/doacoes.js";
import { despesasRoutes } from "./routes/despesas.js";
import { auditoriaRoutes } from "./routes/auditoria.js";
import { dashboardRoutes } from "./routes/dashboard.js";

const app = Fastify({
    logger: true,
});

async function start() {
    try {
        await app.register(cors, {
            origin: true,
        });

        app.get("/health", async () => {
            return { status: "ok", projeto: "Doa+" };
        });

        await app.register(doadoresRoutes);
        await app.register(projetosRoutes);
        await app.register(doacoesRoutes);
        await app.register(despesasRoutes);
        await app.register(auditoriaRoutes);
        await app.register(dashboardRoutes);

        const port = Number(process.env.PORT) || 3333;
        await app.listen({ port, host: "0.0.0.0" });
        app.log.info(`Servidor Doa+ rodando na porta ${port}`);
    } catch (err) {
        app.log.error(err);
        process.exit(1);
    }
}

start();