import { useAnimacaoTroca } from '../hooks/useAnimacaoTroca';

// Número que troca deslizando: o novo vem de baixo quando aumenta e de cima quando diminui
export function NumeroAnimado({ valor }) {
    const { sentido } = useAnimacaoTroca(valor, valor);
    const classe = sentido === 'frente' ? ' numero-animado--sobe' : sentido === 'tras' ? ' numero-animado--desce' : '';

    return (
        <span className={`numero-animado${classe}`}>
            <span key={valor}>{valor}</span>
        </span>
    );
}
