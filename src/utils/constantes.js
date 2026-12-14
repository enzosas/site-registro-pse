export const EIXOS_ID = {
	SAUDE_AMBIENTAL: 1,
	ATIVIDADE_FISICA: 2,
	ANTROPOMETRIA: 3,
	CULTURA_PAZ: 4,
	PREVENCAO_VIOLENCIAS: 5,
	DOENCAS_NEGLIGENCIADAS: 6,
	VACINACAO: 7,
	SAUDE_SEXUAL: 8,
	PREVENCAO_DROGAS: 9,
	SAUDE_BUCAL: 10,
	SAUDE_AUDITIVA: 11,
	SAUDE_OCULAR: 12,
	PREVENCAO_COVID: 13,
	HIGIENE_PESSOAL: 14,
	TEMATICA_LOCAL: 15,
};

// Eixos que pedem coleta por aluno e o que é coletado em cada um
// (a pessoa pode desligar a coleta quando a ação foi só educativa)
export const COLETA_POR_EIXO = Object.freeze({
	[EIXOS_ID.ANTROPOMETRIA]: 'peso e altura',
	[EIXOS_ID.VACINACAO]: 'situação vacinal',
	[EIXOS_ID.SAUDE_AUDITIVA]: 'saúde auditiva (normal ou alterada)',
	[EIXOS_ID.SAUDE_OCULAR]: 'saúde ocular (normal ou alterada)',
});

// Exemplos de atividades mostrados no card de cada eixo (ajudam a entender os nomes técnicos)
export const EXEMPLOS_EIXOS = Object.freeze({
	[EIXOS_ID.SAUDE_AMBIENTAL]: 'caça a focos de água parada na escola',
	[EIXOS_ID.ATIVIDADE_FISICA]: 'brincadeiras, gincana, alongamento',
	[EIXOS_ID.ANTROPOMETRIA]: 'pesar e medir os alunos, conversa sobre lanches',
	[EIXOS_ID.CULTURA_PAZ]: 'roda de conversa sobre bullying e respeito',
	[EIXOS_ID.PREVENCAO_VIOLENCIAS]: 'segurança no trânsito, como pedir ajuda',
	[EIXOS_ID.DOENCAS_NEGLIGENCIADAS]: 'orientação sobre verminoses, hanseníase, tuberculose',
	[EIXOS_ID.VACINACAO]: 'conferir a caderneta de vacinação',
	[EIXOS_ID.SAUDE_SEXUAL]: 'mudanças do corpo, prevenção de IST',
	[EIXOS_ID.PREVENCAO_DROGAS]: 'conversa sobre cigarro eletrônico e álcool',
	[EIXOS_ID.SAUDE_BUCAL]: 'escovação supervisionada, flúor',
	[EIXOS_ID.SAUDE_AUDITIVA]: 'triagem auditiva, cuidado com fones',
	[EIXOS_ID.SAUDE_OCULAR]: 'teste de visão com a tabela de letras',
	[EIXOS_ID.PREVENCAO_COVID]: 'lavagem das mãos, etiqueta respiratória',
	[EIXOS_ID.HIGIENE_PESSOAL]: 'lavagem das mãos, banho, piolho',
	[EIXOS_ID.TEMATICA_LOCAL]: 'tema definido pela escola ou UBS',
});

export const EIXOS_TEMATICOS = [
	{ id: EIXOS_ID.SAUDE_AMBIENTAL, label: "1. Saúde ambiental (ações de combate ao mosquito Aedes aegypti)" },
	{ id: EIXOS_ID.ATIVIDADE_FISICA, label: "2. Promoção da atividade física (práticas corporais)" },
	{ id: EIXOS_ID.ANTROPOMETRIA, label: "3. Alimentação saudável e prevenção da obesidade (antropometria)" },
	{ id: EIXOS_ID.CULTURA_PAZ, label: "4. Promoção da cultura de paz e direitos humanos" },
	{ id: EIXOS_ID.PREVENCAO_VIOLENCIAS, label: "5. Prevenção das violências e dos acidentes" },
	{ id: EIXOS_ID.DOENCAS_NEGLIGENCIADAS, label: "6. Prevenção de doenças negligenciadas" },
	{ id: EIXOS_ID.VACINACAO, label: "7. Verificação da situação vacinal" },
	{ id: EIXOS_ID.SAUDE_SEXUAL, label: "8. Saúde sexual e reprodutiva e prevenção do HIV/IST" },
	{ id: EIXOS_ID.PREVENCAO_DROGAS, label: "9. Prevenção ao uso de álcool, tabaco e outras drogas" },
	{ id: EIXOS_ID.SAUDE_BUCAL, label: "10. Saúde bucal (aplicação tópica de flúor/ escovação supervisionada)" },
	{ id: EIXOS_ID.SAUDE_AUDITIVA, label: "11. Saúde auditiva" },
	{ id: EIXOS_ID.SAUDE_OCULAR, label: "12. Saúde ocular" },
	{ id: EIXOS_ID.PREVENCAO_COVID, label: "13. Prevenção à covid-19" },
	{ id: EIXOS_ID.HIGIENE_PESSOAL, label: "14. Cuidados com higiene pessoal" },
	{ id: EIXOS_ID.TEMATICA_LOCAL, label: "15. Temática Local" }
];

export const OPCOES_VACINACAO = {
	POSITIVO: {
		valor: 'completo',
		label: 'Completo',
	},
	NEGATIVO: {
		valor: 'incompleto',
		label: 'Incompleto',
	},
	NAO_APRESENTADA: {
		valor: 'nao_apresentada',
		label: 'Caderneta não apresentada',
	},
};

export const OPCOES_SAUDE_AUDITIVA = {
	POSITIVO: {
		valor: 'normal',
		label: 'Normal',
	},
	NEGATIVO: {
		valor: 'alterada',
		label: 'Alterada',
	}
}

export const OPCOES_SAUDE_OCULAR = {
	POSITIVO: {
		valor: 'normal',
		label: 'Normal',
	},
	NEGATIVO: {
		valor: 'alterada',
		label: 'Alterada',
	}
}

export const TELAS = Object.freeze({
	INICIAL: 'INICIAL',
	AJUDA: 'AJUDA',
	ADMIN: 'ADMIN',
	LOGIN: 'LOGIN',
	ESQUECI_SENHA: 'ESQUECI_SENHA',
	REDEFINIR_SENHA: 'REDEFINIR_SENHA',
	ADD_ESCOLA: 'ADD_ESCOLA',
	ADD_ALUNO: 'ADD_ALUNO',
	CADASTRO_MANUAL: 'CADASTRO_MANUAL',
	RESUMO: 'RESUMO',
	ETAPAS: 'ETAPAS',
});

export const TELAS_GESTAO = Object.freeze({
    PAINEL_INICIAL: 'PAINEL_INICIAL',
    PAINEL_USUARIOS: 'PAINEL_USUARIOS',
    PAINEL_CRIAR_USUARIO: 'PAINEL_CRIAR_USUARIO',
    PAINEL_DETALHES_USUARIO: 'PAINEL_DETALHES_USUARIO',
    PAINEL_REGISTROS: 'PAINEL_REGISTROS',
    PAINEL_DETALHES_REGISTRO: 'PAINEL_DETALHES_REGISTRO',
    PAINEL_ESCOLAUBS: 'PAINEL_ESCOLAUBS',
    PAINEL_CRIAR_UBS: 'PAINEL_CRIAR_UBS',
    PAINEL_REMOVER_UBS: 'PAINEL_REMOVER_UBS',
    PAINEL_EDITAR_ESCOLAUBS: 'PAINEL_EDITAR_ESCOLAUBS',
    PAINEL_ATUALIZAR_TURMAS: 'PAINEL_ATUALIZAR_TURMAS',
    PAINEL_AJUDA: 'PAINEL_AJUDA',
});

export const ETAPAS = {
	DATA: 'DATA',
	PROFISSIONAIS: 'PROFISSIONAIS',
	ESCOLA: 'ESCOLA',
	TURMA: 'TURMA',
	EIXOS: 'EIXOS',
	PRESENCA: 'PRESENCA',
	COLETA: 'COLETA',
	CONCLUSAO: 'CONCLUSAO',
};

export const TIPO_USUARIO = Object.freeze({
	ADMIN: 'admin',
	ESCOLA: 'escola',
	UBS: 'ubs',
	COMUM: 'comum',
});

export const TURNOS = Object.freeze({
	MANHA: 'Manhã',
	TARDE: 'Tarde',
	NOITE: 'Noite',
});

export const LISTA_TURNOS = Object.freeze([
	TURNOS.MANHA,
	TURNOS.TARDE,
	TURNOS.NOITE,
]);