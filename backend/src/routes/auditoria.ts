import type { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma.js";

export async function auditoriaRoutes(app: FastifyInstance) {
    app.get("/auditoria", async () => {
        return prisma.logAuditoria.findMany({
            orderBy: { criadoEm: "desc" },
        })
    })
}