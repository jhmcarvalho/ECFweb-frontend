import { useState } from 'react'
import { Edit, Trash2, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'

interface ProductTableProps {
  products: any[]
  onEdit: (product: any) => void
  onDelete: (id: string) => void
}

export function ProductTable({ products, onEdit, onDelete }: ProductTableProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentProducts = products.slice(startIndex, endIndex)
  const totalPages = Math.ceil(products.length / itemsPerPage)

  if (products.length === 0) {
    return (
      <div className="text-center py-12">
        <Package className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">Nenhum produto encontrado</h3>
        <p className="text-muted-foreground">
          Comece adicionando seu primeiro produto
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Desktop Table */}
      <div className="hidden md:block">
        <div className="rounded-md border">
          <table className="w-full">
            <thead>
              <tr className="border-b bg-muted/50">
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Código
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Descrição
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  NCM
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Preço de Venda
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Preço de Custo
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Margem
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Estoque
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {currentProducts.map((product) => (
                <tr key={product.id} className="border-b">
                  <td className="p-4 align-middle font-medium">
                    {product.internal_code}
                  </td>
                  <td className="p-4 align-middle">
                    {product.description}
                  </td>
                  <td className="p-4 align-middle">
                    {product.ncm}
                  </td>
                  <td className="p-4 align-middle">
                    {formatCurrency(product.sale_price)}
                  </td>
                  <td className="p-4 align-middle">
                    {formatCurrency(product.cost_price)}
                  </td>
                  <td className="p-4 align-middle">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      product.profit_margin > 0 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {product.profit_margin.toFixed(1)}%
                    </span>
                  </td>
                  <td className="p-4 align-middle">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      product.inventory?.quantity < 10
                        ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                        : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    }`}>
                      {product.inventory?.quantity || 0}
                    </span>
                  </td>
                  <td className="p-4 align-middle">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(product)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(product.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {currentProducts.map((product) => (
          <Card key={product.id}>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{product.description}</h3>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(product)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(product.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Código:</span>
                    <p className="font-medium">{product.internal_code}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">NCM:</span>
                    <p className="font-medium">{product.ncm}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Preço Venda:</span>
                    <p className="font-medium">{formatCurrency(product.sale_price)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Preço Custo:</span>
                    <p className="font-medium">{formatCurrency(product.cost_price)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Margem:</span>
                    <p className="font-medium">{product.profit_margin.toFixed(1)}%</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Estoque:</span>
                    <p className="font-medium">{product.inventory?.quantity || 0}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Mostrando {startIndex + 1} a {Math.min(endIndex, products.length)} de {products.length} produtos
          </p>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
            >
              Anterior
            </Button>
            <span className="text-sm">
              Página {currentPage} de {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
            >
              Próxima
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
