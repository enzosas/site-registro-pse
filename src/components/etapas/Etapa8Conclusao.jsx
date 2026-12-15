import { useRegistro } from '../../context/RegistroPSEContext';
import { useDialogo } from '../../context/DialogoContext';
import { IconeVoltar, IconeCheck } from '../Icones';
import { TELAS } from '../../utils/constantes';
import { AvisoCartao } from '../AvisoCartao';
import { AvisoErro } from '../AvisoErro';

export function Etapa8Conclusao() {
    const {
        salvandoBanco,
        registroSalvo,
        registroNaFila,
        motivoFila,
        erroSalvarBanco,
        handleSalvarNoBanco,
        setTelaAtiva,
        reiniciarRegistro,
        voltarEtapa,
    } = useRegistro();

    const { confirmar } = useDialogo();
    const registroGuardado = registroSalvo || registroNaFila;

    const handleRetornarInicio = async () => {
        if (!registroGuardado) {
            const confirmou = await confirmar({
                titulo: 'Voltar para o início?',
                texto: 'Os dados da atividade ainda não foram salvos e serão perdidos.',
                botaoConfirmar: 'Voltar e descartar',
                botaoCancelar: 'Continuar aqui',
                perigo: true,
                icone: 'alerta',
            });
            if (!confirmou) return;
        }
        reiniciarRegistro();
        setTelaAtiva(TELAS.INICIAL);
    };

    return (
        <>
            <button
                type="button"
                className="app__botao-voltar"
                onClick={() => {
                    if (registroGuardado) {
                        reiniciarRegistro();
                        setTelaAtiva(TELAS.INICIAL);
                    } else {
                        voltarEtapa();
                    }
                }}
                title={registroGuardado ? "Voltar ao início" : "Voltar à etapa anterior"}
            >
                <IconeVoltar />
            </button>
            <p className='app__title'>Tudo pronto!</p>
            <p className='app__tooltip'>Agora, revise as informações no resumo ou clique abaixo para registrar a atividade.</p>
            <button
                type="button"
                className='app__buttonSecondary app__buttonSecondary__left-anchor'
                onClick={handleRetornarInicio}
            >
                Voltar para o início
            </button>
            <div className='app__footer'>
                <AvisoErro explicacao={erroSalvarBanco} emFundoBranco tremer />
                {registroSalvo && (
                    <p>Registro salvo! Você pode voltar para o início com o botão acima</p>
                )}
                {registroNaFila && (
                    <AvisoCartao tipo="offline" titulo="Guardado no aparelho" emFundoBranco>
                        <p>
                            {motivoFila === 'rede'
                                ? 'Sem internet agora.'
                                : 'O servidor está temporariamente indisponível.'}{' '}
                            O registro será enviado automaticamente. Você já pode voltar ao início.
                        </p>
                    </AvisoCartao>
                )}
                <button
                    type="button"
                    className='app__buttonMain'
                    onClick={() => setTelaAtiva(TELAS.RESUMO)}
                >
                    <p>Ver resumo</p>
                </button>
                <button
                    type="button"
                    className="app__buttonMain"
                    onClick={handleSalvarNoBanco}
                    disabled={salvandoBanco || registroGuardado}
                >
                    <p style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        {registroSalvo
                            ? 'Registro Salvo'
                            : registroNaFila
                                ? 'Aguardando internet'
                                : salvandoBanco
                                ? 'Salvando no banco...'
                                : 'Salvar Registro'}
                        {registroSalvo && <IconeCheck bold />}
                    </p>
                </button>
            </div>
        </>
    );
}