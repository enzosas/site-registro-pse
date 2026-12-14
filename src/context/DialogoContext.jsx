import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { IconeAlerta, IconeCheck, IconeRelogio } from '../components/Icones';
import '../styles/components/Dialogo.css';

// Janelas de confirmação e mensagens rápidas do próprio app,
// no lugar de window.confirm e window.alert do navegador.
//
// const { confirmar, avisar } = useDialogo();
// const ok = await confirmar({ titulo, texto, botaoConfirmar, perigo });
//   -> true (confirmou), false (botão de cancelar) ou null (fechou: Esc, fundo ou voltar)
// avisar('Usuário criado com sucesso');

const DialogoContext = createContext(null);

const ICONES = { pergunta: IconeRelogio, relogio: IconeRelogio, alerta: IconeAlerta };
const TEMPO_AVISO_MS = 3500;

export function DialogoProvider({ children }) {
    const [dialogo, setDialogo] = useState(null);
    const [aviso, setAviso] = useState(null);
    const resolverRef = useRef(null);
    const focoAnteriorRef = useRef(null);
    const caixaRef = useRef(null);
    const temporizadorAvisoRef = useRef(null);

    const fechar = useCallback((resposta) => {
        const resolver = resolverRef.current;
        resolverRef.current = null;
        setDialogo(null);
        resolver?.(resposta);
        focoAnteriorRef.current?.focus?.({ preventScroll: true });
    }, []);

    const confirmar = useCallback((opcoes) => {
        // uma janela por vez: se já houver outra aberta, ela é fechada sem resposta
        resolverRef.current?.(null);
        focoAnteriorRef.current = document.activeElement;
        return new Promise((resolver) => {
            resolverRef.current = resolver;
            setDialogo({
                titulo: '',
                texto: '',
                botaoConfirmar: 'Confirmar',
                botaoCancelar: 'Cancelar',
                perigo: false,
                icone: 'pergunta',
                ...opcoes,
            });
        });
    }, []);

    const avisar = useCallback((texto) => {
        clearTimeout(temporizadorAvisoRef.current);
        setAviso({ texto, id: Date.now() });
        temporizadorAvisoRef.current = setTimeout(() => setAviso(null), TEMPO_AVISO_MS);
    }, []);

    useEffect(() => () => clearTimeout(temporizadorAvisoRef.current), []);

    // Com a janela aberta: foco no primeiro botão, Esc fecha, Tab circula dentro dela
    // e o botão voltar do celular fecha a janela
    useEffect(() => {
        if (!dialogo) return undefined;
        const caixa = caixaRef.current;
        caixa?.querySelector('button')?.focus({ preventScroll: true });

        const aoTeclar = (e) => {
            if (e.key === 'Escape') {
                e.preventDefault();
                fechar(null);
                return;
            }
            if (e.key !== 'Tab' || !caixa) return;
            const botoes = [...caixa.querySelectorAll('button')];
            const primeiro = botoes[0];
            const ultimo = botoes[botoes.length - 1];
            if (e.shiftKey && document.activeElement === primeiro) {
                e.preventDefault();
                ultimo.focus();
            } else if (!e.shiftKey && document.activeElement === ultimo) {
                e.preventDefault();
                primeiro.focus();
            }
        };
        const aoVoltar = () => fechar(null);

        document.addEventListener('keydown', aoTeclar);
        window.addEventListener('popstate', aoVoltar);
        return () => {
            document.removeEventListener('keydown', aoTeclar);
            window.removeEventListener('popstate', aoVoltar);
        };
    }, [dialogo, fechar]);

    const Icone = dialogo ? ICONES[dialogo.icone] || IconeRelogio : null;

    return (
        <DialogoContext.Provider value={{ confirmar, avisar }}>
            {children}

            {dialogo && (
                <div
                    className="dialogo__fundo"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) fechar(null);
                    }}
                >
                    <div
                        ref={caixaRef}
                        className={`dialogo${dialogo.perigo ? ' dialogo--perigo' : ''}`}
                        role={dialogo.perigo ? 'alertdialog' : 'dialog'}
                        aria-modal="true"
                        aria-labelledby="dialogo-titulo"
                        aria-describedby="dialogo-texto"
                    >
                        <p className="dialogo__titulo" id="dialogo-titulo">
                            <span className="dialogo__icone" aria-hidden="true"><Icone /></span>
                            {dialogo.titulo}
                        </p>
                        <div className="dialogo__texto" id="dialogo-texto">{dialogo.texto}</div>
                        <div className="dialogo__acoes">
                            <button
                                type="button"
                                className="dialogo__botao dialogo__botao--principal"
                                onClick={() => fechar(true)}
                            >
                                {dialogo.botaoConfirmar}
                            </button>
                            <button type="button" className="dialogo__botao" onClick={() => fechar(false)}>
                                {dialogo.botaoCancelar}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="aviso-rapido__area" role="status" aria-live="polite">
                {aviso && (
                    <button
                        type="button"
                        key={aviso.id}
                        className="aviso-rapido"
                        onClick={() => setAviso(null)}
                        title="Fechar"
                    >
                        <span className="aviso-rapido__icone" aria-hidden="true"><IconeCheck bold /></span>
                        {aviso.texto}
                    </button>
                )}
            </div>
        </DialogoContext.Provider>
    );
}

export function useDialogo() {
    const context = useContext(DialogoContext);
    if (!context) {
        throw new Error('useDialogo deve ser utilizado dentro de um DialogoProvider');
    }
    return context;
}
