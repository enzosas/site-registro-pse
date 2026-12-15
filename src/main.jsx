import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { TemaProvider } from './context/TemaContext.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { DadosProvider } from './context/DadosContext.jsx';
import { RegistroPSEProvider } from './context/RegistroPSEContext.jsx';
import { DialogoProvider } from './context/DialogoContext.jsx';

import './styles/variables.css';
import './styles/global.css';
import './styles/layout.css';
import './styles/buttons.css';
import './styles/outros.css';
import './styles/markdown.css';
import './styles/acessibilidade.css';
import './styles/animacoes.css';

createRoot(document.getElementById('root')).render(
	<StrictMode>
		<TemaProvider>
			<DialogoProvider>
			<AuthProvider>
				<DadosProvider>
					<RegistroPSEProvider>
						<App />
					</RegistroPSEProvider>
				</DadosProvider>
			</AuthProvider>
			</DialogoProvider>
		</TemaProvider>
	</StrictMode>
);