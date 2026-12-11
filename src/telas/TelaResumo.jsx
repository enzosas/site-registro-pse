import { useRegistro } from '../context/RegistroPSEContext';
import { IconeVoltar } from '../components/Icones';
import { HeaderRegistro } from '../components/HeaderRegistro';
import * as Formatadores from '../utils/formatadores';
import * as Constantes from '../utils/constantes';
import { TELAS } from '../utils/constantes';
import { AvisoErro } from '../components/AvisoErro';

export function TelaResumo() {
    const {
        totalEtapas,
        gerarObjetoRelatorio,
        copiado,
        erroCopiar,
        handleCopiarResumo,
        setTelaAtiva,
        cardRef,
    } = useRegistro();

    const dados = gerarObjetoRelatorio();

    return (
        <>
            <HeaderRegistro etapaAtual={totalEtapas} totalEtapas={totalEtapas} />
            <div className='app__card' ref={cardRef}>
                <button
                    type="button"
                    className="app__botao-voltar"
                    onClick={() => setTelaAtiva(TELAS.ETAPAS)}
                >
                    <IconeVoltar />
                </button>
                <p className='app__title'>Resumo da Atividade</p>
                <div className='app__resumo'>
                    <p className='app__resumo__subtitle'>Data de realização da ação</p>
                    <p>{dados.data}</p>
                </div>
                <div className='app__resumo'>
                    <p className='app__resumo__subtitle'>Registrado por</p>
                    <p>{dados.Registrador}</p>
                </div>
                <div className='app__resumo'>
                    <p className='app__resumo__subtitle'>Responsáveis pela ação</p>
                    <p>{Formatadores.formatarProfissionais(dados.profissionaisResponsaveis)}</p>
                </div>
                <div className='app__resumo'>
                    <p className='app__resumo__subtitle'>Escola</p>
                    <p>{dados.escola}</p>
                </div>
                <div className='app__resumo'>
                    <p className='app__resumo__subtitle'>Turma</p>
                    <p>{dados.turma}</p>
                </div>
                <div className='app__resumo'>
                    <p className='app__resumo__subtitle'>Eixos Selecionados</p>
                    <>
                        {dados.eixosTematicos.map((eixo, index) => (
                            <p key={index}>
                                {eixo}
                                {dados.eixosSemColeta.includes(eixo) && (
                                    <span className='app__resumo__sem-coleta'> (sem coleta individual)</span>
                                )}
                            </p>
                        ))}
                    </>
                    {dados.descricao && <p>Descrição da atividade: {dados.descricao}</p>}
                    {dados.observacoes && <p>Observações: {dados.observacoes}</p>}
                </div>
                <div className='app__resumo'>
                    <p className='app__resumo__subtitle'>Alunos que participaram da ação</p>
                    <div className='app__resumo'>
                        {dados.alunosPresentes.map((aluno) => (
                            <div key={aluno.id} className='app__resumo'>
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
                <div className='app__footer'>
                    <AvisoErro explicacao={erroCopiar} emFundoBranco />
                    <button className='app__buttonMain' onClick={handleCopiarResumo}>
                        <p>{copiado ? 'Copiado!' : 'Copiar Resumo'}</p>
                    </button>
                </div>
            </div>
        </>
    );
}