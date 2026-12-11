import { useRegistro } from '../../context/RegistroPSEContext';
import { IconeVoltar } from '../Icones';
import { Fragment } from 'react';
import * as Constantes from '../../utils/constantes';

export function Etapa5Eixos() {
    const {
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
        prepararPresenca,
        avancarEtapa,
        voltarEtapa,
    } = useRegistro();

    const isValido = idsEixosSelecionados.length > 0;
    const temMultiplosEixos = idsEixosSelecionados.length > 1;

    return (
        <>
            <button type="button" className="app__botao-voltar" onClick={voltarEtapa}>
                <IconeVoltar />
            </button>
            <p className='app__title'>
                Selecione o(s) eixo(s) temático(s) contemplado(s) na ação desenvolvida:
            </p>
            <div className='app__tela-com-lista__gap'>
                <div className='app__list'>
                    {Constantes.EIXOS_TEMATICOS.map((eixo) => {
                        const marcado = idsEixosSelecionados.includes(eixo.id);
                        const oQueColeta = Constantes.COLETA_POR_EIXO[eixo.id];
                        const coletaLigada = !idsEixosSemColeta.includes(eixo.id);
                        return (
                            <Fragment key={eixo.id}>
                                <label>
                                    <input
                                        type="checkbox"
                                        checked={marcado}
                                        onChange={() => toggleEixo(eixo.id)}
                                    />
                                    {eixo.label}
                                </label>
                                {marcado && oQueColeta && (
                                    <button
                                        type="button"
                                        role="switch"
                                        aria-checked={coletaLigada}
                                        className="app__eixo-coleta"
                                        onClick={() => toggleColetaEixo(eixo.id)}
                                    >
                                        <span className="app__eixo-coleta__texto">
                                            <span className="app__eixo-coleta__titulo">Coletar dados de cada aluno</span>
                                            <span className="app__eixo-coleta__detalhe">
                                                {coletaLigada ? oQueColeta : 'Desligado: atividade sem coleta individual'}
                                            </span>
                                        </span>
                                        <span className="app__eixo-coleta__chave" aria-hidden="true" />
                                    </button>
                                )}
                            </Fragment>
                        );
                    })}
                </div>
                {temEixoLocal && (
                    <div className='app__input-group'>
                        <label>Nome da temática local</label>
                        <input
                            type="text"
                            placeholder="Digite aqui o nome da temática"
                            value={nomeEixoLocal}
                            onChange={(e) => setNomeEixoLocal(e.target.value)}
                        />
                    </div>
                )}
                <div className='app__input-group'>
                    <label htmlFor="etapa5-descricao">Descrição da atividade realizada</label>
                    <input
                        id="etapa5-descricao"
                        type="text"
                        placeholder="Descreva brevemente a atividade realizada"
                        value={descricao}
                        onChange={(e) => setDescricao(e.target.value)}
                    />
                </div>
                <div className='app__input-group'>
                    <label htmlFor="etapa5-observacoes">Observações (opcional)</label>
                    <input
                        id="etapa5-observacoes"
                        type="text"
                        placeholder="Ex.: alunos faltaram por chuva, material insuficiente"
                        value={observacoes}
                        onChange={(e) => setObservacoes(e.target.value)}
                    />
                </div>
                <div className='app__footer'>
                    <button
                        className={'app__buttonMain'}
                        onClick={() => {
                            prepararPresenca();
                            avancarEtapa();
                        }}
                        disabled={!isValido}
                    >
                        <p>{temMultiplosEixos ? "Avançar com múltiplos eixos" : "Avançar"}</p>
                    </button>
                </div>
            </div>
        </>
    );
}