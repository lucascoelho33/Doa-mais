import type { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma.js";

interface CriarProjetoBody {
  nome: string;
  descricao: string;
  metaValor: number;
}

export async function projetosRoutes(app: FastifyInstance) {
  app.get("/projetos", async () => {
    return prisma.projeto.findMany({
      orderBy: { criadoEm: "desc" },
    });
  });

  app.post<{ Body: CriarProjetoBody }>("/projetos", async (request, reply) => {
    const { nome, descricao, metaValor } = request.body;

    if (!nome || !descricao || typeof metaValor !== "number" || metaValor <= 0) {
      return reply
        .status(400)
        .send({ error: "nome, descricao e metaValor (> 0) são obrigatórios" });
    }

    const projeto = await prisma.projeto.create({
      data: {
        nome,
        descricao,
        metaValor,
      },
    });

    await prisma.logAuditoria.create({
      data: {
        acao: "CREATE",
        entidade: "Projeto",
        detalhes: `Projeto #${projeto.id} (${projeto.nome})`,
        responsavel: "sistema",
      },
    });

    return reply.status(201).send(projeto);
  });
}
