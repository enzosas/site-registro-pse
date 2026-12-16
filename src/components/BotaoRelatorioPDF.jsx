import { useMemo, useState } from 'react';
import { BlobProvider } from '@react-pdf/renderer';
import { RelatorioPDF } from './RelatorioPDF';
import { AvisoErro } from './AvisoErro';
import { erroLocal } from '../utils/mensagensErro';

// Botão "Gerar Relatório em PDF" do detalhe do registro.
// Fica num arquivo próprio para ser carregado só quando um registro é aberto: o gerador
// de PDF é a parte mais pesada do app e não precisa ser baixada ao abrir o site.
export default function BotaoRelatorioPDF({ dados, nomeArquivo }) {
    // muda a cada "Tentar de novo" para gerar o PDF outra vez
    const [tentativa, setTentativa] = useState(0);

    // O documento só é recriado quando o conteúdo muda. Sem isso, qualquer redesenho da
    // tela (animação, aviso, lançamento no MV) gerava o PDF de novo e o botão piscava
    const chave = JSON.stringify(dados);
    const documento = useMemo(() => <RelatorioPDF dados={JSON.parse(chave)} />, [chave]);

    return (
        <BlobProvider key={tentativa} document={documento}>
            {({ url, loading, error }) =>
                error ? (
                    <AvisoErro
                        explicacao={erroLocal({
                            oQue: 'Não foi possível gerar o relatório em PDF.',
                            porque: 'O aparelho não conseguiu montar o arquivo (pode faltar memória ou o registro ter algum dado inesperado).',
                            oQueFazer: 'Toque em "Tentar de novo". Se continuar, feche outros aplicativos ou tente em outro aparelho.',
                            codigo: 'PDF',
                        })}
                        onTentarNovamente={() => setTentativa((t) => t + 1)}
                        emFundoBranco
                    />
                ) : (
                    <a
                        href={loading ? undefined : url}
                        download={nomeArquivo}
                        className="app__buttonMain"
                        style={{ textDecoration: 'none' }}
                        aria-disabled={loading}
                    >
                        <p>{loading ? 'Gerando PDF...' : 'Gerar Relatório em PDF'}</p>
                    </a>
                )
            }
        </BlobProvider>
    );
}
