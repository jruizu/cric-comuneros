import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTerritories, useDeleteTerritory } from '../hooks/useTerritories';
import { useAuth } from '../context/AuthContext';
import DataTable, { Column } from '../components/DataTable';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import { Territory } from '../types';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';

export default function Territories() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const deleteMutation = useDeleteTerritory();

  const params: Record<string, string | number> = { page, limit: 10 };
  if (search) params.search = search;

  const { data, isLoading } = useTerritories(params);

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success('Territorio eliminado correctamente');
        setDeleteTarget(null);
      },
      onError: (err: unknown) => {
        const error = err as { response?: { data?: { error?: string } } };
        toast.error(error.response?.data?.error || 'Error al eliminar el territorio');
        setDeleteTarget(null);
      },
    });
  };

  const columns: Column<Territory>[] = [
    { key: 'name', header: 'Nombre' },
    { key: 'description', header: 'Descripcion' },
    {
      key: 'createdAt',
      header: 'Creado',
      render: (t) => new Date(t.createdAt).toLocaleDateString('es-CO'),
    },
    {
      key: 'actions',
      header: '',
      render: (t) => (
        <div className="flex gap-1">
          {isAdmin && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); navigate(`/territories/${t.id}/edit`); }}
                className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                title="Editar"
              >
                <Pencil size={15} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); setDeleteTarget({ id: t.id, name: t.name }); }}
                className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Eliminar"
              >
                <Trash2 size={15} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Territorios</h1>
        <button
          onClick={() => navigate('/territories/new')}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Nuevo Territorio
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border">
        <div className="p-4 border-b border-gray-200">
          <div className="relative w-full max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nombre..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            />
          </div>
        </div>

        <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading} />

        {data && (
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Eliminar territorio"
        message={`Esta seguro de eliminar "${deleteTarget?.name}"? Esta accion no se puede deshacer.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
