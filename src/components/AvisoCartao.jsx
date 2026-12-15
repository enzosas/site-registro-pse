import '../styles/components/AvisoCartao.css';
import { IconeRelogio, IconeAlerta, IconeSemInternet, IconeCheck } from './Icones';

const ICONES = {
    pendente: IconeRelogio,
    erro: IconeAlerta,
    offline: IconeSemInternet,
    sucesso: IconeCheck,
};

// Cartão de aviso: ícone colorido ao lado do título, texto e botões abaixo.
// tipo: 'pendente' (azul), 'offline' (azul), 'erro' (vermelho) ou 'sucesso' (verde)
// emFundoBranco: usa borda em vez de sombra (para cartões dentro de outro cartão branco)
// tremer: dá um único tremor ao aparecer (erros que pedem atenção, como ao salvar)
// icone: troca o ícone padrão do tipo (ex.: o indicador girando durante um envio)
export function AvisoCartao({ tipo = 'pendente', titulo, children, acoes, emFundoBranco = false, tremer = false, icone = null }) {
    const Icone = ICONES[tipo] || IconeRelogio;
    const classes = [
        'aviso-cartao',
        tipo === 'erro' ? 'aviso-cartao--erro' : '',
        tipo === 'sucesso' ? 'aviso-cartao--sucesso' : '',
        emFundoBranco ? 'aviso-cartao--em-fundo-branco' : '',
        tremer ? 'aviso-cartao--tremer' : '',
    ].join(' ');

    return (
        <div className={classes} role={tipo === 'erro' ? 'alert' : 'status'}>
            <div className="aviso-cartao__topo">
                <span className="aviso-cartao__icone">
                    {icone || <Icone />}
                </span>
                <p className="aviso-cartao__titulo">{titulo}</p>
            </div>
            {children && <div className="aviso-cartao__texto">{children}</div>}
            {acoes && <div className="aviso-cartao__acoes">{acoes}</div>}
        </div>
    );
}
