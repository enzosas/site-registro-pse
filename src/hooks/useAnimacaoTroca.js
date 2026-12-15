import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

// Duração máxima das animações de troca (as do CSS ficam abaixo disso)
const DURACAO_MS = 450;

// Indica que algo trocou (tela, etapa, aluno...) e em que sentido, só durante a animação.
// chave: o que identifica o conteúdo atual (muda quando o conteúdo troca)
// posicao: número opcional para saber o sentido (maior = avançou, menor = voltou)
// Retorna { sentido, rodada }:
//   sentido: 'frente', 'tras' ou 'entra' (sem posição) enquanto anima; null no resto do tempo
//   rodada: muda a cada troca (serve para reiniciar a animação de um mesmo elemento)
export function useAnimacaoTroca(chave, posicao) {
    const [estado, setEstado] = useState({ chave, posicao, sentido: null, rodada: 0 });

    // Ajusta o estado durante a renderização (padrão do React para estado derivado):
    // assim a classe da animação chega ao DOM junto com o conteúdo novo, sem piscar
    if (estado.chave !== chave) {
        let sentido = 'entra';
        if (typeof posicao === 'number' && typeof estado.posicao === 'number') {
            sentido = posicao >= estado.posicao ? 'frente' : 'tras';
        }
        setEstado({ chave, posicao, sentido, rodada: estado.rodada + 1 });
    }

    // Tira a classe depois da animação, para que elementos que aparecerem depois
    // (avisos, mensagens) não herdem a animação de troca
    useEffect(() => {
        if (!estado.sentido) return undefined;
        const rodada = estado.rodada;
        const temporizador = setTimeout(() => {
            setEstado((atual) => (atual.rodada === rodada ? { ...atual, sentido: null } : atual));
        }, DURACAO_MS);
        return () => clearTimeout(temporizador);
    }, [estado.sentido, estado.rodada]);

    return { sentido: estado.sentido, rodada: estado.rodada };
}

// Para remover um item da lista com animação: encolhe o elemento e só depois
// chama a remoção de verdade. Sem animação (preferência do sistema), remove na hora.
export function animarSaida(elemento) {
    return new Promise((resolver) => {
        const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (!elemento || reduzir) {
            resolver();
            return;
        }
        elemento.style.height = `${elemento.offsetHeight}px`;
        elemento.classList.add('anim-saindo');
        setTimeout(resolver, 280);
    });
}

// Encolhe o elemento, aplica a remoção já no DOM (flushSync) e devolve o elemento
// ao normal. Necessário em listas cuja chave é a posição: o React reaproveita o
// mesmo elemento para o item seguinte, que não pode continuar encolhido.
export async function removerComAnimacao(elemento, remover) {
    if (elemento?.classList.contains('anim-saindo')) return; // já está saindo (toque duplo)
    await animarSaida(elemento);
    flushSync(remover);
    if (elemento) {
        // Volta ao normal sem transição: o item seguinte, que passa a ocupar este
        // elemento, não pode "reaparecer" com fade
        elemento.style.transition = 'none';
        elemento.classList.remove('anim-saindo');
        elemento.style.height = '';
        void elemento.offsetHeight;
        elemento.style.transition = '';
    }
}
