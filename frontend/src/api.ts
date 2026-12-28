export const API_URL = 'http://localhost:3333'

export interface Doador {
    id: number
    nome: string
    email?: string | null
    telefone?: string | null
}

export interface Projeto {
    id: number
    nome: string
    descricao?: string | null
    metaValor: number
    arrecadado?: number
    despesas?: number
    saldo?: number
    percentualMeta?: number
}

export interface Doacao {
    id: number
    valor: number
    doadorId: number
    projetoId: number
    criadoEm?: string
    doador?: { nome: string }
    projeto?: { nome: string }
}

export interface Despesa {
    id: number
    descricao: string
    valor: number
    comprovante?: string | null
    projetoId: number
    criadoEm?: string
    projeto?: { nome: string }
}

export interface DashboardData {
    resumo: {
        totalArrecadado: number
        totalDespesas: number
        saldo: number
        quantidadeDoacoes: number
        quantidadeDespesas: number
        quantidadeProjetos: number
    }
    projetos: Projeto[]
}

export interface AuditoriaItem {
    id: number
    acao: string
    entidade: string
    detalhes: string
    responsavel: string
    criadoEm: string
}

export function formatarMoeda(valor: number) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
    }).format(valor)
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, {
        headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
        ...init,
    })

    if (!response.ok) {
        const texto = await response.text()
        throw new Error(texto || `Erro HTTP ${response.status}`)
    }

    return response.json() as Promise<T>
}

export const api = {
    getDashboard: () => request<DashboardData>('/dashboard'),
    getDoadores: () => request<Doador[]>('/doadores'),
    createDoador: (payload: { nome: string; email?: string; telefone?: string }) =>
        request<Doador>('/doadores', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    getProjetos: () => request<Projeto[]>('/projetos'),
    createProjeto: (payload: {
        nome: string
        descricao?: string
        metaValor: number
    }) =>
        request<Projeto>('/projetos', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    getDoacoes: () => request<Doacao[]>('/doacoes'),
    createDoacao: (payload: {
        valor: number
        doadorId: number
        projetoId: number
    }) =>
        request<Doacao>('/doacoes', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    getDespesas: () => request<Despesa[]>('/despesas'),
    createDespesa: (payload: {
        descricao: string
        valor: number
        comprovante?: string
        projetoId: number
    }) =>
        request<Despesa>('/despesas', {
            method: 'POST',
            body: JSON.stringify(payload),
        }),
    getAuditoria: () => request<AuditoriaItem[]>('/auditoria')
}
