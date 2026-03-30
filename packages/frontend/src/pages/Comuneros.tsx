import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useComuneros, useDeleteComunero } from '../hooks/useComuneros';
import { useTerritories } from '../hooks/useTerritories';
import { useAuth } from '../context/AuthContext';
import DataTable, { Column } from '../components/DataTable';
import Pagination from '../components/Pagination';
import ConfirmDialog from '../components/ConfirmDialog';
import { Comunero } from '../types';
import { Plus, Search, Pencil, Trash2, Eye } from 'lucide-react';

export default function Comuneros() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [territoryId, setTerritoryId] = useState('');
  const [isActive, setIsActive] = useState('');
  const [sex, setSex] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const deleteMutation = useDeleteComunero();

  const params: Record<string, string | number> = { page, limit: 10 };
  if (search) params.search = search;
  if (territoryId) params.territoryId = territoryId;
  if (isActive) params.isActive = isActive;
  if (sex) params.sex = sex;

  const { data, isLoading } = useComuneros(params);
  const { data: territories } = useTerritories({ limit: 100 });

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => {
        toast.success('Comunero eliminado correctamente');
        setDeleteTarget(null);
      },
      onError: () => toast.error('Error al eliminar el comunero'),
    });
  };

  const columns: Column<Comunero>[] = [
    { key: 'documentNumber', header: 'Documento', render: (c) => `${c.documentType} - ${c.documentNumber}` },
    { key: 'fullName', header: 'Nombre Completo' },
    { key: 'age', header: 'Edad', render: (c) => `${c.age} a\u00f1os` },
    { key: 'sex', header: 'Sexo' },
    { key: 'territory', header: 'Territorio', render: (c) => c.territory?.name ?? '' },
    {
      key: 'isActive',
      header: 'Estado',
      render: (c) => (
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {c.isActive ? 'Activo' : 'Inactivo'}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      render: (c) => (
        <div className="flex gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/comuneros/${c.id}/edit`); }}
            className="p-1.5 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
            title={isAdmin ? 'Editar' : 'Ver'}
          >
            {isAdmin ? <Pencil size={15} /> : <Eye size={15} />}
          </button>
          {isAdmin && (
            <button
              onClick={(e) => { e.stopPropagation(); setDeleteTarget({ id: c.id, name: c.fullName }); }}
              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              title="Eliminar"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Comuneros</h1>
        <button
          onClick={() => navigate('/comuneros/new')}
          className="flex items-center gap-2 px-4 py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus size={16} />
          Nuevo Comunero
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border mb-6">
        <div className="p-4 border-b border-gray-200">
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nombre o documento..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              />
            </div>
            <select
              value={territoryId}
              onChange={(e) => { setTerritoryId(e.target.value); setPage(1); }}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            >
              <option value="">Todos los territorios</option>
              {territories?.data.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <select
              value={isActive}
              onChange={(e) => { setIsActive(e.target.value); setPage(1); }}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            >
              <option value="">Todos los estados</option>
              <option value="true">Activo</option>
              <option value="false">Inactivo</option>
            </select>
            <select
              value={sex}
              onChange={(e) => { setSex(e.target.value); setPage(1); }}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 outline-none"
            >
              <option value="">Todos los sexos</option>
              <option value="MASCULINO">Masculino</option>
              <option value="FEMENINO">Femenino</option>
            </select>
          </div>
        </div>

        <DataTable columns={columns} data={data?.data ?? []} isLoading={isLoading} />

        {data && (
          <Pagination page={data.page} totalPages={data.totalPages} total={data.total} onPageChange={setPage} />
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        title="Eliminar comunero"
        message={`Esta seguro de eliminar a ${deleteTarget?.name}? Esta accion no se puede deshacer.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
