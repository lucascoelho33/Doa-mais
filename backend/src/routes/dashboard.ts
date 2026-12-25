import type { FastifyInstance } from "fastify";
import { prisma } from "../lib/prisma.js";

export async function dashboardRoutes(app: FastifyInstance) {
  app.get("/dashboard", async () => {
    const [doacoesAgg, despesasAgg, projetos] = await Promise.all([
      prisma.doacao.aggregate({
        _sum: { valor: true },
        _count: { _all: true },
      }),
      prisma.despesa.aggregate({
        _sum: { valor: true },
        _count: { _all: true },
      }),
      prisma.projeto.findMany({
        include: {
          doacoes: { select: { valor: true } },
          despesas: { select: { valor: true } },
        },
        orderBy: { criadoEm: "desc" },
      }),
    ]);

    const totalArrecadado = doacoesAgg._sum.valor ?? 0;
    const totalDespesas = despesasAgg._sum.valor ?? 0;
    const saldo = totalArrecadado - totalDespesas;

    const projetosResumo = projetos.map((projeto) => {
      const arrecadadoProjeto = projeto.doacoes.reduce((acc, d) => acc + d.valor, 0);
      const despesasProjeto = projeto.despesas.reduce((acc, d) => acc + d.valor, 0);
      const percentualMeta =
        projeto.metaValor > 0
          ? Number(((arrecadadoProjeto / projeto.metaValor) * 100).toFixed(1))
          : 0;

      return {
        id: projeto.id,
        nome: projeto.nome,
        metaValor: projeto.metaValor,
        arrecadado: arrecadadoProjeto,
        despesas: despesasProjeto,
        saldo: arrecadadoProjeto - despesasProjeto,
        percentualMeta,
      };
    });

    return {
      resumo: {
        totalArrecadado,
        totalDespesas,
        saldo,
        quantidadeDoacoes: doacoesAgg._count._all,
        quantidadeDespesas: despesasAgg._count._all,
        quantidadeProjetos: projetos.length,
      },
      projetos: projetosResumo,
    };
  });
}
