import { IconePesquisa } from '../../components/Icones';
import { useState, useEffect, useMemo } from 'react';
import { TIPO_USUARIO } from '../../utils/constantes';
import { useAuth } from '../../context/AuthContext';
import { useDados } from '../../context/DadosContext';
import { carregarUsuariosDB } from '../../services/supabaseService';
import { AvisoErro } from '../../components/AvisoErro';

export function PainelUsuarios({
    onCriarUsuario,
    onSelecionarUsuario
}) {
    const { tipoUsuario, escolaIdUsuario: escolaId, ubsIdUsuario: ubsId } = useAuth();
    const { escolas: listaEscolas, listaUbs } = useDados();

    const isComum = tipoUsuario === TIPO_USUARIO.COMUM;
    const isAdmin = tipoUsuario === TIPO_USUARIO.ADMIN;

    const [usuarios, setUsuarios] = useState([]);
    const [termoBusca, setTermoBusca] = useState('');
    const [carregando, setCarregando] = useState(true);
    const [erroCarregar, setErroCarregar] = useState(null);
    const [tentativa, setTentativa] = useState(0);
    const [filtroTipo, setFiltroTipo] = useState('');
    const [filtroEscola, setFiltroEscola] = useState('');
    const [filtroUbs, setFiltroUbs] = useState('');

    useEffect(() => {
        let montado = true;
        async function carregarDadosPainel() {
            setCarregando(true);
            const resultado = await carregarUsuariosDB({
                tipoUsuario,
                escolaId,
                ubsId,
            });
            if (montado) {
                setUsuarios(resultado.data || []);
                setErroCarregar(resultado.sucesso ? null : resultado.explicacao);
                setCarregando(false);
            }
        }

        if (!isComum) {
            carregarDadosPainel();
        } else {
            setCarregando(false);
        }

        return () => {
            montado = false;
        };
    }, [tipoUsuario, escolaId, ubsId, isComum, tentativa]);

    const usuariosFiltrados = useMemo(() => {
        return usuarios.filter((user) => {
            const busca = termoBusca.trim().toLowerCase();
            const bateNome = user.nome.toLowerCase().includes(busca);
            const bateEmail = user.email.toLowerCase().includes(busca);
            const passaBusca = !busca || bateNome || bateEmail;
            const passaTipo = !filtroTipo || user.tipoUsuario === filtroTipo;
            const passaEscola = !filtroEscola || String(user.escolaId) === String(filtroEscola);
            const passaUbs = !filtroUbs || String(user.ubsId) === String(filtroUbs);
            return passaBusca && passaTipo && passaEscola && passaUbs;
        });
    }, [usuarios, termoBusca, filtroTipo, filtroEscola, filtroUbs]);

    const subtituloContexto = useMemo(() => {
        if (tipoUsuario === TIPO_USUARIO.ESCOLA && escolaId) {
            const escola = listaEscolas.find((e) => String(e.id) === String(escolaId));
            return escola
                ? `Exibindo usuários vinculados à Escola ${escola.nome}`
                : 'Exibindo usuários vinculados à sua Escola';
        }
        if (tipoUsuario === TIPO_USUARIO.UBS && ubsId) {
            const ubs = listaUbs.find((u) => String(u.id) === String(ubsId));
            return ubs
                ? `Exibindo usuários vinculados à UBS ${ubs.nome}`
                : 'Exibindo usuários vinculados à sua UBS';
        }
        if (isAdmin) {
            if (filtroEscola) {
                const escola = listaEscolas.find((e) => String(e.id) === String(filtroEscola));
                return escola
                    ? `Exibindo usuários da Escola ${escola.nome}`
                    : 'Exibindo usuários da escola selecionada';
            }
            if (filtroUbs) {
                const ubs = listaUbs.find((u) => String(u.id) === String(filtroUbs));
                return ubs
                    ? `Exibindo usuários da UBS ${ubs.nome}`
                    : 'Exibindo usuários da UBS selecionada';
            }
            return 'Exibindo todos os usuários cadastrados no sistema';
        }
        return '';
    }, [tipoUsuario, escolaId, ubsId, isAdmin, filtroEscola, filtroUbs, listaEscolas, listaUbs]);

    if (isComum) {
        return (
            <div>
                <p className="app__title">Acesso restrito</p>
                <p>Você não tem permissão para acessar esta área.</p>
            </div>
        );
    }

    return (
        <>
            <p className="app__title">Gerenciar Usuários</p>
            {subtituloContexto && <p className='admin__usuario__subtitulo'>{subtituloContexto}</p>}
            <div className="admin__grupo-filtros">
                <div className="app__combobox-group">
                    <label>Tipo</label>
                    <select
                        className="app__select"
                        value={filtroTipo}
                        onChange={(e) => setFiltroTipo(e.target.value)}
                    >
                        <option value="">Sem filtro</option>
                        {isAdmin && <option value={TIPO_USUARIO.ADMIN}>Administrador</option>}
                        <option value={TIPO_USUARIO.ESCOLA}>Escola</option>
                        <option value={TIPO_USUARIO.UBS}>UBS</option>
                        <option value={TIPO_USUARIO.COMUM}>Comum</option>
                    </select>
                </div>
                {isAdmin && (
                    <div className="app__combobox-group">
                        <label>Escola</label>
                        <select
                            className="app__select"
                            value={filtroEscola}
                            onChange={(e) => setFiltroEscola(e.target.value)}
                        >
                            <option value="">Sem filtro</option>
                            {listaEscolas.map((escola) => (
                                <option key={escola.id} value={escola.id}>
                                    {escola.nome}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
                {isAdmin && (
                    <div className="app__combobox-group">
                        <label>UBS</label>
                        <select
                            className="app__select"
                            value={filtroUbs}
                            onChange={(e) => setFiltroUbs(e.target.value)}
                        >
                            <option value="">Sem filtro</option>
                            {listaUbs.map((ubs) => (
                                <option key={ubs.id} value={ubs.id}>
                                    {ubs.nome}
                                </option>
                            ))}
                        </select>
                    </div>
                )}
            </div>
            <div className="app__search-bar">
                <input
                    type="text"
                    placeholder="Digite aqui para pesquisar um usuário"
                    value={termoBusca}
                    onChange={(e) => setTermoBusca(e.target.value)}
                />
                <IconePesquisa />
            </div>
            <div className="app__search-list">
                {carregando && (
                    <p className="admin__escola_ubs__vazio">Carregando usuários...</p>
                )}
                {!carregando && erroCarregar && (
                    <AvisoErro
                        explicacao={erroCarregar}
                        onTentarNovamente={() => setTentativa((t) => t + 1)}
                        emFundoBranco
                    />
                )}
                {!carregando && !erroCarregar && usuariosFiltrados.length === 0 && (
                    <p className="admin__escola_ubs__vazio">Nenhum usuário encontrado.</p>
                )}
                {!carregando && usuariosFiltrados.map((user, indice) => (
                    <button
                        key={user.id}
                        className="admin__usuario__tabela__line"
                        style={{ '--i': indice }}
                        onClick={() => onSelecionarUsuario && onSelecionarUsuario(user)}
                    >
                        <p className="admin__usuario__tabela__line__nome">{user.nome}</p>
                        <p className="admin__usuario__tabela__line__email">{user.email}</p>
                        <p className="admin__usuario__tabela__line__info">
                            {user.tipoUsuario}
                        </p>
                    </button>
                ))}
            </div>
            <div className="app__footer">
                <button
                    type="button"
                    className="app__buttonMain"
                    onClick={onCriarUsuario}
                >
                    <p>Criar novo usuário</p>
                </button>
            </div>
        </>
    );
}