import { useState } from 'react';
import { deletarUbsDB } from '../../services/supabaseService';
import { useDados } from '../../context/DadosContext';
import { AvisoErro } from '../../components/AvisoErro';
import { useDialogo } from '../../context/DialogoContext';

export function PainelRemoverUbs({ onSucesso }) {
    const { listaUbs, recarregarUbs, carregandoDados: carregando } = useDados();
    const { confirmar, avisar } = useDialogo();

    const [ubsTexto, setUbsTexto] = useState('');
    const [excluindo, setExcluindo] = useState(false);
    const [mensagemErro, setMensagemErro] = useState(null); // explicação do erro (cartão)

    const ubsEncontrada = listaUbs.find(
        (ubs) => ubs.nome.toLowerCase() === ubsTexto.trim().toLowerCase()
    );
    const isFormValido = Boolean(ubsEncontrada);

    const handleExcluir = async (e) => {
        e.preventDefault();
        if (!isFormValido || excluindo || carregando) return;

        const confirmou = await confirmar({
            titulo: 'Remover UBS?',
            texto: (
                <>
                    <strong>{ubsEncontrada.nome}</strong> será removida. As escolas ligadas a ela ficarão sem
                    vínculo com nenhuma UBS.
                </>
            ),
            botaoConfirmar: 'Remover UBS',
            perigo: true,
            icone: 'alerta',
        });
        if (!confirmou) return;

        setMensagemErro(null);
        setExcluindo(true);
        const resultado = await deletarUbsDB(ubsEncontrada.id);
        setExcluindo(false);

        if (!resultado.sucesso) {
            setMensagemErro(resultado.explicacao);
            return;
        }

        await recarregarUbs();
        avisar('UBS removida com sucesso');
        if (onSucesso) {
            onSucesso();
        }
    };

    return (
        <form onSubmit={handleExcluir} style={{ display: 'contents' }}>
            <p className="app__title">Remover UBS</p>
            <div className="app__input-group">
                <label>UBS a remover</label>
                <input
                    type="text"
                    placeholder={
                        carregando
                            ? 'A carregar UBSs...'
                            : 'Digite ou selecione a UBS que deseja remover'
                    }
                    list="lista-ubs-datalist"
                    value={ubsTexto}
                    onChange={(e) => {
                        setUbsTexto(e.target.value);
                        setMensagemErro(null);
                    }}
                    autoComplete="off"
                    disabled={carregando || excluindo}
                    required
                />
                <datalist id="lista-ubs-datalist">
                    {listaUbs.map((ubs) => (
                        <option key={ubs.id} value={ubs.nome} />
                    ))}
                </datalist>
            </div>
            <div className="app__footer">
                <AvisoErro explicacao={mensagemErro} emFundoBranco />
                <button
                    type="submit"
                    className="app__buttonMain"
                    disabled={!isFormValido || excluindo || carregando}
                >
                    <p>{excluindo ? 'A eliminar...' : 'Remover UBS'}</p>
                </button>
            </div>
        </form>
    );
}