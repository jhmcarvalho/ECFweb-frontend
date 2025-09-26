import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Save, MapPin, Search, Building2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { toast } from 'sonner'
import { formatCPFCNPJ, formatCEP } from '@/lib/utils'
import { fetchCEP } from '@/services/cepService'
import { fetchCNPJ } from '@/services/cnpjService'
import { CitySelector } from '@/components/CitySelector'

const contactSchema = z.object({
  cpf_cnpj: z.string().min(1, 'CPF/CNPJ é obrigatório'),
  corporate_name: z.string().min(1, 'Razão social é obrigatória'),
  trade_name: z.string().min(1, 'Nome fantasia é obrigatório'),
  address: z.string().min(1, 'Endereço é obrigatório'),
  number: z.string().min(1, 'Número é obrigatório'),
  neighborhood: z.string().min(1, 'Bairro é obrigatório'),
  municipality_id: z.coerce.number().int().positive('Código do município inválido'),
  zip_code: z.string().min(1, 'CEP é obrigatório'),
  type: z.enum(['PF', 'PJ'], {
    errorMap: () => ({ message: 'Tipo deve ser PF ou PJ' })
  }),
  role: z.enum(['client', 'supplier', 'both'], {
    errorMap: () => ({ message: 'Papel deve ser client, supplier ou both' })
  }),
}).refine((data) => {
  const cleanCPFCNPJ = data.cpf_cnpj.replace(/\D/g, '')
  if (data.type === 'PF') {
    return cleanCPFCNPJ.length === 11
  } else {
    return cleanCPFCNPJ.length === 14
  }
}, {
  message: 'CPF deve ter 11 dígitos ou CNPJ deve ter 14 dígitos',
  path: ['cpf_cnpj']
})

type ContactFormData = z.infer<typeof contactSchema>

interface ContactFormProps {
  contact?: any
  onClose: () => void
  onSuccess: () => void
}

export function ContactForm({ contact, onClose, onSuccess }: ContactFormProps) {
  const queryClient = useQueryClient()
  const isEditing = !!contact
  const [isLoadingCEP, setIsLoadingCEP] = useState(false)
  const [isLoadingCNPJ, setIsLoadingCNPJ] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      cpf_cnpj: contact?.cpf_cnpj || '',
      corporate_name: contact?.corporate_name || '',
      trade_name: contact?.trade_name || '',
      address: contact?.address || '',
      number: contact?.number || '',
      neighborhood: contact?.neighborhood || '',
      municipality_id: contact?.municipality_id || 0,
      zip_code: contact?.zip_code || '',
      type: contact?.type || 'PF',
      role: contact?.role || 'client',
    },
  })

  const watchedType = watch('type')
  const watchedCEP = watch('zip_code')
  const watchedCPFCNPJ = watch('cpf_cnpj')

  // Limpar CPF/CNPJ quando mudar o tipo
  useEffect(() => {
    setValue('cpf_cnpj', '')
  }, [watchedType, setValue])

  // Buscar dados do CEP
  const fetchCEPData = async (cep: string) => {
    const cleanCEP = cep.replace(/\D/g, '')
    if (cleanCEP.length !== 8) return

    setIsLoadingCEP(true)
    try {
      const cepData = await fetchCEP(cleanCEP)
      
      if (cepData) {
        setValue('address', cepData.logradouro || '')
        setValue('neighborhood', cepData.bairro || '')
        // O código IBGE será usado para encontrar a cidade no CitySelector
        const ibgeCode = parseInt(cepData.ibge || '0') || 0
        setValue('municipality_id', ibgeCode)
        toast.success('Endereço preenchido automaticamente!')
      } else {
        toast.error('CEP não encontrado')
      }
    } catch (error) {
      console.error('Erro ao buscar CEP:', error)
      toast.error('Erro ao buscar CEP')
    } finally {
      setIsLoadingCEP(false)
    }
  }

  // Buscar dados do CNPJ
  const fetchCNPJData = async (cnpj: string) => {
    const cleanCNPJ = cnpj.replace(/\D/g, '')
    if (cleanCNPJ.length !== 14) return

    setIsLoadingCNPJ(true)
    try {
      const cnpjData = await fetchCNPJ(cleanCNPJ)
      
      if (cnpjData) {
        setValue('corporate_name', cnpjData.razao_social || '')
        setValue('trade_name', cnpjData.nome_fantasia || '')
        setValue('address', cnpjData.logradouro || '')
        setValue('number', cnpjData.numero || '')
        setValue('neighborhood', cnpjData.bairro || '')
        setValue('zip_code', cnpjData.cep || '')
        setValue('type', 'PJ')
        toast.success('Dados da empresa preenchidos automaticamente!')
      } else {
        toast.error('CNPJ não encontrado')
      }
    } catch (error) {
      console.error('Erro ao buscar CNPJ:', error)
      toast.error('Erro ao buscar CNPJ')
    } finally {
      setIsLoadingCNPJ(false)
    }
  }

  // Debounce para busca de CEP
  useEffect(() => {
    const timer = setTimeout(() => {
      if (watchedCEP && watchedCEP.replace(/\D/g, '').length === 8) {
        fetchCEPData(watchedCEP)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [watchedCEP])

  // Debounce para busca de CNPJ
  useEffect(() => {
    const timer = setTimeout(() => {
      if (watchedCPFCNPJ && watchedCPFCNPJ.replace(/\D/g, '').length === 14) {
        fetchCNPJData(watchedCPFCNPJ)
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [watchedCPFCNPJ])

  const createMutation = useMutation({
    mutationFn: (data: ContactFormData) => api.post('/contacts', data),
    onSuccess: () => {
      toast.success('Contato criado com sucesso!')
      onSuccess()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Erro ao criar contato')
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: ContactFormData) => api.put(`/contacts/${contact.id}`, data),
    onSuccess: () => {
      toast.success('Contato atualizado com sucesso!')
      onSuccess()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Erro ao atualizar contato')
    },
  })

  const onSubmit = (data: ContactFormData) => {
    if (isEditing) {
      updateMutation.mutate(data)
    } else {
      createMutation.mutate(data)
    }
  }

  const isLoading = createMutation.isPending || updateMutation.isPending

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>
              {isEditing ? 'Editar Contato' : 'Novo Contato'}
            </CardTitle>
            <CardDescription>
              {isEditing 
                ? 'Atualize as informações do contato'
                : 'Adicione um novo cliente ou fornecedor'
              }
            </CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Tipo e Papel */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Tipo *</Label>
                <Select value={watchedType} onValueChange={(value) => setValue('type', value as 'PF' | 'PJ')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o tipo" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PF">Pessoa Física</SelectItem>
                    <SelectItem value="PJ">Pessoa Jurídica</SelectItem>
                  </SelectContent>
                </Select>
                {errors.type && (
                  <p className="text-sm text-destructive">{errors.type.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Papel *</Label>
                <Select value={watch('role')} onValueChange={(value) => setValue('role', value as 'client' | 'supplier' | 'both')}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione o papel" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="client">Cliente</SelectItem>
                    <SelectItem value="supplier">Fornecedor</SelectItem>
                    <SelectItem value="both">Cliente e Fornecedor</SelectItem>
                  </SelectContent>
                </Select>
                {errors.role && (
                  <p className="text-sm text-destructive">{errors.role.message}</p>
                )}
              </div>
            </div>

            {/* CPF/CNPJ */}
            <div className="space-y-2">
              <Label htmlFor="cpf_cnpj">
                {watchedType === 'PF' ? 'CPF' : 'CNPJ'} *
              </Label>
              <div className="flex gap-2">
                <Input
                  id="cpf_cnpj"
                  placeholder={watchedType === 'PF' ? '000.000.000-00' : '00.000.000/0000-00'}
                  {...register('cpf_cnpj')}
                  className={errors.cpf_cnpj ? 'border-destructive' : ''}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '')
                    let formatted = value
                    
                    if (watchedType === 'PF') {
                      // CPF: máximo 11 dígitos
                      const limitedValue = value.slice(0, 11)
                      formatted = limitedValue.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')
                    } else {
                      // CNPJ: máximo 14 dígitos
                      const limitedValue = value.slice(0, 14)
                      formatted = limitedValue.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5')
                    }
                    setValue('cpf_cnpj', formatted)
                  }}
                />
                {watchedType === 'PJ' && (
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={() => {
                      const cnpj = watch('cpf_cnpj')
                      if (cnpj.replace(/\D/g, '').length === 14) {
                        fetchCNPJData(cnpj)
                      } else {
                        toast.error('CNPJ deve ter 14 dígitos')
                      }
                    }}
                    disabled={isLoadingCNPJ}
                  >
                    <Building2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {isLoadingCNPJ && (
                <p className="text-xs text-muted-foreground">Buscando dados do CNPJ...</p>
              )}
              {errors.cpf_cnpj && (
                <p className="text-sm text-destructive">{errors.cpf_cnpj.message}</p>
              )}
            </div>

            {/* Nome/Razão Social */}
            <div className="space-y-2">
              <Label htmlFor="corporate_name">
                {watchedType === 'PF' ? 'Nome Completo' : 'Razão Social'} *
              </Label>
              <Input
                id="corporate_name"
                placeholder={watchedType === 'PF' ? 'Nome completo' : 'Razão social'}
                {...register('corporate_name')}
                className={errors.corporate_name ? 'border-destructive' : ''}
              />
              {errors.corporate_name && (
                <p className="text-sm text-destructive">{errors.corporate_name.message}</p>
              )}
            </div>

            {/* Nome Fantasia */}
            <div className="space-y-2">
              <Label htmlFor="trade_name">Nome Fantasia *</Label>
              <Input
                id="trade_name"
                placeholder="Nome fantasia ou apelido"
                {...register('trade_name')}
                className={errors.trade_name ? 'border-destructive' : ''}
              />
              {errors.trade_name && (
                <p className="text-sm text-destructive">{errors.trade_name.message}</p>
              )}
            </div>

            {/* Endereço */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <h3 className="text-lg font-semibold">Endereço</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="zip_code">CEP *</Label>
                  <div className="flex gap-2">
                    <Input
                      id="zip_code"
                      placeholder="00000-000"
                      maxLength={9}
                      {...register('zip_code')}
                      className={errors.zip_code ? 'border-destructive' : ''}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, '')
                        const formatted = value.replace(/(\d{5})(\d{3})/, '$1-$2')
                        setValue('zip_code', formatted)
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        const cep = watch('zip_code')
                        if (cep.replace(/\D/g, '').length === 8) {
                          fetchCEPData(cep)
                        } else {
                          toast.error('CEP deve ter 8 dígitos')
                        }
                      }}
                      disabled={isLoadingCEP}
                    >
                      <Search className="h-4 w-4" />
                    </Button>
                  </div>
                  {isLoadingCEP && (
                    <p className="text-xs text-muted-foreground">Buscando dados do CEP...</p>
                  )}
                  {errors.zip_code && (
                    <p className="text-sm text-destructive">{errors.zip_code.message}</p>
                  )}
                </div>

                <div className="md:col-span-2 space-y-2">
                  <Label htmlFor="address">Endereço *</Label>
                  <Input
                    id="address"
                    placeholder="Rua, Avenida, etc."
                    {...register('address')}
                    className={errors.address ? 'border-destructive' : ''}
                  />
                  {errors.address && (
                    <p className="text-sm text-destructive">{errors.address.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="number">Número *</Label>
                  <Input
                    id="number"
                    placeholder="123"
                    {...register('number')}
                    className={errors.number ? 'border-destructive' : ''}
                  />
                  {errors.number && (
                    <p className="text-sm text-destructive">{errors.number.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="neighborhood">Bairro *</Label>
                  <Input
                    id="neighborhood"
                    placeholder="Nome do bairro"
                    {...register('neighborhood')}
                    className={errors.neighborhood ? 'border-destructive' : ''}
                  />
                  {errors.neighborhood && (
                    <p className="text-sm text-destructive">{errors.neighborhood.message}</p>
                  )}
                </div>
              </div>

              <CitySelector
                value={watch('municipality_id')}
                onValueChange={(value) => setValue('municipality_id', value)}
                error={errors.municipality_id?.message}
                label="Cidade *"
                placeholder="Selecione uma cidade..."
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                <Save className="mr-2 h-4 w-4" />
                {isLoading ? 'Salvando...' : (isEditing ? 'Atualizar' : 'Criar')}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
