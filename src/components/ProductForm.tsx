import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { X, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { toast } from 'sonner'

const productSchema = z.object({
  internal_code: z.string().min(1, 'Código interno é obrigatório'),
  description: z.string().min(1, 'Descrição é obrigatória'),
  ncm: z.string().min(1, 'NCM é obrigatório'),
  sale_price: z.coerce.number().positive('Preço de venda deve ser positivo'),
  cost_price: z.coerce.number().positive('Preço de custo deve ser positivo'),
  quantity: z.coerce.number().int().min(0, 'Quantidade não pode ser negativa').optional().default(0),
})

type ProductFormData = z.infer<typeof productSchema>

interface ProductFormProps {
  product?: any
  onClose: () => void
  onSuccess: () => void
}

export function ProductForm({ product, onClose, onSuccess }: ProductFormProps) {
  const queryClient = useQueryClient()
  const isEditing = !!product

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      internal_code: product?.internal_code || '',
      description: product?.description || '',
      ncm: product?.ncm || '',
      sale_price: product?.sale_price || 0,
      cost_price: product?.cost_price || 0,
      quantity: product?.inventory?.quantity || 0,
    },
  })

  const watchedValues = watch(['sale_price', 'cost_price'])
  const profitMargin = watchedValues[0] && watchedValues[1] 
    ? ((watchedValues[0] - watchedValues[1]) / watchedValues[1] * 100)
    : 0

  const createMutation = useMutation({
    mutationFn: (data: ProductFormData) => api.post('/products', data),
    onSuccess: () => {
      toast.success('Produto criado com sucesso!')
      onSuccess()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Erro ao criar produto')
    },
  })

  const updateMutation = useMutation({
    mutationFn: (data: ProductFormData) => api.put(`/products/${product.id}`, data),
    onSuccess: () => {
      toast.success('Produto atualizado com sucesso!')
      onSuccess()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error?.message || 'Erro ao atualizar produto')
    },
  })

  const onSubmit = (data: ProductFormData) => {
    if (isEditing) {
      updateMutation.mutate(data)
    } else {
      createMutation.mutate(data)
    }
  }

  const isLoading = createMutation.isPending || updateMutation.isPending

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>
              {isEditing ? 'Editar Produto' : 'Novo Produto'}
            </CardTitle>
            <CardDescription>
              {isEditing 
                ? 'Atualize as informações do produto'
                : 'Adicione um novo produto ao catálogo'
              }
            </CardDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="internal_code">Código Interno *</Label>
                <Input
                  id="internal_code"
                  placeholder="Ex: PROD001"
                  {...register('internal_code')}
                  className={errors.internal_code ? 'border-destructive' : ''}
                />
                {errors.internal_code && (
                  <p className="text-sm text-destructive">{errors.internal_code.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="ncm">NCM *</Label>
                <Input
                  id="ncm"
                  placeholder="Ex: 12345678"
                  {...register('ncm')}
                  className={errors.ncm ? 'border-destructive' : ''}
                />
                {errors.ncm && (
                  <p className="text-sm text-destructive">{errors.ncm.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição *</Label>
              <Input
                id="description"
                placeholder="Descrição do produto"
                {...register('description')}
                className={errors.description ? 'border-destructive' : ''}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cost_price">Preço de Custo *</Label>
                <Input
                  id="cost_price"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  {...register('cost_price')}
                  className={errors.cost_price ? 'border-destructive' : ''}
                />
                {errors.cost_price && (
                  <p className="text-sm text-destructive">{errors.cost_price.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="sale_price">Preço de Venda *</Label>
                <Input
                  id="sale_price"
                  type="number"
                  step="0.01"
                  placeholder="0,00"
                  {...register('sale_price')}
                  className={errors.sale_price ? 'border-destructive' : ''}
                />
                {errors.sale_price && (
                  <p className="text-sm text-destructive">{errors.sale_price.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Margem de Lucro</Label>
                <div className="h-10 px-3 py-2 border rounded-md bg-muted flex items-center">
                  <span className={`text-sm font-medium ${
                    profitMargin > 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {profitMargin.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {!isEditing && (
              <div className="space-y-2">
                <Label htmlFor="quantity">Quantidade Inicial</Label>
                <Input
                  id="quantity"
                  type="number"
                  placeholder="0"
                  {...register('quantity')}
                  className={errors.quantity ? 'border-destructive' : ''}
                />
                {errors.quantity && (
                  <p className="text-sm text-destructive">{errors.quantity.message}</p>
                )}
              </div>
            )}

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
