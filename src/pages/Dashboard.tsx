import { useQuery } from '@tanstack/react-query'
import { 
  Package, 
  Users, 
  ShoppingCart, 
  TrendingUp,
  AlertTriangle,
  DollarSign
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatCurrency } from '@/lib/utils'
import { api } from '@/lib/api'

export function Dashboard() {
  const { data: metrics, isLoading } = useQuery({
    queryKey: ['dashboard-metrics'],
    queryFn: () => api.get('/dashboard/metrics').then(res => res.data),
  })

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">
            Visão geral do seu sistema ERP
          </p>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                <div className="h-4 w-4 bg-muted animate-pulse rounded" />
              </CardHeader>
              <CardContent>
                <div className="h-8 w-16 bg-muted animate-pulse rounded mb-1" />
                <div className="h-3 w-24 bg-muted animate-pulse rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  const stats = [
    {
      title: 'Total de Produtos',
      value: metrics?.metrics.totalProducts || 0,
      icon: Package,
      description: 'Produtos cadastrados',
    },
    {
      title: 'Total de Contatos',
      value: metrics?.metrics.totalContacts || 0,
      icon: Users,
      description: 'Clientes e fornecedores',
    },
    {
      title: 'Vendas do Mês',
      value: formatCurrency(metrics?.metrics.monthlySales || 0),
      icon: DollarSign,
      description: 'Receita mensal',
    },
    {
      title: 'Estoque Baixo',
      value: metrics?.metrics.lowStockProducts || 0,
      icon: AlertTriangle,
      description: 'Produtos com estoque baixo',
      variant: 'destructive' as const,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Visão geral do seu sistema ERP
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {stat.title}
                </CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${
                  stat.variant === 'destructive' ? 'text-destructive' : ''
                }`}>
                  {stat.value}
                </div>
                <p className="text-xs text-muted-foreground">
                  {stat.description}
                </p>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts Section */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Sales Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Vendas dos Últimos 7 Dias</CardTitle>
            <CardDescription>
              Receita diária das vendas
            </CardDescription>
          </CardHeader>
          <CardContent>
            {metrics?.charts.salesByDay && metrics.charts.salesByDay.length > 0 ? (
              <div className="space-y-2">
                {metrics.charts.salesByDay.map((day: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {new Date(day.date).toLocaleDateString('pt-BR', { 
                        day: '2-digit', 
                        month: '2-digit' 
                      })}
                    </span>
                    <span className="font-medium">
                      {formatCurrency(day.total)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nenhuma venda nos últimos 7 dias
              </p>
            )}
          </CardContent>
        </Card>

        {/* Top Products */}
        <Card>
          <CardHeader>
            <CardTitle>Produtos Mais Vendidos</CardTitle>
            <CardDescription>
              Top 5 produtos do mês
            </CardDescription>
          </CardHeader>
          <CardContent>
            {metrics?.charts.topProducts && metrics.charts.topProducts.length > 0 ? (
              <div className="space-y-2">
                {metrics.charts.topProducts.map((product: any, index: number) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{product.product.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {product.product.internal_code}
                      </p>
                    </div>
                    <span className="text-sm font-medium">
                      {product.totalQuantity} vendidos
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                Nenhuma venda este mês
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Products */}
      {metrics?.lowStockProducts && metrics.lowStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" />
              Produtos com Estoque Baixo
            </CardTitle>
            <CardDescription>
              Produtos com menos de 10 unidades em estoque
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {metrics.lowStockProducts.map((product: any) => (
                <div key={product.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium">{product.products.description}</p>
                    <p className="text-sm text-muted-foreground">
                      Código: {product.products.internal_code}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-destructive">
                      {product.quantity} unidades
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
