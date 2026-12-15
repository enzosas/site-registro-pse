import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { salvarRegistroAtividadeDB } from '../services/supabaseService';
import * as Constantes from '../utils/constantes';
import * as Formatadores from '../utils/formatadores';
import { TELAS, ETAPAS, TURNOS } from '../utils/constantes';
import { useAuth } from '../context/AuthContext';
import { useDialogo } from '../context/DialogoContext';
import { useDados } from '../context/DadosContext';
import { navegarComFeedback } from '../utils/delayTouch';
import { numeroDecimal, normalizarDecimal } from '../utils/medidas';
import { erroLocal } from '../utils/mensagensErro';
import {
    gerarIdCliente,
    salvarRascunho,
    lerRascunho,
    removerRascunho,
    lerFila,
    adicionarNaFila,
    removerDaFila,
    atualizarItemDaFila,
} from '../utils/armazenamentoLocal';

export function useRegistroPSE() {
    const { usuarioId, nomeUsuario, logout, aoDeslogar, isLoggedIn } = useAuth();
    const { confirmar } = useDialogo();
    const { escolas, listaUbs } = useDados();

    // Navegação global de ecrãs
    const [telaAtivaInterna, setTelaAtivaInterna] = useState(TELAS.INICIAL);
    const setTelaAtiva = (novaTela, forceInstant = false) => {
        if (forceInstant) {
            setTelaAtivaInterna(novaTela);
        } else {
            navegarComFeedback(() => setTelaAtivaInterna(novaTela));
        }
    };

    // Etapa atual do formulário
    const [etapaAtualId, setEtapaAtualId] = useState(ETAPAS.DATA);

    // Etapa 1: Dados da atividade
    const hoje = new Date();
    const [dia, setDia] = useState(String(hoje.getDate()).padStart(2, '0'));
    const [mes, setMes] = useState(String(hoje.getMonth() + 1).padStart(2, '0'));
    const [ano, setAno] = useState(String(hoje.getFullYear()));
    const [turno, setTurno] = useState(TURNOS.MANHA);

    // Etapa 2: Profissionais responsáveis
    const [profissionaisResponsaveis, setProfissionaisResponsaveis] = useState(
        nomeUsuario ? [nomeUsuario] : ['']
    );

    // Etapas 3 e 4: Escolas e Turmas
    const [buscaEscola, setBuscaEscola] = useState('');
    const [escolaSelecionada, setEscolaSelecionada] = useState(null);
    const [buscaTurma, setBuscaTurma] = useState('');
    const [turmaSelecionada, setTurmaSelecionada] = useState([]);

    // Cadastro Manual de Escola / Turma / UBS
    const [escolaManual, setEscolaManual] = useState('');
    const [turmaManual, setTurmaManual] = useState('');
    const [ubsManualTexto, setUbsManualTexto] = useState('');

    // Etapa 5: Eixos temáticos
    const [idsEixosSelecionados, setIdsEixosSelecionados] = useState([]);
    const [nomeEixoLocal, setNomeEixoLocal] = useState('');
    // eixos com coleta por aluno em que a pessoa desligou a coleta (só atividade educativa)
    const [idsEixosSemColeta, setIdsEixosSemColeta] = useState([]);
    const [descricao, setDescricao] = useState('');
    const [observacoes, setObservacoes] = useState('');

    // Etapa 6: Presença de alunos
    const [idsAlunosPresentes, setIdsAlunosPresentes] = useState([]);
    const [novoAlunoNome, setNovoAlunoNome] = useState('');
    const [novoAlunoDataNascimento, setNovoAlunoDataNascimento] = useState('');
    const [alunoAdicionadoAnim, setAlunoAdicionadoAnim] = useState(false);

    // Etapa 7: Coleta individual
    const [alunoAtualIndex, setAlunoAtualIndex] = useState(0);
    const [dadosAlunos, setDadosAlunos] = useState({});
    const [mostrarAlunosPendentes, setMostrarAlunosPendentes] = useState(false);

    // Resumo final
    const [copiado, setCopiado] = useState(false);

    // Persistência na base de dados
    const [salvandoBanco, setSalvandoBanco] = useState(false);
    const [registroSalvo, setRegistroSalvo] = useState(false);
    const [erroSalvarBanco, setErroSalvarBanco] = useState(null); // explicação do erro (ou null)
    const [erroCopiar, setErroCopiar] = useState(null);

    // Rascunho e envio sem internet
    const [idCliente, setIdCliente] = useState(null); // código único do registro (evita duplicados)
    const [registroEmAndamento, setRegistroEmAndamento] = useState(false); // guarda rascunho só quando true
    const [registroNaFila, setRegistroNaFila] = useState(false); // salvo no aparelho, aguardando envio
    const [motivoFila, setMotivoFila] = useState(''); // categoria do erro temporário (rede, servidor...)
    const [filaEnvio, setFilaEnvio] = useState([]);
    const [enviandoFila, setEnviandoFila] = useState(false); // envio da fila em andamento
    const [filaEnviada, setFilaEnviada] = useState(null); // { quantidade, saindo } logo após enviar

    // Refs de interface
    const cardRef = useRef(null);
    const bgRef = useRef(null);
    const nomeInputRef = useRef(null);
    const alturaInputRef = useRef(null);

    // Scroll automático para o topo em transições
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
        if (cardRef.current) {
            cardRef.current.scrollTop = 0;
        }
    }, [etapaAtualId, alunoAtualIndex, telaAtivaInterna]);

    // Atualiza o profissional padrão quando o utilizador muda
    useEffect(() => {
        if (nomeUsuario) {
            setProfissionaisResponsaveis([nomeUsuario]);
        }
    }, [nomeUsuario]);

    // Logout global (o registro é reiniciado pelo ouvinte de logout abaixo)
    const handleLogout = async () => {
        await logout();
    };

    // Avaliações ativas conforme os eixos selecionados
    const comColeta = (idEixo) =>
        idsEixosSelecionados.includes(idEixo) && !idsEixosSemColeta.includes(idEixo);
    const temAntropometria = comColeta(Constantes.EIXOS_ID.ANTROPOMETRIA);
    const temVacinacao = comColeta(Constantes.EIXOS_ID.VACINACAO);
    const temSaudeOcular = comColeta(Constantes.EIXOS_ID.SAUDE_OCULAR);
    const temSaudeAuditiva = comColeta(Constantes.EIXOS_ID.SAUDE_AUDITIVA);
    const temEixoLocal = idsEixosSelecionados.includes(Constantes.EIXOS_ID.TEMATICA_LOCAL);
    const temAvaliacaoIndividual =
        temAntropometria || temVacinacao || temSaudeOcular || temSaudeAuditiva;

    const etapasAtivas = useMemo(() => {
        const lista = [
            ETAPAS.DATA,
            ETAPAS.PROFISSIONAIS,
            ETAPAS.ESCOLA,
            ETAPAS.TURMA,
            ETAPAS.EIXOS,
            ETAPAS.PRESENCA,
        ];
        if (temAvaliacaoIndividual) {
            lista.push(ETAPAS.COLETA);
        }
        lista.push(ETAPAS.CONCLUSAO);
        return lista;
    }, [temAvaliacaoIndividual]);

    const totalEtapas = etapasAtivas.length;

    const mapaEtapaNumero = useMemo(() => {
        const mapa = {};
        etapasAtivas.forEach((id, index) => {
            mapa[id] = index + 1;
        });
        mapa[TELAS.CADASTRO_MANUAL] =
            etapaAtualId === ETAPAS.TURMA ? mapa[ETAPAS.TURMA] || 4 : mapa[ETAPAS.ESCOLA] || 3;
        mapa[TELAS.ADD_ALUNO] = mapa[ETAPAS.PRESENCA] || 6;
        mapa[TELAS.RESUMO] = mapa[ETAPAS.CONCLUSAO] || totalEtapas;
        return mapa;
    }, [etapasAtivas, totalEtapas, etapaAtualId]);

    const passoVisual = useMemo(() => {
        if (telaAtivaInterna === TELAS.ETAPAS) {
            return mapaEtapaNumero[etapaAtualId] || 1;
        }
        return mapaEtapaNumero[telaAtivaInterna] || 1;
    }, [telaAtivaInterna, etapaAtualId, mapaEtapaNumero]);

    const indiceEtapaAtual = etapasAtivas.indexOf(etapaAtualId);
    const avancarEtapa = () => {
        navegarComFeedback(() => {
            if (indiceEtapaAtual < etapasAtivas.length - 1) {
                setEtapaAtualId(etapasAtivas[indiceEtapaAtual + 1]);
            }
        });
    };
    const voltarEtapa = () => {
        navegarComFeedback(() => {
            if (etapaAtualId === ETAPAS.COLETA) {
                setAlunoAtualIndex(0);
                setMostrarAlunosPendentes(false);
            }
            if (indiceEtapaAtual > 0) {
                setEtapaAtualId(etapasAtivas[indiceEtapaAtual - 1]);
            }
        });
    };

    // Filtros e ordenação
    const escolasFiltradas = escolas
        .filter((escola) => escola.nome.toLowerCase().includes(buscaEscola.toLowerCase()))
        .sort((a, b) => a.nome.localeCompare(b.nome));

    const ID_TURMA_MANUAL = 'manual_turma';

    // Turmas da escola + turma cadastrada manualmente (para continuar visível e desmarcável)
    const turmasFiltradas = [
        ...(escolaSelecionada?.turmas || []),
        ...(Array.isArray(turmaSelecionada) ? turmaSelecionada : []).filter(
            (t) => t.id === ID_TURMA_MANUAL
        ),
    ]
        .filter((turma) => turma.nome.toLowerCase().includes(buscaTurma.toLowerCase()))
        .sort((a, b) => a.nome.localeCompare(b.nome));

    // Cadastro manual aberto a partir da etapa de turmas, com uma escola da lista já escolhida:
    // pede apenas o nome da turma e mantém a escola real
    const cadastroManualSomenteTurma =
        etapaAtualId === ETAPAS.TURMA && typeof escolaSelecionada?.id === 'number';

    // Ao trocar de escola, descarta turmas, presenças e dados coletados da escola anterior
    const selecionarEscola = (escola) => {
        if (escola?.id !== escolaSelecionada?.id) {
            setTurmaSelecionada([]);
            setBuscaTurma('');
            setIdsAlunosPresentes([]);
            idsAlunosJaExibidosRef.current = new Set();
            setDadosAlunos({});
            setAlunoAtualIndex(0);
        }
        setEscolaSelecionada(escola);
    };

    const toggleTurma = (turma) => {
        setTurmaSelecionada((prev) => {
            const lista = Array.isArray(prev) ? prev : [];
            return lista.some((t) => t.id === turma.id)
                ? lista.filter((t) => t.id !== turma.id)
                : [...lista, turma];
        });
    };

    const turmasArray = Array.isArray(turmaSelecionada)
        ? turmaSelecionada
        : turmaSelecionada ? [turmaSelecionada] : [];

    const alunosOrdenados = turmasArray
        .flatMap((t) => (t.alunos || []).map((a) => ({ ...a, turmaNome: t.nome })))
        .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));

    const alunosPresentes = alunosOrdenados.filter((aluno) =>
        idsAlunosPresentes.includes(aluno.id)
    );

    const alunoAtualTelaAntropometria = alunosPresentes[alunoAtualIndex];

    const toggleAluno = (idAluno) => {
        setIdsAlunosPresentes((prev) =>
            prev.includes(idAluno) ? prev.filter((id) => id !== idAluno) : [...prev, idAluno]
        );
    };

    // Compara com os alunos das turmas atuais (ignora ids de turmas que foram desmarcadas)
    const todosEstaoPresentes =
        alunosOrdenados.length > 0 && alunosPresentes.length === alunosOrdenados.length;

    const alternarPresencaTodos = () => {
        if (todosEstaoPresentes) {
            setIdsAlunosPresentes([]);
        } else {
            setIdsAlunosPresentes(alunosOrdenados.map((aluno) => aluno.id));
        }
    };

    // Alunos que já apareceram na tela de presença neste registro
    const idsAlunosJaExibidosRef = useRef(new Set());

    // Antes de abrir a presença: marca como presentes apenas os alunos que ainda não
    // foram exibidos, preservando as marcações que o usuário já fez
    const prepararPresenca = () => {
        const jaExibidos = idsAlunosJaExibidosRef.current;
        const novos = alunosOrdenados
            .map((aluno) => aluno.id)
            .filter((id) => !jaExibidos.has(id));
        if (novos.length === 0) return;
        novos.forEach((id) => jaExibidos.add(id));
        setIdsAlunosPresentes((prev) => [...prev, ...novos.filter((id) => !prev.includes(id))]);
    };

    const toggleEixo = (idEixo) => {
        setIdsEixosSelecionados((prev) =>
            prev.includes(idEixo) ? prev.filter((id) => id !== idEixo) : [...prev, idEixo]
        );
        // ao (des)marcar o eixo, a coleta volta ao padrão: ligada
        setIdsEixosSemColeta((prev) => prev.filter((id) => id !== idEixo));
    };

    // Liga/desliga a coleta por aluno de um eixo marcado
    const toggleColetaEixo = (idEixo) => {
        setIdsEixosSemColeta((prev) =>
            prev.includes(idEixo) ? prev.filter((id) => id !== idEixo) : [...prev, idEixo]
        );
    };

    const eixosSemColetaSelecionados = () =>
        Formatadores.formatarEixosTematicosSelecionados(
            idsEixosSemColeta.filter((id) => idsEixosSelecionados.includes(id)),
            nomeEixoLocal
        );

    const handleAtualizarDadosAluno = (campo, valor) => {
        if (!alunoAtualTelaAntropometria) return;
        setDadosAlunos((prev) => ({
            ...prev,
            [alunoAtualTelaAntropometria.id]: {
                ...prev[alunoAtualTelaAntropometria.id],
                [campo]: valor,
            },
        }));
    };

    // Indica se os dados de um aluno estão completos para os eixos selecionados
    const dadosAlunoCompletos = (dados = {}) => {
        if (temAntropometria) {
            if (numeroDecimal(dados.altura) === null) return false;
            if (numeroDecimal(dados.peso) === null) return false;
        }
        if (temVacinacao && !dados.vacinado) return false;
        if (temSaudeOcular && !dados.saudeOcular) return false;
        if (temSaudeAuditiva && !dados.saudeAuditiva) return false;
        return true;
    };

    const obterAlunosPendentes = () => {
        return alunosPresentes.filter((aluno) => !dadosAlunoCompletos(dadosAlunos[aluno.id]));
    };

    // Coloca o cursor na altura no mesmo instante do toque/Enter: no iPhone, o teclado
    // só abre se o foco acontecer dentro da interação do usuário (não depois de um atraso)
    const focarAltura = () => {
        alturaInputRef.current?.focus({ preventScroll: true });
    };

    const proximoAluno = () => {
        if (alunoAtualIndex < alunosPresentes.length - 1) {
            focarAltura();
            setAlunoAtualIndex((prev) => prev + 1);
        } else {
            const pendentes = obterAlunosPendentes();
            if (pendentes.length > 0) {
                setMostrarAlunosPendentes(true);
            } else {
                avancarEtapa();
            }
        }
    };

    const alunoAnterior = () => {
        if (alunoAtualIndex > 0) {
            focarAltura();
            setAlunoAtualIndex((prev) => prev - 1);
        } else {
            voltarEtapa();
        }
    };

    const handleAdicionarAluno = () => {
        if (!novoAlunoNome || turmasArray.length === 0) return;
        const novoAlunoId = Date.now();
        const novoAluno = {
            id: novoAlunoId,
            nome: novoAlunoNome,
            dataNascimento: novoAlunoDataNascimento,
        };
        setTurmaSelecionada((prev) => {
            const lista = Array.isArray(prev) ? prev : [prev];
            const primeira = { ...lista[0], alunos: [...(lista[0]?.alunos || []), novoAluno] };
            return [primeira, ...lista.slice(1)];
        });
        setIdsAlunosPresentes((prev) => [...prev, novoAlunoId]);
        setNovoAlunoNome('');
        setNovoAlunoDataNascimento('');
        setAlunoAdicionadoAnim(true);
        setTimeout(() => setAlunoAdicionadoAnim(false), 2000);
        setTimeout(() => {
            if (nomeInputRef.current) nomeInputRef.current.focus();
        }, 10);
    };

    const handleSalvarManual = () => {
        if (cadastroManualSomenteTurma) {
            setTurmaSelecionada((prev) => [
                ...(Array.isArray(prev) ? prev : []).filter((t) => t.id !== ID_TURMA_MANUAL),
                { id: ID_TURMA_MANUAL, nome: turmaManual.trim(), alunos: [] },
            ]);
            setEtapaAtualId(ETAPAS.EIXOS);
            setTelaAtiva(TELAS.ETAPAS);
            return;
        }

        const ubsEncontrada = listaUbs.find(
            (u) => u.nome.trim().toLowerCase() === ubsManualTexto.trim().toLowerCase()
        );
        setEscolaSelecionada({
            id: 'manual_escola',
            nome: escolaManual,
            turmas: [],
            ubsManualId: ubsEncontrada ? ubsEncontrada.id : null,
        });
        setTurmaSelecionada([{ id: ID_TURMA_MANUAL, nome: turmaManual, alunos: [] }]);
        setIdsAlunosPresentes([]);
        idsAlunosJaExibidosRef.current = new Set();
        setEtapaAtualId(ETAPAS.EIXOS);
        setTelaAtiva(TELAS.ETAPAS);
    };

    const gerarObjetoRelatorio = () => {
        return {
            data: Formatadores.formatarDataComTurno(dia, mes, ano, turno),
            escola: escolaSelecionada?.nome || '',
            turma: Formatadores.formatarTurmas(turmasArray.length > 0 ? turmasArray : turmaManual),
            profissionaisResponsaveis: profissionaisResponsaveis,
            Registrador: nomeUsuario,
            eixosTematicos: Formatadores.formatarEixosTematicosSelecionados(idsEixosSelecionados, nomeEixoLocal),
            eixosSemColeta: eixosSemColetaSelecionados(),
            descricao: descricao,
            observacoes: observacoes,
            alunosPresentes: alunosOrdenados
                .filter((aluno) => idsAlunosPresentes.includes(aluno.id))
                .map((aluno) => ({
                    id: aluno.id,
                    nome: aluno.nome,
                    dataNascimento: aluno.dataNascimento,
                    altura: normalizarDecimal(dadosAlunos[aluno.id]?.altura),
                    peso: normalizarDecimal(dadosAlunos[aluno.id]?.peso),
                    vacinado: dadosAlunos[aluno.id]?.vacinado || null,
                    saudeOcular: dadosAlunos[aluno.id]?.saudeOcular || null,
                    saudeAuditiva: dadosAlunos[aluno.id]?.saudeAuditiva || null,
                })),
        };
    };

    const handleSalvarNoBanco = async () => {
        if (registroSalvo || registroNaFila || salvandoBanco) return;

        setSalvandoBanco(true);
        setErroSalvarBanco(null);

        const relatorio = gerarObjetoRelatorio();
        const dataIso = `${ano}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
        const idEscolaValido = typeof escolaSelecionada?.id === 'number' ? escolaSelecionada.id : null;

        const ubsIdParaSalvar = idEscolaValido !== null
            ? null
            : (escolaSelecionada?.ubsManualId || (ubsManualTexto ? listaUbs.find(u => u.nome.trim().toLowerCase() === ubsManualTexto.trim().toLowerCase())?.id : null) || null);

        const codigoRegistro = idCliente || gerarIdCliente();
        if (!idCliente) setIdCliente(codigoRegistro);

        const payload = {
            idCliente: codigoRegistro,
            dataAtividade: dataIso,
            turno: turno,
            escolaId: idEscolaValido,
            ubsId: ubsIdParaSalvar,
            escolaNome: escolaSelecionada?.nome || escolaManual || '',
            turmas: relatorio.turma,
            profissionais: profissionaisResponsaveis.filter((p) => p && p.trim().length > 0),
            usuarioId: usuarioId || null,
            registradorNome: nomeUsuario || '',
            eixosTematicos: Formatadores.formatarEixosTematicosSelecionados(idsEixosSelecionados, nomeEixoLocal),
            eixosSemColeta: relatorio.eixosSemColeta,
            descricao: descricao || '',
            observacoes: observacoes || '',
            alunosDados: relatorio.alunosPresentes,
        };

        const resultado = await salvarRegistroAtividadeDB(payload);
        setSalvandoBanco(false);

        if (resultado.sucesso) {
            setRegistroSalvo(true);
            setRegistroEmAndamento(false);
            removerRascunho(usuarioId);
            return;
        }

        // Erro temporário (sem internet, servidor fora do ar, conexão lenta):
        // guarda no aparelho e envia sozinho quando for possível
        if (resultado.temporario) {
            const guardou = adicionarNaFila(usuarioId, {
                idCliente: codigoRegistro,
                payload,
                resumo: `${payload.escolaNome}, ${payload.turmas}, ${Formatadores.formatarDataIso(dataIso)}`,
            });
            if (guardou) {
                setRegistroNaFila(true);
                setMotivoFila(resultado.explicacao?.categoria || 'rede');
                setRegistroEmAndamento(false);
                removerRascunho(usuarioId);
                setFilaEnvio(lerFila(usuarioId));
                return;
            }
        }

        setErroSalvarBanco(resultado.explicacao || null);
    };

    const handleCopiarResumo = async () => {
        const dados = gerarObjetoRelatorio();
        const linhas = [
            'Resumo da Atividade',
            '',
            `Registrado por: ${dados.Registrador}`,
            `Profissionais que realizaram a ação: ${Formatadores.formatarProfissionais(dados.profissionaisResponsaveis)}`,
            `Escola: ${dados.escola}`,
            `Turma: ${dados.turma}`,
            `Data de realização: ${dados.data}`,
            '',
            'Eixos Selecionados:',
            ...dados.eixosTematicos.map((eixo) =>
                dados.eixosSemColeta.includes(eixo) ? `- ${eixo} (sem coleta individual)` : `- ${eixo}`
            ),
            `Descrição da atividade: ${dados.descricao}`,
            ...(dados.observacoes ? [`Observações: ${dados.observacoes}`] : []),
            '',
            'Alunos que participaram da ação:',
        ];

        dados.alunosPresentes.forEach((aluno) => {
            let linhaAluno = `- ${aluno.nome} (${Formatadores.formatarDataIso(aluno.dataNascimento)})`;
            const detalhes = [];
            if (aluno.peso) detalhes.push(`${aluno.peso}kg`);
            if (aluno.altura) detalhes.push(`${aluno.altura}cm`);
            if (aluno.vacinado) detalhes.push(`Vacina: ${Formatadores.formatarVacinacao(aluno.vacinado)}`);
            if (aluno.saudeOcular) detalhes.push(`Saúde Ocular: ${Formatadores.formatarSaudeOcular(aluno.saudeOcular)}`);
            if (aluno.saudeAuditiva) detalhes.push(`Saúde Auditiva: ${Formatadores.formatarSaudeAuditiva(aluno.saudeAuditiva)}`);
            if (detalhes.length > 0) {
                linhaAluno += ` [${detalhes.join(' - ')}]`;
            }
            linhas.push(linhaAluno);
        });

        try {
            await navigator.clipboard.writeText(linhas.join('\n'));
            setErroCopiar(null);
            setCopiado(true);
            setTimeout(() => setCopiado(false), 2000);
        } catch (erro) {
            console.error('Erro ao copiar', erro);
            setErroCopiar(
                erroLocal({
                    oQue: 'Não foi possível copiar o resumo.',
                    porque: 'O navegador bloqueou o acesso à área de transferência.',
                    oQueFazer: 'Selecione o texto do resumo com o dedo (ou o mouse) e copie manualmente.',
                    codigo: 'COPIAR',
                })
            );
        }
    };

    // Reinicia o formulário. Por padrão também apaga o rascunho (a pessoa voltou ao início
    // de propósito); no logout/inatividade o rascunho é mantido para ser retomado depois.
    const reiniciarRegistro = ({ manterRascunho = false } = {}) => {
        if (!manterRascunho) removerRascunho(usuarioId);
        setRegistroEmAndamento(false);
        setRegistroNaFila(false);
        setIdCliente(null);
        setEtapaAtualId(ETAPAS.DATA);
        setTurno(TURNOS.MANHA);
        setAlunoAtualIndex(0);
        setEscolaSelecionada(null);
        setBuscaEscola('');
        setTurmaSelecionada([]);
        setBuscaTurma('');
        setEscolaManual('');
        setTurmaManual('');
        setNovoAlunoNome('');
        setNovoAlunoDataNascimento('');
        setIdsEixosSelecionados([]);
        setNomeEixoLocal('');
        setIdsEixosSemColeta([]);
        setDescricao('');
        setObservacoes('');
        setIdsAlunosPresentes([]);
        idsAlunosJaExibidosRef.current = new Set();
        setDadosAlunos({});
        setUbsManualTexto('');
        setMostrarAlunosPendentes(false);
        setProfissionaisResponsaveis(nomeUsuario ? [nomeUsuario] : []);
        setRegistroSalvo(false);
        setErroSalvarBanco(null);
        setErroCopiar(null);
        setMotivoFila('');

        const dataAtual = new Date();
        setDia(String(dataAtual.getDate()).padStart(2, '0'));
        setMes(String(dataAtual.getMonth() + 1).padStart(2, '0'));
        setAno(String(dataAtual.getFullYear()));
    };

    // Sempre que a sessão termina (botão Sair, inatividade ou sessão expirada no Supabase),
    // descarta o registro em andamento e volta para a tela inicial
    const aoDeslogarRef = useRef(null);
    useEffect(() => {
        aoDeslogarRef.current = () => {
            reiniciarRegistro({ manterRascunho: true });
            setFilaEnvio([]);
            setTelaAtivaInterna(TELAS.INICIAL);
        };
    });
    useEffect(() => aoDeslogar(() => aoDeslogarRef.current?.()), [aoDeslogar]);

    // ------------------------------------------------------------------ rascunho
    // Guarda o andamento no aparelho a cada alteração (com um pequeno intervalo)
    useEffect(() => {
        if (!registroEmAndamento || !usuarioId || registroSalvo || registroNaFila) return;
        if (etapaAtualId === ETAPAS.DATA && !escolaSelecionada) return; // nada relevante ainda
        const temporizador = setTimeout(() => {
            salvarRascunho(usuarioId, {
                idCliente,
                etapaAtualId,
                dia,
                mes,
                ano,
                turno,
                profissionaisResponsaveis,
                escolaSelecionada,
                turmaSelecionada,
                escolaManual,
                turmaManual,
                ubsManualTexto,
                idsEixosSelecionados,
                nomeEixoLocal,
                idsEixosSemColeta,
                descricao,
                observacoes,
                idsAlunosPresentes,
                idsAlunosJaExibidos: [...idsAlunosJaExibidosRef.current],
                dadosAlunos,
                alunoAtualIndex,
                totalAlunosPresentes: alunosPresentes.length,
            });
        }, 400);
        return () => clearTimeout(temporizador);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [
        registroEmAndamento, usuarioId, registroSalvo, registroNaFila, idCliente, etapaAtualId,
        dia, mes, ano, turno, profissionaisResponsaveis, escolaSelecionada, turmaSelecionada,
        escolaManual, turmaManual, ubsManualTexto, idsEixosSelecionados, nomeEixoLocal,
        idsEixosSemColeta, descricao, observacoes, idsAlunosPresentes, dadosAlunos, alunoAtualIndex,
    ]);

    const NOMES_ETAPAS = {
        [ETAPAS.DATA]: 'data da atividade',
        [ETAPAS.PROFISSIONAIS]: 'profissionais responsáveis',
        [ETAPAS.ESCOLA]: 'escolha da escola',
        [ETAPAS.TURMA]: 'escolha da turma',
        [ETAPAS.EIXOS]: 'eixos temáticos',
        [ETAPAS.PRESENCA]: 'lista de presença',
        [ETAPAS.COLETA]: 'coleta de dados',
        [ETAPAS.CONCLUSAO]: 'tela final (falta salvar)',
    };

    const descreverRascunho = ({ salvoEm, dados }) => {
        const escola = dados.escolaSelecionada?.nome || dados.escolaManual || 'escola não escolhida';
        const turmas = (dados.turmaSelecionada || []).map((t) => t.nome).join(', ');
        const quando = new Date(salvoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
        let etapa = NOMES_ETAPAS[dados.etapaAtualId] || '';
        if (dados.etapaAtualId === ETAPAS.COLETA && dados.totalAlunosPresentes) {
            etapa += ` (aluno ${(dados.alunoAtualIndex || 0) + 1} de ${dados.totalAlunosPresentes})`;
        }
        return `${escola}${turmas ? ', ' + turmas : ''}\nÚltima alteração: ${quando}\nParou em: ${etapa}`;
    };

    const restaurarRascunho = (dados) => {
        setEtapaAtualId(dados.etapaAtualId || ETAPAS.DATA);
        setDia(dados.dia);
        setMes(dados.mes);
        setAno(dados.ano);
        setTurno(dados.turno || TURNOS.MANHA);
        setProfissionaisResponsaveis(dados.profissionaisResponsaveis || (nomeUsuario ? [nomeUsuario] : []));
        setEscolaSelecionada(dados.escolaSelecionada || null);
        setTurmaSelecionada(dados.turmaSelecionada || []);
        setEscolaManual(dados.escolaManual || '');
        setTurmaManual(dados.turmaManual || '');
        setUbsManualTexto(dados.ubsManualTexto || '');
        setIdsEixosSelecionados(dados.idsEixosSelecionados || []);
        setNomeEixoLocal(dados.nomeEixoLocal || '');
        setIdsEixosSemColeta(dados.idsEixosSemColeta || []);
        if (dados.descricao === undefined) {
            // rascunho da versão anterior: o campo "observacoes" era a descrição
            setDescricao(dados.observacoes || '');
            setObservacoes('');
        } else {
            setDescricao(dados.descricao || '');
            setObservacoes(dados.observacoes || '');
        }
        setIdsAlunosPresentes(dados.idsAlunosPresentes || []);
        const jaExibidos = idsAlunosJaExibidosRef.current;
        jaExibidos.clear();
        (dados.idsAlunosJaExibidos || []).forEach((id) => jaExibidos.add(id));
        setDadosAlunos(dados.dadosAlunos || {});
        setAlunoAtualIndex(dados.alunoAtualIndex || 0);
        setMostrarAlunosPendentes(false);
        setRegistroSalvo(false);
        setRegistroNaFila(false);
        setErroSalvarBanco(null);
        setIdCliente(dados.idCliente || gerarIdCliente());
        setRegistroEmAndamento(true);
    };

    // Botão "Gerar Registro": oferece retomar o rascunho, se houver
    const iniciarOuRetomarRegistro = async () => {
        const rascunho = lerRascunho(usuarioId);
        if (rascunho) {
            const resposta = await confirmar({
                titulo: 'Registro não concluído',
                texto: descreverRascunho(rascunho),
                botaoConfirmar: 'Continuar de onde parei',
                botaoCancelar: 'Descartar e começar outro',
                icone: 'relogio',
            });
            if (resposta === null) return; // fechou a janela sem escolher
            if (resposta) {
                restaurarRascunho(rascunho.dados);
                setTelaAtiva(TELAS.ETAPAS);
                return;
            }
        }
        reiniciarRegistro();
        setIdCliente(gerarIdCliente());
        setRegistroEmAndamento(true);
        setTelaAtiva(TELAS.ETAPAS);
    };

    // ------------------------------------------------------------ fila de envio
    const processandoFilaRef = useRef(false);
    const temporizadoresFilaRef = useRef([]);

    useEffect(() => () => temporizadoresFilaRef.current.forEach(clearTimeout), []);

    const processarFila = useCallback(async () => {
        if (!usuarioId || processandoFilaRef.current) return;
        processandoFilaRef.current = true;
        let enviados = 0;
        // "Enviando" só aparece se o envio demorar: uma tentativa sem internet falha na hora
        // e não deve fazer o cartão piscar a cada 30 s
        const temPendentes = lerFila(usuarioId).some((item) => item.status !== 'erro');
        const temporizadorEnviando = temPendentes ? setTimeout(() => setEnviandoFila(true), 250) : null;
        try {
            for (const item of lerFila(usuarioId)) {
                if (item.status === 'erro') continue;
                const resultado = await salvarRegistroAtividadeDB(item.payload);
                if (resultado.sucesso) {
                    removerDaFila(usuarioId, item.idCliente);
                    enviados += 1;
                } else if (resultado.temporario) {
                    break; // sem internet ou servidor fora do ar: tenta de novo depois
                } else {
                    atualizarItemDaFila(usuarioId, item.idCliente, {
                        status: 'erro',
                        erro: resultado.erro || 'Erro ao enviar.',
                        explicacao: resultado.explicacao || null,
                    });
                }
            }
        } finally {
            processandoFilaRef.current = false;
            clearTimeout(temporizadorEnviando);
            setEnviandoFila(false);
            setFilaEnvio(lerFila(usuarioId));
            // Confirmação "enviados" por alguns segundos; depois o cartão encolhe e some
            if (enviados > 0) {
                temporizadoresFilaRef.current.forEach(clearTimeout);
                setFilaEnviada({ quantidade: enviados, saindo: false });
                temporizadoresFilaRef.current = [
                    setTimeout(() => setFilaEnviada((atual) => (atual ? { ...atual, saindo: true } : atual)), 2600),
                    setTimeout(() => setFilaEnviada(null), 2900),
                ];
            }
        }
    }, [usuarioId]);

    // Tenta enviar ao entrar, quando a internet volta e a cada 30 s enquanto houver pendências
    useEffect(() => {
        if (!isLoggedIn || !usuarioId) return;
        const tentar = () => {
            processarFila();
        };
        const temporizadorInicial = setTimeout(tentar, 0);
        const intervalo = setInterval(() => {
            if (lerFila(usuarioId).some((item) => item.status !== 'erro')) tentar();
        }, 30 * 1000);
        window.addEventListener('online', tentar);
        return () => {
            clearTimeout(temporizadorInicial);
            clearInterval(intervalo);
            window.removeEventListener('online', tentar);
        };
    }, [isLoggedIn, usuarioId, processarFila]);

    const tentarEnviarNovamente = (idClienteItem) => {
        atualizarItemDaFila(usuarioId, idClienteItem, { status: 'pendente', erro: '', explicacao: null });
        processarFila();
    };

    // antesDeRemover: chamado depois da confirmação (a tela usa para a animação de saída)
    const descartarDaFila = async (idClienteItem, antesDeRemover) => {
        const confirmou = await confirmar({
            titulo: 'Descartar este registro?',
            texto: 'Ele não foi enviado ao banco e será perdido.',
            botaoConfirmar: 'Descartar registro',
            botaoCancelar: 'Manter',
            perigo: true,
            icone: 'alerta',
        });
        if (!confirmou) return;
        if (antesDeRemover) await antesDeRemover();
        removerDaFila(usuarioId, idClienteItem);
        setFilaEnvio(lerFila(usuarioId));
    };

    // Botão voltar nativo (celular/navegador).
    // Enquanto o usuário está fora da tela inicial, mantemos exatamente UMA entrada extra
    // no histórico. Ao apertar voltar, essa entrada é consumida, o app executa a mesma ação
    // do botão voltar da tela atual e a entrada é recriada. Assim o histórico não cresce
    // e, na tela inicial, o voltar sai do site normalmente.
    const estaNaTelaInicial = telaAtivaInterna === TELAS.INICIAL;
    const temEntradaHistoricoRef = useRef(false);
    const ignorarProximoPopstateRef = useRef(false);
    const voltarNativoRef = useRef(null);
    const estaNaTelaInicialRef = useRef(estaNaTelaInicial);

    // Telas com navegação interna (ex.: Administração) registram aqui o seu botão voltar
    const voltarAdminRef = useRef(null);
    const registrarVoltarAdmin = useCallback((callback) => {
        voltarAdminRef.current = callback;
        return () => {
            if (voltarAdminRef.current === callback) voltarAdminRef.current = null;
        };
    }, []);

    useEffect(() => {
        estaNaTelaInicialRef.current = estaNaTelaInicial;
        voltarNativoRef.current = () => {
            switch (telaAtivaInterna) {
                case TELAS.ETAPAS:
                    if (
                        etapaAtualId === ETAPAS.DATA ||
                        (etapaAtualId === ETAPAS.CONCLUSAO && (registroSalvo || registroNaFila))
                    ) {
                        reiniciarRegistro();
                        setTelaAtiva(TELAS.INICIAL);
                    } else {
                        // Mesmo comportamento do botão voltar da etapa de turmas
                        if (etapaAtualId === ETAPAS.TURMA) {
                            setTurmaSelecionada([]);
                        }
                        voltarEtapa();
                    }
                    break;
                case TELAS.CADASTRO_MANUAL:
                case TELAS.ADD_ALUNO:
                case TELAS.RESUMO:
                    setTelaAtiva(TELAS.ETAPAS);
                    break;
                case TELAS.ESQUECI_SENHA:
                    setTelaAtiva(TELAS.LOGIN);
                    break;
                case TELAS.ADMIN:
                    // Mesmo comportamento do botão voltar do painel (volta ao painel anterior)
                    if (voltarAdminRef.current) {
                        voltarAdminRef.current();
                    } else {
                        setTelaAtiva(TELAS.INICIAL);
                    }
                    break;
                default:
                    setTelaAtiva(TELAS.INICIAL);
            }
        };
    });

    useEffect(() => {
        const handlePopState = () => {
            if (ignorarProximoPopstateRef.current) {
                ignorarProximoPopstateRef.current = false;
                return;
            }
            temEntradaHistoricoRef.current = false;
            if (estaNaTelaInicialRef.current) return;

            voltarNativoRef.current?.();

            // Recria a entrada extra na hora: algumas ações (ex.: trocar de painel dentro da
            // Administração) não mudam a tela principal. Se a ação levar à tela inicial,
            // o efeito abaixo remove a entrada.
            window.history.pushState({ registroPse: true }, '');
            temEntradaHistoricoRef.current = true;
        };

        window.addEventListener('popstate', handlePopState);
        return () => window.removeEventListener('popstate', handlePopState);
    }, []);

    useEffect(() => {
        if (!estaNaTelaInicial && !temEntradaHistoricoRef.current) {
            window.history.pushState({ registroPse: true }, '');
            temEntradaHistoricoRef.current = true;
        } else if (estaNaTelaInicial && temEntradaHistoricoRef.current) {
            // Voltou para a tela inicial pelos botões do app: remove a entrada extra
            temEntradaHistoricoRef.current = false;
            ignorarProximoPopstateRef.current = true;
            window.history.back();
        }
    }, [estaNaTelaInicial]);

    return {
        telaAtiva: telaAtivaInterna,
        setTelaAtiva,
        handleLogout,
        registrarVoltarAdmin,

        etapaAtualId,
        passoVisual,
        totalEtapas,
        mapaEtapaNumero,
        avancarEtapa,
        voltarEtapa,

        dia,
        setDia,
        mes,
        setMes,
        ano,
        setAno,
        turno,
        setTurno,
        profissionaisResponsaveis,
        setProfissionaisResponsaveis,

        buscaEscola,
        setBuscaEscola,
        escolaSelecionada,
        setEscolaSelecionada,
        selecionarEscola,
        escolasFiltradas,
        buscaTurma,
        setBuscaTurma,
        turmaSelecionada,
        setTurmaSelecionada,
        toggleTurma,
        turmasFiltradas,
        escolaManual,
        setEscolaManual,
        turmaManual,
        setTurmaManual,
        handleSalvarManual,
        cadastroManualSomenteTurma,
        ubsManualTexto,
        setUbsManualTexto,
        listaUbs,

        idsEixosSelecionados,
        toggleEixo,
        temEixoLocal,
        nomeEixoLocal,
        setNomeEixoLocal,
        idsEixosSemColeta,
        toggleColetaEixo,
        descricao,
        setDescricao,
        observacoes,
        setObservacoes,

        alunosOrdenados,
        idsAlunosPresentes,
        toggleAluno,
        alternarPresencaTodos,
        todosEstaoPresentes,
        prepararPresenca,
        novoAlunoNome,
        setNovoAlunoNome,
        novoAlunoDataNascimento,
        setNovoAlunoDataNascimento,
        alunoAdicionadoAnim,
        handleAdicionarAluno,

        alunoAtualIndex,
        setAlunoAtualIndex,
        alunosPresentes,
        alunoAtualTelaAntropometria,
        dadosAlunos,
        handleAtualizarDadosAluno,
        temAntropometria,
        temVacinacao,
        temSaudeOcular,
        temSaudeAuditiva,
        mostrarAlunosPendentes,
        setMostrarAlunosPendentes,
        obterAlunosPendentes,
        focarAltura,
        proximoAluno,
        alunoAnterior,

        gerarObjetoRelatorio,
        copiado,
        handleCopiarResumo,
        reiniciarRegistro,

        salvandoBanco,
        registroSalvo,
        registroNaFila,
        motivoFila,
        erroCopiar,
        iniciarOuRetomarRegistro,
        filaEnvio,
        enviandoFila,
        filaEnviada,
        processarFila,
        tentarEnviarNovamente,
        descartarDaFila,
        erroSalvarBanco,
        handleSalvarNoBanco,

        cardRef,
        bgRef,
        nomeInputRef,
        alturaInputRef,
    };
}