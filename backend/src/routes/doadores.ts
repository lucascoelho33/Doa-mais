import type { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma.js";

interface CriarDoadorBody {
  nome: string;
  email: string;
  telefone?: string;
  documento?: string;
  segmento?: string;
}

export async function doadoresRoutes(app: FastifyInstance) {
  app.get("/doadores", async () => {
    return prisma.doador.findMany({
      orderBy: { criadoEm: "desc" },
    });
  });

  app.post<{ Body: CriarDoadorBody }>("/doadores", async (request, reply) => {
    const { nome, email, telefone, documento, segmento } = request.body;

    if (!nome || !email) {
      return reply.status(400).send({ error: "nome e email são obrigatórios" });
    }

    const doador = await prisma.doador.create({
      data: {
        nome,
        email,
        telefone: telefone ?? null,
        documento: documento ?? null,
        segmento: segmento ?? "PESSOA_FISICA",
      },
    });

    await prisma.logAuditoria.create({
      data: {
        acao: "CREATE",
        entidade: "Doador",
        detalhes: `Doador #${doador.id} (${doador.email})`,
        responsavel: "sistema",
      },
    });

    return reply.status(201).send(doador);
  });
}
