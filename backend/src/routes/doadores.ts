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

    const emailNormalizado = email.trim().toLowerCase();

    let doador;
    try {
      doador = await prisma.doador.create({
        data: {
          nome: nome.trim(),
          email: emailNormalizado,
          telefone,
          documento,
          segmento,
        },
      });
    } catch (error: unknown) {
      const prismaError = error as { code?: string };
      if (prismaError?.code === "P2002") {
        return reply
          .status(409)
          .send({ error: "Já existe um doador cadastrado com este e-mail." });
      }
      throw error;
    }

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
