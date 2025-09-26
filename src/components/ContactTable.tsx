import { useState } from 'react'
import { Edit, Trash2, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { formatCPFCNPJ, formatCEP } from '@/lib/utils'

interface ContactTableProps {
  contacts: any[]
  onEdit: (contact: any) => void
  onDelete: (id: string) => void
}

export function ContactTable({ contacts, onEdit, onDelete }: ContactTableProps) {
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10

  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const currentContacts = contacts.slice(startIndex, endIndex)
  const totalPages = Math.ceil(contacts.length / itemsPerPage)

  if (contacts.length === 0) {
    return (
      <div className="text-center py-12">
        <Users className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-semibold">Nenhum contato encontrado</h3>
        <p className="text-muted-foreground">
          Comece adicionando seu primeiro contato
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
                  CPF/CNPJ
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Nome/Razão Social
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Nome Fantasia
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Tipo
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Papel
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  CEP
                </th>
                <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {currentContacts.map((contact) => (
                <tr key={contact.id} className="border-b">
                  <td className="p-4 align-middle font-medium">
                    {formatCPFCNPJ(contact.cpf_cnpj)}
                  </td>
                  <td className="p-4 align-middle">
                    {contact.corporate_name}
                  </td>
                  <td className="p-4 align-middle">
                    {contact.trade_name}
                  </td>
                  <td className="p-4 align-middle">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      contact.type === 'PF'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                        : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                    }`}>
                      {contact.type}
                    </span>
                  </td>
                  <td className="p-4 align-middle">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      contact.role === 'client'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : contact.role === 'supplier'
                        ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                        : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
                    }`}>
                      {contact.role === 'client' ? 'Cliente' : 
                       contact.role === 'supplier' ? 'Fornecedor' : 'Ambos'}
                    </span>
                  </td>
                  <td className="p-4 align-middle">
                    {formatCEP(contact.zip_code)}
                  </td>
                  <td className="p-4 align-middle">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(contact)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(contact.id)}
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
        {currentContacts.map((contact) => (
          <Card key={contact.id}>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">{contact.corporate_name}</h3>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEdit(contact)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onDelete(contact.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">CPF/CNPJ:</span>
                    <p className="font-medium">{formatCPFCNPJ(contact.cpf_cnpj)}</p>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Nome Fantasia:</span>
                    <p className="font-medium">{contact.trade_name}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div>
                      <span className="text-muted-foreground">Tipo:</span>
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                        contact.type === 'PF'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                          : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                      }`}>
                        {contact.type}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Papel:</span>
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                        contact.role === 'client'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                          : contact.role === 'supplier'
                          ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                          : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200'
                      }`}>
                        {contact.role === 'client' ? 'Cliente' : 
                         contact.role === 'supplier' ? 'Fornecedor' : 'Ambos'}
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">CEP:</span>
                    <p className="font-medium">{formatCEP(contact.zip_code)}</p>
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
            Mostrando {startIndex + 1} a {Math.min(endIndex, contacts.length)} de {contacts.length} contatos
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
