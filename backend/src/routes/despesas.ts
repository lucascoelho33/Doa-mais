import type { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma.js";

interface CriarDespesaBody {
  descricao: string;
  valor: number;
  comprovante?: string;
  projetoId: number;
}

export async function despesasRoutes(app: FastifyInstance) {
  app.get("/despesas", async () => {
    return prisma.despesa.findMany({
      include: {
        projeto: true,
      },
      orderBy: { data: "desc" },
    });
  });

  app.post<{ Body: CriarDespesaBody }>("/despesas", async (request, reply) => {
    const { descricao, valor, comprovante, projetoId } = request.body;

    if (!descricao || typeof valor !== "number" || valor <= 0 || !projetoId) {
      return reply
        .status(400)
        .send({ error: "descricao, valor (> 0) e projetoId são obrigatórios" });
    }

    const despesa = await prisma.despesa.create({
      data: {
        descricao,
        valor,
        comprovante: comprovante ?? null,
        projetoId,
      },
    });

    await prisma.logAuditoria.create({
      data: {
        acao: "CREATE",
        entidade: "Despesa",
        detalhes: `Despesa #${despesa.id} (${despesa.descricao}) de R$ ${despesa.valor} no projeto #${projetoId}`,
        responsavel: "sistema",
      },
    });

    return reply.status(201).send(despesa);
  });
}
