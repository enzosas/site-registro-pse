import { useMemo, useState } from 'react';
import { BlobProvider } from '@react-pdf/renderer';
import { RelatorioPDF } from '../../components/RelatorioPDF';
import { IconeCheck } from '../../components/Icones';
import { useAuth } from '../../context/AuthContext';
import { TIPO_USUARIO } from '../../utils/constantes';
import { marcarRegistroComoExportadoDB } from '../../services/supabaseService';
import * as Formatadores from '../../utils/formatadores';
import { AvisoErro } from '../../components/AvisoErro';
import { useDialogo } from '../../context/DialogoContext';
import { erroLocal } from '../../utils/mensagensErro';

export const PERMISSOES_GERAR_PDF = [
    TIPO_USUARIO.ADMIN,
    TIPO_USUARIO.ESCOLA,
    TIPO_USUARIO.UBS,
    TIPO_USUARIO.COMUM,
];

export const PERMISSOES_LANCAR_MV = [
    TIPO_USUARIO.ADMIN,
    TIPO_USUARIO.UBS,
];

// Dados do relatório em PDF (só o que aparece no PDF)
function montarDadosRelatorio(registro) {
    const alunos = Array.isArray(registro.alunos_dados) ? registro.alunos_dados : [];
    const eixos = Array.isArray(registro.eixos_tematicos) ? registro.eixos_tematicos : [];
    const eixosSemColeta = Array.isArray(registro.eixos_sem_coleta) ? registro.eixos_sem_coleta : [];
    return {
        data: `${Formatadores.formatarDataIso(registro.data_atividade)} - Turno da ${registro.turno || '-'}`,
        escola: registro.escola_nome ? Formatadores.formatarNome(registro.escola_nome) : '',
        turma: Formatadores.formatarTurmas(registro.turmas),
        profissionaisResponsaveis: registro.profissionais || [],
        Registrador: registro.registrador_nome || '',
        eixosTematicos: eixos,
        eixosSemColeta,
        descricao: registro.descricao || '',
        observacoes: registro.observacoes || '',
        alunosPresentes: alunos,
    };
}

export function PainelDetalhesRegistro({ registro: registroInicial }) {
    const { usuarioId, nomeUsuario, tipoUsuario } = useAuth();
    const { confirmar, avisar } = useDialogo();
    const [registro, setRegistro] = useState(registroInicial);
    const [marcando, setMarcando] = useState(false);
    // Só anima o status e o selo quando o lançamento acabou de ser feito (não ao abrir a tela)
    const [acabouDeLancar, setAcabouDeLancar] = useState(false);
    // muda a cada "Tentar de novo" para gerar o PDF outra vez
    const [tentativaPdf, setTentativaPdf] = useState(0);
    const [erro, setErro] = useState(null);

    // O documento do PDF só é recriado quando o conteúdo muda. Sem isso, qualquer
    // redesenho da tela (animação, aviso, lançamento no MV) gerava o PDF de novo e o
    // botão piscava "Gerando PDF..."
    const chaveRelatorio = registro ? JSON.stringify(montarDadosRelatorio(registro)) : '';
    const documentoPdf = useMemo(
        () => (chaveRelatorio ? <RelatorioPDF dados={JSON.parse(chaveRelatorio)} /> : null),
        [chaveRelatorio]
    );

    if (!registro) {
        return null;
    }

    const tipoNormalizado = tipoUsuario?.toLowerCase();
    const podeGerarPdf = PERMISSOES_GERAR_PDF.includes(tipoNormalizado);
    const podeMarcarLancado = PERMISSOES_LANCAR_MV.includes(tipoNormalizado);

    const jaExportado = Boolean(registro.exportado_outro_sistema);
    const alunos = Array.isArray(registro.alunos_dados) ? registro.alunos_dados : [];
    const eixos = Array.isArray(registro.eixos_tematicos) ? registro.eixos_tematicos : [];
    const eixosSemColeta = Array.isArray(registro.eixos_sem_coleta) ? registro.eixos_sem_coleta : [];


    const nomeArquivo = `relatorio-pse-${registro.escola_nome || 'registro'}-${registro.data_atividade || 'data'}.pdf`
        .toLowerCase()
        .replace(/\s+/g, '-');

    const handleMarcarComoLancado = async () => {
        if (!podeMarcarLancado || jaExportado || marcando) return;

        const confirmou = await confirmar({
            titulo: 'Marcar como lançado no MV?',
            texto: (
                <>
                    O lançamento ficará registrado em nome de <strong>{nomeUsuario || 'usuário logado'}</strong>.
                    Depois de marcado, não é possível desfazer pela tela.
                </>
            ),
            botaoConfirmar: 'Marcar como lançado',
        });
        if (!confirmou) return;

        setErro(null);
        setMarcando(true);
        const resultado = await marcarRegistroComoExportadoDB(registro.id, usuarioId, nomeUsuario);
        setMarcando(false);

        if (!resultado.sucesso) {
            setErro(resultado.explicacao);
            return;
        }

        setAcabouDeLancar(true);
        setRegistro({
            ...resultado.data,
            exportador_nome: nomeUsuario,
        });

        avisar('Registro marcado como lançado no MV');
    };

    const formatarDataHoraLancamento = (timestamp) => {
        if (!timestamp) return '';
        const d = new Date(timestamp);
        if (isNaN(d.getTime())) return '';
        const dataFormatada = d.toLocaleDateString('pt-BR');
        const horaFormatada = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
        return `${dataFormatada} às ${horaFormatada}`;
    };

    return (
        <>
            <p className="app__title">Resumo da Atividade</p>
            <div className="app__resumo">
                <p className="app__resumo__subtitle">Data de realização da ação</p>
                <p>
                    {Formatadores.formatarDataIso(registro.data_atividade)} - Turno da {registro.turno || '-'}
                </p>
            </div>
            <div className="app__resumo">
                <p className="app__resumo__subtitle">Registrado por</p>
                <p>{registro.registrador_nome || '-'}</p>
            </div>
            <div className="app__resumo">
                <p className="app__resumo__subtitle">Responsáveis pela ação</p>
                <p>{Formatadores.formatarProfissionais(registro.profissionais)}</p>
            </div>
            <div className="app__resumo">
                <p className="app__resumo__subtitle">Escola</p>
                <p>{registro.escola_nome ? Formatadores.formatarNome(registro.escola_nome) : '-'}</p>
            </div>
            <div className="app__resumo">
                <p className="app__resumo__subtitle">Turma</p>
                <p>{Formatadores.formatarTurmas(registro.turmas)}</p>
            </div>
            <div className="app__resumo">
                <p className="app__resumo__subtitle">Eixos Selecionados</p>
                <>
                    {eixos.length === 0 && <p>-</p>}
                    {eixos.map((eixo, index) => (
                        <p key={index}>
                            {eixo}
                            {eixosSemColeta.includes(eixo) && (
                                <span className="app__resumo__sem-coleta"> (sem coleta individual)</span>
                            )}
                        </p>
                    ))}
                </>
                {registro.descricao && <p>Descrição da atividade: {registro.descricao}</p>}
                {registro.observacoes && <p>Observações: {registro.observacoes}</p>}
            </div>
            <div className="app__resumo">
                <p className="app__resumo__subtitle">Alunos que participaram da ação</p>
                <div className="app__resumo">
                    {alunos.length === 0 && <p>Nenhum aluno registrado.</p>}
                    {alunos.map((aluno, index) => (
                        <div key={aluno.id ?? index} className="app__resumo">
                            <span>{aluno.nome} - </span>
                            <span>{Formatadores.formatarDataIso(aluno.dataNascimento)}</span>
                            {(aluno.peso || aluno.altura) && (
                                <>
                                    {' - '}
                                    {aluno.peso && <span>{aluno.peso}kg</span>}
                                    {aluno.altura && <span> {aluno.altura}cm</span>}
                                </>
                            )}
                            {aluno.vacinado && (
                                <span> - Vacina: {Formatadores.formatarVacinacao(aluno.vacinado)}</span>
                            )}
                            {aluno.saudeOcular && (
                                <span> - Saúde Ocular: {Formatadores.formatarSaudeOcular(aluno.saudeOcular)}</span>
                            )}
                            {aluno.saudeAuditiva && (
                                <span> - Saúde Auditiva: {Formatadores.formatarSaudeAuditiva(aluno.saudeAuditiva)}</span>
                            )}
                        </div>
                    ))}
                </div>
            </div>
            <div className="app__resumo">
                <p className="app__resumo__subtitle">Lançamento no Sistema MV</p>
                {jaExportado ? (
                    <div className={`admin__detalhes__status-container${acabouDeLancar ? ' admin__detalhes__status-container--novo' : ''}`}>
                        <p>
                            Status: <strong>Lançado</strong>
                            {registro.exportado_em && ` em ${formatarDataHoraLancamento(registro.exportado_em)}`}
                            {registro.exportador_nome && (
                                <> por <strong>{registro.exportador_nome}</strong></>
                            )}
                        </p>
                        <div className="admin__registro-card__check-badge">
                            <IconeCheck bold />
                        </div>
                    </div>
                ) : (
                    <p>Ainda não lançado no MV</p>
                )}
            </div>
            <div className="app__footer app__footer--extra_margin">
                <AvisoErro explicacao={erro} emFundoBranco />

                {podeGerarPdf && (
                    <BlobProvider key={tentativaPdf} document={documentoPdf}>
                        {({ url, loading, error }) =>
                            error ? (
                                <AvisoErro
                                    explicacao={erroLocal({
                                        oQue: 'Não foi possível gerar o relatório em PDF.',
                                        porque: 'O aparelho não conseguiu montar o arquivo (pode faltar memória ou o registro ter algum dado inesperado).',
                                        oQueFazer: 'Toque em "Tentar de novo". Se continuar, feche outros aplicativos ou tente em outro aparelho.',
                                        codigo: 'PDF',
                                    })}
                                    onTentarNovamente={() => setTentativaPdf((t) => t + 1)}
                                    emFundoBranco
                                />
                            ) : (
                                <a
                                    href={loading ? undefined : url}
                                    download={nomeArquivo}
                                    className="app__buttonMain"
                                    style={{ textDecoration: 'none' }}
                                    aria-disabled={loading}
                                >
                                    <p>{loading ? 'Gerando PDF...' : 'Gerar Relatório em PDF'}</p>
                                </a>
                            )
                        }
                    </BlobProvider>
                )}

                {podeMarcarLancado && (
                    <button
                        type="button"
                        className={`app__buttonMain${marcando ? ' app__buttonMain--carregando' : ''}`}
                        onClick={handleMarcarComoLancado}
                        disabled={jaExportado || marcando}
                        aria-busy={marcando}
                    >
                        <p>
                            {marcando && <span className="anim-girando" aria-hidden="true" />}
                            {jaExportado
                                ? 'Lançado no Sistema MV'
                                : marcando
                                    ? 'Atualizando...'
                                    : 'Marcar como lançado no sistema MV'}
                        </p>
                    </button>
                )}
            </div>
        </>
    );
}