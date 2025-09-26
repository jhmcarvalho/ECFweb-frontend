// Serviço para busca de CNPJ com múltiplas APIs
export interface CNPJData {
  cnpj: string;
  razao_social: string;
  nome_fantasia?: string;
  logradouro: string;
  numero: string;
  complemento?: string;
  bairro: string;
  municipio: string;
  uf: string;
  cep: string;
  telefone?: string;
  email?: string;
  situacao?: string;
  data_situacao?: string;
  capital_social?: string;
  porte?: string;
  natureza_juridica?: string;
}

// API 1: ReceitaWS
const fetchReceitaWS = async (cnpj: string): Promise<CNPJData | null> => {
  try {
    const response = await fetch(`https://receitaws.com.br/v1/cnpj/${cnpj}`);
    const data = await response.json();
    
    if (data.status === 'ERROR') {
      return null;
    }
    
    return {
      cnpj: data.cnpj,
      razao_social: data.nome,
      nome_fantasia: data.fantasia,
      logradouro: data.logradouro,
      numero: data.numero,
      complemento: data.complemento,
      bairro: data.bairro,
      municipio: data.municipio,
      uf: data.uf,
      cep: data.cep,
      telefone: data.telefone,
      email: data.email,
      situacao: data.situacao,
      data_situacao: data.data_situacao,
      capital_social: data.capital_social,
      porte: data.porte,
      natureza_juridica: data.natureza_juridica
    };
  } catch (error) {
    return null;
  }
};

// API 2: BrasilAPI
const fetchBrasilAPICNPJ = async (cnpj: string): Promise<CNPJData | null> => {
  try {
    const response = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`);
    const data = await response.json();
    
    if (data.type === 'service_error') {
      return null;
    }
    
    return {
      cnpj: data.cnpj,
      razao_social: data.razao_social,
      nome_fantasia: data.nome_fantasia,
      logradouro: data.descricao_tipo_logradouro + ' ' + data.logradouro,
      numero: data.numero,
      complemento: data.complemento,
      bairro: data.bairro,
      municipio: data.municipio,
      uf: data.uf,
      cep: data.cep,
      telefone: data.ddd_telefone_1,
      email: data.email,
      situacao: data.descricao_situacao_cadastral,
      data_situacao: data.data_situacao_cadastral,
      capital_social: data.capital_social,
      porte: data.porte,
      natureza_juridica: data.natureza_juridica
    };
  } catch (error) {
    return null;
  }
};

// Função principal que tenta todas as APIs
export const fetchCNPJ = async (cnpj: string): Promise<CNPJData | null> => {
  // Remove caracteres não numéricos
  const cleanCNPJ = cnpj.replace(/\D/g, '');
  
  if (cleanCNPJ.length !== 14) {
    throw new Error('CNPJ deve ter 14 dígitos');
  }
  
  // Tenta ReceitaWS primeiro
  let result = await fetchReceitaWS(cleanCNPJ);
  if (result) {
    return result;
  }
  
  // Tenta BrasilAPI
  result = await fetchBrasilAPICNPJ(cleanCNPJ);
  if (result) {
    return result;
  }
  
  return null;
};
