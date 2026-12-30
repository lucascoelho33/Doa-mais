import { type FormEvent, useEffect, useState } from 'react'
import {
  api,
  type AuditoriaItem,
  type DashboardData,
  type Despesa,
  type Doacao,
  type Doador,
  formatarMoeda,
  type Projeto,
} from './api'

type Aba =
  | 'dashboard'
  | 'doadores'
  | 'projetos'
  | 'doacoes'
  | 'despesas'
  | 'auditoria'

function formatarData(iso: string) {
  const data = new Date(iso)
  if (Number.isNaN(data.getTime())) return iso
  return data.toLocaleString('pt-BR')
}

function App() {
  const [aba, setAba] = useState<Aba>('dashboard')

  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [doadores, setDoadores] = useState<Doador[]>([])
  const [projetos, setProjetos] = useState<Projeto[]>([])
  const [doacoes, setDoacoes] = useState<Doacao[]>([])
  const [despesas, setDespesas] = useState<Despesa[]>([])
  const [auditoria, setAuditoria] = useState<AuditoriaItem[]>([])

  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  // Formulário de Doador
  const [nomeDoador, setNomeDoador] = useState('')
  const [emailDoador, setEmailDoador] = useState('')
  const [telefoneDoador, setTelefoneDoador] = useState('')

  // Formulário de Projeto
  const [nomeProjeto, setNomeProjeto] = useState('')
  const [descricaoProjeto, setDescricaoProjeto] = useState('')
  const [metaProjeto, setMetaProjeto] = useState('')

  // Formulário de Doação
  const [valorDoacao, setValorDoacao] = useState('')
  const [doadorIdDoacao, setDoadorIdDoacao] = useState('')
  const [projetoIdDoacao, setProjetoIdDoacao] = useState('')

  // Formulário de Despesa
  const [descricaoDespesa, setDescricaoDespesa] = useState('')
  const [valorDespesa, setValorDespesa] = useState('')
  const [comprovanteDespesa, setComprovanteDespesa] = useState('')
  const [projetoIdDespesa, setProjetoIdDespesa] = useState('')
  const [filtroEntidade, setFiltroEntidade] = useState('')
  const [filtroAcao, setFiltroAcao] = useState('')
  const [buscaAuditoria, setBuscaAuditoria] = useState('')

  async function carregarTudo() {
    setCarregando(true)
    setErro(null)
    try {
      const [
        dash,
        listaDoadores,
        listaProjetos,
        listaDoacoes,
        listaDespesas,
        listaAuditoria,
      ] = await Promise.all([
        api.getDashboard(),
        api.getDoadores(),
        api.getProjetos(),
        api.getDoacoes(),
        api.getDespesas(),
        api.getAuditoria(),
      ])
      setDashboard(dash)
      setDoadores(listaDoadores)
      setProjetos(listaProjetos)
      setDoacoes(listaDoacoes)
      setDespesas(listaDespesas)
      setAuditoria(listaAuditoria)
    } catch (err) {
      setErro(
        err instanceof Error ? err.message : 'Falha ao carregar dados da API.'
      )
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => {
    carregarTudo()
  }, [])

  async function handleCriarDoador(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setFeedback(null)

    if (!nomeDoador.trim()) {
      setErro('Informe o nome do doador.')
      return
    }

    try {
      await api.createDoador({
        nome: nomeDoador.trim(),
        email: emailDoador.trim() || undefined,
        telefone: telefoneDoador.trim() || undefined,
      })
      setNomeDoador('')
      setEmailDoador('')
      setTelefoneDoador('')
      setFeedback('Doador cadastrado com sucesso.')
      const [atualizados, listaAuditoria] = await Promise.all([
        api.getDoadores(),
        api.getAuditoria(),
      ])
      setDoadores(atualizados)
      setAuditoria(listaAuditoria)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao cadastrar doador.')
    }
  }

  async function handleCriarProjeto(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setFeedback(null)

    const metaNumero = Number(metaProjeto)
    if (!nomeProjeto.trim() || Number.isNaN(metaNumero) || metaNumero <= 0) {
      setErro('Informe o nome do projeto e uma meta válida maior que zero.')
      return
    }

    try {
      await api.createProjeto({
        nome: nomeProjeto.trim(),
        descricao: descricaoProjeto.trim() || undefined,
        metaValor: metaNumero,
      })
      setNomeProjeto('')
      setDescricaoProjeto('')
      setMetaProjeto('')
      setFeedback('Projeto cadastrado com sucesso.')
      const [atualizados, dashAtualizado, listaAuditoria] = await Promise.all([
        api.getProjetos(),
        api.getDashboard(),
        api.getAuditoria(),
      ])
      setProjetos(atualizados)
      setDashboard(dashAtualizado)
      setAuditoria(listaAuditoria)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao cadastrar projeto.')
    }
  }

  async function handleCriarDoacao(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setFeedback(null)

    const valorNumero = Number(valorDoacao)
    const doadorId = Number(doadorIdDoacao)
    const projetoId = Number(projetoIdDoacao)

    if (
      Number.isNaN(valorNumero) ||
      valorNumero <= 0 ||
      !doadorId ||
      !projetoId
    ) {
      setErro('Selecione um doador, um projeto e informe um valor válido.')
      return
    }

    try {
      await api.createDoacao({
        valor: valorNumero,
        doadorId,
        projetoId,
      })
      setValorDoacao('')
      setFeedback('Doação registrada com sucesso.')
      const [listaDoacoes, dashAtualizado, listaAuditoria] = await Promise.all([
        api.getDoacoes(),
        api.getDashboard(),
        api.getAuditoria(),
      ])
      setDoacoes(listaDoacoes)
      setDashboard(dashAtualizado)
      setAuditoria(listaAuditoria)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao registrar doação.')
    }
  }

  async function handleCriarDespesa(e: FormEvent) {
    e.preventDefault()
    setErro(null)
    setFeedback(null)

    const valorNumero = Number(valorDespesa)
    const projetoId = Number(projetoIdDespesa)

    if (
      !descricaoDespesa.trim() ||
      Number.isNaN(valorNumero) ||
      valorNumero <= 0 ||
      !projetoId
    ) {
      setErro('Selecione um projeto, informe a descrição e um valor válido.')
      return
    }

    try {
      await api.createDespesa({
        descricao: descricaoDespesa.trim(),
        valor: valorNumero,
        comprovante: comprovanteDespesa.trim() || undefined,
        projetoId,
      })
      setDescricaoDespesa('')
      setValorDespesa('')
      setComprovanteDespesa('')
      setFeedback('Despesa registrada com sucesso.')
      const [listaDespesas, dashAtualizado, listaAuditoria] = await Promise.all([
        api.getDespesas(),
        api.getDashboard(),
        api.getAuditoria(),
      ])
      setDespesas(listaDespesas)
      setDashboard(dashAtualizado)
      setAuditoria(listaAuditoria)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao registrar despesa.')
    }
  }

  function trocarAba(novaAba: Aba) {
    setErro(null)
    setFeedback(null)
    setAba(novaAba)
  }

  const auditoriaFiltrada = auditoria.filter((item) => {
    if (filtroEntidade && item.entidade !== filtroEntidade) return false
    if (filtroAcao && item.acao !== filtroAcao) return false
    if (buscaAuditoria.trim()) {
      const termo = buscaAuditoria.trim().toLowerCase()
      const match =
        item.detalhes.toLocaleLowerCase().includes(termo) ||
        item.responsavel.toLocaleLowerCase().includes(termo) ||
        String(item.id).includes(termo)
      if (!match) return false
    }
    return true
  })

  function escaparCsv(valor: string | number) {
    const texto = String(valor).replace(/"/g, '""')
    return `"${texto}"`
  }

  function exportarAuditoriaCsv() {
    const cabecalho = [
      'id',
      'acao',
      'entidade',
      'detalhes',
      'responsavel',
      'criadoEm',
    ]
    const linhas = auditoriaFiltrada.map((item) =>
      [
        escaparCsv(item.id),
        escaparCsv(item.acao),
        escaparCsv(item.entidade),
        escaparCsv(item.detalhes),
        escaparCsv(item.responsavel),
        escaparCsv(item.criadoEm),
      ].join(';')
    )

    const csvComBom = '\uFEFF' + [cabecalho.join(';'), ...linhas].join('\r\n')
    const blob = new Blob([csvComBom], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.download = `auditoria-doa-mais-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()

    URL.revokeObjectURL(url)
  }

  const inputStyle = {
    padding: '0.6rem',
    borderRadius: '6px',
    border: '1px solid #d1d5db',
  }

  return (
    <main
      style={{
        fontFamily: 'system-ui, -apple-system, sans-serif',
        maxWidth: '960px',
        margin: '0 auto',
        padding: '2rem 1rem',
        color: '#1f2937',
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '1.5rem',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.8rem' }}>Doa+</h1>
          <p style={{ margin: '0.25rem 0 0', color: '#6b7280' }}>
            Gestão de doadores, projetos sociais e transparência financeira
          </p>
        </div>

        <button
          onClick={carregarTudo}
          style={{
            padding: '0.6rem 1rem',
            borderRadius: '8px',
            border: '1px solid #d1d5db',
            backgroundColor: '#111827',
            color: '#fff',
            cursor: 'pointer',
            fontWeight: 500,
          }}
        >
          Atualizar dados
        </button>
      </header>

      <nav
        style={{
          display: 'flex',
          gap: '0.5rem',
          marginBottom: '1.5rem',
          flexWrap: 'wrap',
        }}
      >
        {(
          [
            ['dashboard', 'Dashboard'],
            ['doadores', `Doadores (${doadores.length})`],
            ['projetos', `Projetos (${projetos.length})`],
            ['doacoes', `Doações (${doacoes.length})`],
            ['despesas', `Despesas (${despesas.length})`],
            ['auditoria', `Auditoria (${auditoria.length})`],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => trocarAba(key)}
            style={{
              padding: '0.55rem 1rem',
              borderRadius: '8px',
              border: '1px solid #d1d5db',
              backgroundColor: aba === key ? '#111827' : '#ffffff',
              color: aba === key ? '#ffffff' : '#111827',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            {label}
          </button>
        ))}
      </nav>

      {carregando && <p>Carregando...</p>}

      {erro && (
        <div
          style={{
            padding: '0.9rem 1rem',
            borderRadius: '8px',
            backgroundColor: '#fee2e2',
            color: '#991b1b',
            marginBottom: '1rem',
          }}
        >
          {erro}
        </div>
      )}

      {feedback && (
        <div
          style={{
            padding: '0.9rem 1rem',
            borderRadius: '8px',
            backgroundColor: '#dcfce7',
            color: '#166534',
            marginBottom: '1rem',
          }}
        >
          {feedback}
        </div>
      )}

      {aba === 'dashboard' && dashboard && (
        <>
          <section
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '1rem',
              marginBottom: '2rem',
            }}
          >
            <div
              style={{
                padding: '1.25rem',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                backgroundColor: '#f0fdf4',
              }}
            >
              <span style={{ color: '#166534', fontSize: '0.9rem' }}>
                Total Arrecadado ({dashboard.resumo.quantidadeDoacoes})
              </span>
              <h2 style={{ margin: '0.5rem 0 0', color: '#14532d' }}>
                {formatarMoeda(dashboard.resumo.totalArrecadado)}
              </h2>
            </div>

            <div
              style={{
                padding: '1.25rem',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                backgroundColor: '#fef2f2',
              }}
            >
              <span style={{ color: '#991b1b', fontSize: '0.9rem' }}>
                Total de Despesas ({dashboard.resumo.quantidadeDespesas})
              </span>
              <h2 style={{ margin: '0.5rem 0 0', color: '#7f1d1d' }}>
                {formatarMoeda(dashboard.resumo.totalDespesas)}
              </h2>
            </div>

            <div
              style={{
                padding: '1.25rem',
                borderRadius: '12px',
                border: '1px solid #e5e7eb',
                backgroundColor:
                  dashboard.resumo.saldo >= 0 ? '#eff6ff' : '#fff7ed',
              }}
            >
              <span
                style={{
                  color: dashboard.resumo.saldo >= 0 ? '#1e40af' : '#9a3412',
                  fontSize: '0.9rem',
                }}
              >
                Saldo Disponível
              </span>
              <h2
                style={{
                  margin: '0.5rem 0 0',
                  color: dashboard.resumo.saldo >= 0 ? '#1e3a8a' : '#7c2d12',
                }}
              >
                {formatarMoeda(dashboard.resumo.saldo)}
              </h2>
            </div>
          </section>

          <section style={{ display: 'grid', gap: '1rem' }}>
            {dashboard.projetos.map((projeto) => {
              const percentual = Math.min(100, projeto.percentualMeta ?? 0)
              return (
                <article
                  key={projeto.id}
                  style={{
                    padding: '1.25rem',
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb',
                    backgroundColor: '#ffffff',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '0.5rem',
                    }}
                  >
                    <strong>{projeto.nome}</strong>
                    <span>{projeto.percentualMeta ?? 0}% da meta</span>
                  </div>
                  <div
                    style={{
                      height: '10px',
                      backgroundColor: '#e5e7eb',
                      borderRadius: '999px',
                      overflow: 'hidden',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <div
                      style={{
                        width: `${percentual}%`,
                        height: '100%',
                        backgroundColor: '#16a34a',
                      }}
                    />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      gap: '1.5rem',
                      flexWrap: 'wrap',
                      fontSize: '0.9rem',
                      color: '#4b5563',
                    }}
                  >
                    <span>
                      Arrecadado: {formatarMoeda(projeto.arrecadado ?? 0)}
                    </span>
                    <span>Despesas: {formatarMoeda(projeto.despesas ?? 0)}</span>
                    <span>Saldo: {formatarMoeda(projeto.saldo ?? 0)}</span>
                    <span>Meta: {formatarMoeda(projeto.metaValor)}</span>
                  </div>
                </article>
              )
            })}
          </section>
        </>
      )}

      {aba === 'doadores' && (
        <section style={{ display: 'grid', gap: '1.5rem' }}>
          <form
            onSubmit={handleCriarDoador}
            style={{
              display: 'grid',
              gap: '0.75rem',
              padding: '1.25rem',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
            }}
          >
            <h2 style={{ margin: 0 }}>Novo Doador</h2>
            <input
              placeholder="Nome completo *"
              value={nomeDoador}
              onChange={(e) => setNomeDoador(e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="E-mail *"
              value={emailDoador}
              onChange={(e) => setEmailDoador(e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="Telefone (opcional)"
              value={telefoneDoador}
              onChange={(e) => setTelefoneDoador(e.target.value)}
              style={inputStyle}
            />
            <button
              type="submit"
              style={{
                padding: '0.65rem 1rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#16a34a',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
                width: 'fit-content',
              }}
            >
              Cadastrar Doador
            </button>
          </form>

          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {doadores.map((d) => (
              <div
                key={d.id}
                style={{
                  padding: '1rem',
                  borderRadius: '10px',
                  border: '1px solid #e5e7eb',
                }}
              >
                <strong>{d.nome}</strong>
                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                  {[d.email, d.telefone].filter(Boolean).join(' · ') ||
                    'Sem contato'}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {aba === 'projetos' && (
        <section style={{ display: 'grid', gap: '1.5rem' }}>
          <form
            onSubmit={handleCriarProjeto}
            style={{
              display: 'grid',
              gap: '0.75rem',
              padding: '1.25rem',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
            }}
          >
            <h2 style={{ margin: 0 }}>Novo Projeto</h2>
            <input
              placeholder="Nome do projeto *"
              value={nomeProjeto}
              onChange={(e) => setNomeProjeto(e.target.value)}
              style={inputStyle}
            />
            <input
              placeholder="Descrição (opcional)"
              value={descricaoProjeto}
              onChange={(e) => setDescricaoProjeto(e.target.value)}
              style={inputStyle}
            />
            <input
              type="number"
              step="0.01"
              placeholder="Meta em R$ (ex.: 5000) *"
              value={metaProjeto}
              onChange={(e) => setMetaProjeto(e.target.value)}
              style={inputStyle}
            />
            <button
              type="submit"
              style={{
                padding: '0.65rem 1rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#16a34a',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
                width: 'fit-content',
              }}
            >
              Cadastrar Projeto
            </button>
          </form>

          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {projetos.map((p) => (
              <div
                key={p.id}
                style={{
                  padding: '1rem',
                  borderRadius: '10px',
                  border: '1px solid #e5e7eb',
                }}
              >
                <strong>{p.nome}</strong>
                <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                  Meta: {formatarMoeda(p.metaValor)}
                  {p.descricao ? ` · ${p.descricao}` : ''}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {aba === 'doacoes' && (
        <section style={{ display: 'grid', gap: '1.5rem' }}>
          <form
            onSubmit={handleCriarDoacao}
            style={{
              display: 'grid',
              gap: '0.75rem',
              padding: '1.25rem',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
            }}
          >
            <h2 style={{ margin: 0 }}>Nova Doação</h2>
            <select
              value={doadorIdDoacao}
              onChange={(e) => setDoadorIdDoacao(e.target.value)}
              style={inputStyle}
            >
              <option value="">Selecione o doador *</option>
              {doadores.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nome}
                </option>
              ))}
            </select>
            <select
              value={projetoIdDoacao}
              onChange={(e) => setProjetoIdDoacao(e.target.value)}
              style={inputStyle}
            >
              <option value="">Selecione o projeto *</option>
              {projetos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome}
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.01"
              placeholder="Valor da doação em R$ *"
              value={valorDoacao}
              onChange={(e) => setValorDoacao(e.target.value)}
              style={inputStyle}
            />
            <button
              type="submit"
              style={{
                padding: '0.65rem 1rem',
                borderRadius: '8px',
                border: 'none',
                backgroundColor: '#16a34a',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
                width: 'fit-content',
              }}
            >
              Registrar Doação
            </button>
          </form>

          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {doacoes.map((d) => (
              <div
                key={d.id}
                style={{
                  padding: '1rem',
                  borderRadius: '10px',
                  border: '1px solid #e5e7eb',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                }}
              >
                <div>
                  <strong>{d.doador?.nome ?? `Doador #${d.doadorId}`}</strong>
                  <div style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                    Projeto: {d.projeto?.nome ?? `#${d.projetoId}`}
                  </div>
                </div>
                <strong style={{ color: '#166534' }}>
                  {formatarMoeda(d.valor)}
                </strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {aba === 'auditoria' && (
        <section style={{ display: 'grid', gap: '1rem' }}>
          <div
            style={{
              display: 'flex',
              gap: '0.75rem',
              flexWrap: 'wrap',
              alignItems: 'center',
            }}
          >
            <select
              value={filtroEntidade}
              onChange={(e) => setFiltroEntidade(e.target.value)}
              style={inputStyle}
            >
              <option value="">Todas as entidades</option>
              <option value="Doador">Doador</option>
              <option value="Projeto">Projeto</option>
              <option value="Doacao">Doacao</option>
              <option value="Despesa">Despesa</option>
            </select>

            <select
              value={filtroAcao}
              onChange={(e) => setFiltroAcao(e.target.value)}
              style={inputStyle}
            >
              <option value="">Todas as ações</option>
              <option value="CREATE">CREATE</option>
              <option value="UPDATE">UPDATE</option>
              <option value="DELETE">DELETE</option>
            </select>

            <input
              placeholder="Buscar nos detalhes ou ID..."
              value={buscaAuditoria}
              onChange={(e) => setBuscaAuditoria(e.target.value)}
              style={{ ...inputStyle, flex: 1, minWidth: '200px' }}
            />

            <button
              type="button"
              onClick={exportarAuditoriaCsv}
              style={{
                padding: '0.6rem 1rem',
                borderRadius: '8px',
                border: '1px solid #d1d5db',
                backgroundColor: '#16a34a',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              Exportar CSV ({auditoriaFiltrada.length})
            </button>
          </div>

          <div
            style={{
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              overflowX: 'auto',
              backgroundColor: '#ffffff',
            }}
          >
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: '0.92rem',
              }}
            >
              <thead>
                <tr
                  style={{
                    backgroundColor: '#f9fafb',
                    borderBottom: '1px solid #e5e7eb',
                    textAlign: 'left',
                  }}
                >
                  <th style={{ padding: '0.75rem 1rem' }}>#</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Ação</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Entidade</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Detalhes</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Responsável</th>
                  <th style={{ padding: '0.75rem 1rem' }}>Data/Hora</th>
                </tr>
              </thead>
              <tbody>
                {auditoriaFiltrada.map((item) => (
                  <tr
                    key={item.id}
                    style={{ borderBottom: '1px solid #f3f4f6' }}
                  >
                    <td style={{ padding: '0.75rem 1rem', color: '#6b7280' }}>
                      {item.id}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>
                      <span
                        style={{
                          padding: '0.2rem 0.5rem',
                          borderRadius: '6px',
                          backgroundColor: '#eff6ff',
                          color: '#1e40af',
                          fontWeight: 600,
                          fontSize: '0.8rem',
                        }}
                      >
                        {item.acao}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 500 }}>
                      {item.entidade}
                    </td>
                    <td style={{ padding: '0.75rem 1rem' }}>{item.detalhes}</td>
                    <td style={{ padding: '0.75rem 1rem', color: '#4b5563' }}>
                      {item.responsavel}
                    </td>
                    <td
                      style={{
                        padding: '0.75rem 1rem',
                        color: '#6b7280',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {formatarData(item.criadoEm)}
                    </td>
                  </tr>
                ))}
                {auditoriaFiltrada.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      style={{ padding: '1rem', color: '#6b7280' }}
                    >
                      Nenhum registro de auditoria encontrado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  )
}

export default App
