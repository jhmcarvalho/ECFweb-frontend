import { useState, useEffect, useRef } from 'react'
import { Check, ChevronsUpDown, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { searchCities, City } from '@/services/citiesService'

interface CitySelectorProps {
  value?: number;
  onValueChange: (value: number) => void;
  error?: string;
  label?: string;
  placeholder?: string;
}

export function CitySelector({ 
  value, 
  onValueChange, 
  error, 
  label = "Cidade",
  placeholder = "Selecione uma cidade..."
}: CitySelectorProps) {
  const [open, setOpen] = useState(false)
  const [cities, setCities] = useState<City[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedCity, setSelectedCity] = useState<City | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Buscar cidades quando o componente monta
  useEffect(() => {
    const loadCities = async () => {
      setLoading(true)
      try {
        const citiesData = await searchCities('')
        setCities(citiesData)
      } catch (error) {
        console.error('Erro ao carregar cidades:', error)
      } finally {
        setLoading(false)
      }
    }

    loadCities()
  }, [])

  // Buscar cidades quando a query muda
  useEffect(() => {
    const searchCitiesData = async () => {
      if (searchQuery.length >= 2 || searchQuery.length === 0) {
        setLoading(true)
        try {
          const citiesData = await searchCities(searchQuery)
          setCities(citiesData)
        } catch (error) {
          console.error('Erro ao buscar cidades:', error)
        } finally {
          setLoading(false)
        }
      }
    }

    const timer = setTimeout(searchCitiesData, 300)
    return () => clearTimeout(timer)
  }, [searchQuery])

  // Encontrar cidade selecionada
  useEffect(() => {
    if (value && cities.length > 0) {
      const city = cities.find(c => c.id === value)
      if (city) {
        setSelectedCity(city)
      }
    }
  }, [value, cities])

  const handleSelect = (city: City) => {
    setSelectedCity(city)
    onValueChange(city.id)
    setOpen(false)
    setSearchQuery('')
  }

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn(
              "w-full justify-between",
              error && "border-destructive"
            )}
          >
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              {selectedCity ? (
                <span>{selectedCity.nome} - {selectedCity.uf}</span>
              ) : (
                <span className="text-muted-foreground">{placeholder}</span>
              )}
            </div>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput
              ref={inputRef}
              placeholder="Buscar cidade..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList>
              {loading ? (
                <CommandEmpty>Carregando cidades...</CommandEmpty>
              ) : cities.length === 0 ? (
                <CommandEmpty>Nenhuma cidade encontrada.</CommandEmpty>
              ) : (
                <CommandGroup>
                  {cities.map((city) => (
                    <CommandItem
                      key={city.id}
                      value={`${city.nome} ${city.uf}`}
                      onSelect={() => handleSelect(city)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedCity?.id === city.id ? "opacity-100" : "opacity-0"
                        )}
                      />
                      <div className="flex flex-col">
                        <span>{city.nome}</span>
                        <span className="text-xs text-muted-foreground">
                          {city.uf} - IBGE: {city.codigo_ibge}
                        </span>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}
    </div>
  )
}
