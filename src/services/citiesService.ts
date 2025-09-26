// Serviço para busca de cidades brasileiras
export interface City {
  id: number;
  nome: string;
  uf: string;
  codigo_ibge: string;
}

// Cache de cidades para evitar muitas requisições
let citiesCache: City[] | null = null;

// Lista estática das principais cidades brasileiras (fallback)
const majorCities: City[] = [
  { id: 3550308, nome: "São Paulo", uf: "SP", codigo_ibge: "3550308" },
  { id: 3304557, nome: "Rio de Janeiro", uf: "RJ", codigo_ibge: "3304557" },
  { id: 2927408, nome: "Salvador", uf: "BA", codigo_ibge: "2927408" },
  { id: 2304400, nome: "Fortaleza", uf: "CE", codigo_ibge: "2304400" },
  { id: 1302603, nome: "Manaus", uf: "AM", codigo_ibge: "1302603" },
  { id: 3106200, nome: "Belo Horizonte", uf: "MG", codigo_ibge: "3106200" },
  { id: 4106902, nome: "Curitiba", uf: "PR", codigo_ibge: "4106902" },
  { id: 5208707, nome: "Goiânia", uf: "GO", codigo_ibge: "5208707" },
  { id: 4314902, nome: "Porto Alegre", uf: "RS", codigo_ibge: "4314902" },
  { id: 2611606, nome: "Recife", uf: "PE", codigo_ibge: "2611606" },
  { id: 1501402, nome: "Belém", uf: "PA", codigo_ibge: "1501402" },
  { id: 2507507, nome: "João Pessoa", uf: "PB", codigo_ibge: "2507507" },
  { id: 2408102, nome: "Natal", uf: "RN", codigo_ibge: "2408102" },
  { id: 2800308, nome: "Aracaju", uf: "SE", codigo_ibge: "2800308" },
  { id: 2704302, nome: "Maceió", uf: "AL", codigo_ibge: "2704302" },
  { id: 2111300, nome: "São Luís", uf: "MA", codigo_ibge: "2111300" },
  { id: 2211001, nome: "Teresina", uf: "PI", codigo_ibge: "2211001" },
  { id: 5002704, nome: "Campo Grande", uf: "MS", codigo_ibge: "5002704" },
  { id: 5103403, nome: "Cuiabá", uf: "MT", codigo_ibge: "5103403" },
  { id: 1200401, nome: "Rio Branco", uf: "AC", codigo_ibge: "1200401" },
  { id: 1100205, nome: "Porto Velho", uf: "RO", codigo_ibge: "1100205" },
  { id: 1400100, nome: "Boa Vista", uf: "RR", codigo_ibge: "1400100" },
  { id: 1600303, nome: "Macapá", uf: "AP", codigo_ibge: "1600303" },
  { id: 1721000, nome: "Palmas", uf: "TO", codigo_ibge: "1721000" },
  { id: 3205309, nome: "Vitória", uf: "ES", codigo_ibge: "3205309" },
  { id: 4205407, nome: "Florianópolis", uf: "SC", codigo_ibge: "4205407" },
  { id: 5300108, nome: "Brasília", uf: "DF", codigo_ibge: "5300108" }
];

// API 1: IBGE - Lista de municípios (versão simplificada)
const fetchIBGECities = async (): Promise<City[]> => {
  try {
    const response = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios');
    const data = await response.json();
    
    return data.map((city: any) => ({
      id: city.id,
      nome: city.nome,
      uf: city.microrregiao?.mesorregiao?.UF?.sigla || 'N/A',
      codigo_ibge: city.id.toString()
    }));
  } catch (error) {
    return [];
  }
};

// API 2: BrasilAPI - Lista de municípios (fallback)
const fetchBrasilAPICities = async (): Promise<City[]> => {
  try {
    const response = await fetch('https://brasilapi.com.br/api/ibge/municipios/v1');
    const data = await response.json();
    
    return data.map((city: any) => ({
      id: parseInt(city.codigo_ibge),
      nome: city.nome,
      uf: city.codigo_uf,
      codigo_ibge: city.codigo_ibge
    }));
  } catch (error) {
    return [];
  }
};

// Função principal para buscar todas as cidades
export const fetchAllCities = async (): Promise<City[]> => {
  if (citiesCache) {
    return citiesCache;
  }
  
  // Tenta IBGE primeiro
  let cities = await fetchIBGECities();
  
  // Se falhar, tenta BrasilAPI
  if (cities.length === 0) {
    cities = await fetchBrasilAPICities();
  }
  
  // Se ainda falhar, usa lista estática
  if (cities.length === 0) {
    cities = majorCities;
  }
  
  // Ordena por nome
  cities.sort((a, b) => a.nome.localeCompare(b.nome));
  
  // Cacheia o resultado
  citiesCache = cities;
  
  return cities;
};

// Função para buscar cidades por nome
export const searchCities = async (query: string): Promise<City[]> => {
  const cities = await fetchAllCities();
  
  if (!query || query.length < 2) {
    return cities.slice(0, 50); // Retorna as primeiras 50 cidades
  }
  
  const searchTerm = query.toLowerCase();
  return cities.filter(city => 
    city.nome.toLowerCase().includes(searchTerm) ||
    city.uf.toLowerCase().includes(searchTerm)
  ).slice(0, 50); // Limita a 50 resultados
};

// Função para buscar cidade por código IBGE
export const getCityByIBGE = async (codigoIBGE: string): Promise<City | null> => {
  const cities = await fetchAllCities();
  return cities.find(city => city.codigo_ibge === codigoIBGE) || null;
};
