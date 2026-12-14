import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRegistro } from '../context/RegistroPSEContext';
import { IconeVoltar } from '../components/Icones';
import { TELAS, TIPO_USUARIO } from '../utils/constantes';
import { AvisoErro } from '../components/AvisoErro';
import { AvisoCartao } from '../components/AvisoCartao';

export function TelaLogin({ onVoltar, onEsqueciSenha }) {
    const { login, mensagemErro, mensagemInfo, sessaoEncerradaPorInatividade } = useAuth();
    const { setTelaAtiva, cardRef } = useRegistro();

    const [loginInput, setLoginInput] = useState('');
    const [senhaInput, setSenhaInput] = useState('');
    const [carregando, setCarregando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (carregando) return;

        setCarregando(true);
        const sucesso = await login(loginInput, senhaInput);
        setCarregando(false);

        if (sucesso) {
            setTelaAtiva(TELAS.INICIAL);
        }
    };

    return (
        <>
            <p className='app__title app__title__tela-inicial'>
                Registro PSE<br />Online
            </p>
            <form onSubmit={handleSubmit} className='app__card' ref={cardRef}>
                <button type="button" className="app__botao-voltar" onClick={onVoltar}>
                    <IconeVoltar />
                </button>
                <p className='app__title'>Login</p>
                <p>Programa Saúde na Escola</p>
                <p>Santa Maria, RS</p>
                <div className='login__input-group'>
                    <div className='app__input-group'>
                        <label htmlFor="login-email">e-mail</label>
                        <input
                            id="login-email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            value={loginInput}
                            onChange={(e) => setLoginInput(e.target.value)}
                            required
                        />
                    </div>
                    <div className='app__input-group'>
                        <label htmlFor="login-senha">senha</label>
                        <input
                            id="login-senha"
                            type="password"
                            autoComplete="current-password"
                            value={senhaInput}
                            onChange={(e) => setSenhaInput(e.target.value)}
                            required
                        />
                    </div>
{mensagemInfo && <AvisoCartao tipo="sucesso" titulo={mensagemInfo} emFundoBranco />}
                    {sessaoEncerradaPorInatividade && !mensagemErro && (
                        <AvisoCartao tipo="pendente" titulo="Sessão encerrada" emFundoBranco>
                            <p>Você ficou 30 minutos sem usar o app. Entre de novo para continuar; o registro em andamento foi guardado.</p>
                        </AvisoCartao>
                    )}
                    <AvisoErro explicacao={mensagemErro} emFundoBranco />
                </div>
                <div className='app__footer'>
                    <button type="button" className='app__buttonSecondary' onClick={onEsqueciSenha}>
                        <p>Esqueci a senha</p>
                    </button>
                    <button type="submit" className='app__buttonMain' disabled={carregando}>
                        <p>{carregando ? 'Entrando...' : 'Entrar'}</p>
                    </button>
                </div>
            </form>
        </>
    );
}