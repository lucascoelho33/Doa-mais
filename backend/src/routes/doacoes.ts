import type { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma.js";

interface CriarDoacaoBody {
  valor: number;
  metodoPagamento?: string;
  recorrente?: boolean;
  doadorId: number;
  projetoId: number;
}

export async function doacoesRoutes(app: FastifyInstance) {
  app.get("/doacoes", async () => {
    return prisma.doacao.findMany({
      include: {
        doador: true,
        projeto: true,
      },
      orderBy: { id: "desc" },
    });
  });

  app.post<{ Body: CriarDoacaoBody }>("/doacoes", async (request, reply) => {
    const { valor, metodoPagamento, recorrente, doadorId, projetoId } = request.body;

    if (typeof valor !== "number" || valor <= 0 || !doadorId || !projetoId) {
      return reply
        .status(400)
        .send({ error: "valor (> 0), doadorId e projetoId são obrigatórios" });
    }

    const doacao = await prisma.doacao.create({
      data: {
        valor,
        formaPagamento: metodoPagamento ?? "PIX",
        recorrente: recorrente ?? false,
        doadorId,
        projetoId,
      },
    });

    await prisma.logAuditoria.create({
      data: {
        acao: "CREATE",
        entidade: "Doacao",
        detalhes: `Doacao #${doacao.id} de R$ ${doacao.valor} (doador #${doadorId}, projeto #${projetoId})`,
        responsavel: "sistema",
      },
    });

    return reply.status(201).send(doacao);
  });
}
