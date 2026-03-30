import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTerritory, useCreateTerritory, useUpdateTerritory } from '../hooks/useTerritories';
import toast from 'react-hot-toast';
import { Save, ArrowLeft, AlertCircle } from 'lucide-react';

const schema = z.object({
  name: z.string().min(2, 'Minimo 2 caracteres').max(100),
  description: z.string().max(500).optional().default(''),
});

type FormData = z.infer<typeof schema>;

export default function TerritoryForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const { data: territory } = useTerritory(id ?? '');
  const createMutation = useCreateTerritory();
  const updateMutation = useUpdateTerritory();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', description: '' },
  });

  useEffect(() => {
    if (territory && isEdit) {
      reset({ name: territory.name, description: territory.description });
    }
  }, [territory, isEdit, reset]);

  const onSubmit = async (data: FormData) => {
    setServerError('');
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: id!, ...data });
        toast.success('Territorio actualizado correctamente');
      } else {
        await createMutation.mutateAsync(data);
        toast.success('Territorio creado correctamente');
      }
      navigate('/territories');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string } } };
      setServerError(error.response?.data?.error || 'Error al guardar');
    }
  };

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {isEdit ? 'Editar Territorio' : 'Nuevo Territorio'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-sm border p-6 space-y-5">
        {serverError && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            <AlertCircle size={16} />
            {serverError}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nombre *</label>
          <input {...register('name')} className="input" />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Descripcion</label>
          <textarea {...register('description')} rows={3} className="input" />
          {errors.description && <p className="text-xs text-red-500 mt-1">{errors.description.message}</p>}
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
          >
            <Save size={16} />
            {isSubmitting ? 'Guardando...' : isEdit ? 'Actualizar' : 'Crear'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/territories')}
            className="flex items-center gap-2 px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft size={16} />
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}
