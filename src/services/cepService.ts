// Serviço para busca de CEP com múltiplas APIs
export interface CEPData {
  cep: string;
  logradouro: string;
  complemento?: string;
  bairro: string;
  localidade: string;
  uf: string;
  ibge?: string;
  gia?: string;
  ddd?: string;
  siafi?: string;
}

// API 1: ViaCEP
const fetchViaCEP = async (cep: string): Promise<CEPData | null> => {
  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
    const data = await response.json();
    
    if (data.erro) {
      return null;
    }
    
    return {
      cep: data.cep,
      logradouro: data.logradouro,
      complemento: data.complemento,
      bairro: data.bairro,
      localidade: data.localidade,
      uf: data.uf,
      ibge: data.ibge,
      gia: data.gia,
      ddd: data.ddd,
      siafi: data.siafi
    };
  } catch (error) {
    return null;
  }
};

// API 2: CEP.la
const fetchCEPLA = async (cep: string): Promise<CEPData | null> => {
  try {
    const response = await fetch(`https://cep.la/${cep}`);
    const data = await response.json();
    
    if (!data || data.length === 0) {
      return null;
    }
    
    const cepData = data[0];
    return {
      cep: cepData.cep,
      logradouro: cepData.address,
      bairro: cepData.district,
      localidade: cepData.city,
      uf: cepData.state
    };
  } catch (error) {
    return null;
  }
};

// API 3: BrasilAPI
const fetchBrasilAPI = async (cep: string): Promise<CEPData | null> => {
  try {
    const response = await fetch(`https://brasilapi.com.br/api/cep/v1/${cep}`);
    const data = await response.json();
    
    if (data.type === 'service_error') {
      return null;
    }
    
    return {
      cep: data.cep,
      logradouro: data.street,
      bairro: data.neighborhood,
      localidade: data.city,
      uf: data.state
    };
  } catch (error) {
    return null;
  }
};

// Função principal que tenta todas as APIs
export const fetchCEP = async (cep: string): Promise<CEPData | null> => {
  // Remove caracteres não numéricos
  const cleanCEP = cep.replace(/\D/g, '');
  
  if (cleanCEP.length !== 8) {
    throw new Error('CEP deve ter 8 dígitos');
  }
  
  // Tenta ViaCEP primeiro
  let result = await fetchViaCEP(cleanCEP);
  if (result) {
    return result;
  }
  
  // Tenta CEP.la
  result = await fetchCEPLA(cleanCEP);
  if (result) {
    return result;
  }
  
  // Tenta BrasilAPI
  result = await fetchBrasilAPI(cleanCEP);
  if (result) {
    return result;
  }
  
  return null;
};
