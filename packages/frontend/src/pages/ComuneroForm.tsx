import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useComunero, useCreateComunero, useUpdateComunero } from '../hooks/useComuneros';
import { useTerritories } from '../hooks/useTerritories';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Save, ArrowLeft, AlertCircle } from 'lucide-react';

const onlyLetters = /^[A-Za-z\u00C0-\u00FF\u00D1\u00F1\s]+$/;
const onlyDigits = /^\d+$/;
const phoneRegex = /^[0-9+\-\s()]*$/;

const schema = z.object({
  documentType: z.string().min(1, 'Requerido'),
  documentNumber: z.string().min(3, 'Minimo 3 caracteres').max(20).regex(onlyDigits, 'Solo digitos'),
  firstName: z.string().min(2, 'Minimo 2 caracteres').max(50).regex(onlyLetters, 'Solo letras'),
  secondName: z.string().max(50).regex(onlyLetters, 'Solo letras').optional().or(z.literal('')).default(''),
  firstLastName: z.string().min(2, 'Minimo 2 caracteres').max(50).regex(onlyLetters, 'Solo letras'),
  secondLastName: z.string().max(50).regex(onlyLetters, 'Solo letras').optional().or(z.literal('')).default(''),
  birthDate: z.string().min(1, 'Requerido').refine((val) => new Date(val) <= new Date(), { message: 'La fecha no puede ser futura' }),
  sex: z.string().min(1, 'Requerido'),
  phone: z.string().max(20).regex(phoneRegex, 'Formato invalido').optional().or(z.literal('')).default(''),
  email: z.string().email('Email invalido').optional().or(z.literal('')).default(''),
  isActive: z.boolean().default(true),
  territoryId: z.string().uuid('Seleccione un territorio'),
});

type FormData = z.infer<typeof schema>;

const documentTypes = [
  'CEDULA CIUDADANIA',
  'TARJETA IDENTIDAD',
  'REGISTRO CIVIL',
  'CEDULA EXTRANJERIA',
  'PASAPORTE',
];

export default function ComuneroForm() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const [serverError, setServerError] = useState('');

  const { data: comunero } = useComunero(id ?? '');
  const { data: territories } = useTerritories({ limit: 100 });
  const createMutation = useCreateComunero();
  const updateMutation = useUpdateComunero();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      documentType: 'CEDULA CIUDADANIA',
      isActive: true,
      secondName: '',
      secondLastName: '',
      phone: '',
      email: '',
    },
  });

  useEffect(() => {
    if (comunero && isEdit) {
      reset({
        documentType: comunero.documentType,
        documentNumber: comunero.documentNumber,
        firstName: comunero.firstName,
        secondName: comunero.secondName,
        firstLastName: comunero.firstLastName,
        secondLastName: comunero.secondLastName,
        birthDate: comunero.birthDate.split('T')[0],
        sex: comunero.sex,
        phone: comunero.phone,
        email: comunero.email,
        isActive: comunero.isActive,
        territoryId: comunero.territoryId,
      });
    }
  }, [comunero, isEdit, reset]);

  const onSubmit = async (data: FormData) => {
    setServerError('');
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: id!, ...data });
        toast.success('Comunero actualizado correctamente');
      } else {
        await createMutation.mutateAsync(data);
        toast.success('Comunero creado correctamente');
      }
      navigate('/comuneros');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { error?: string; details?: { message: string }[] } } };
      const msg = error.response?.data?.details?.[0]?.message || error.response?.data?.error || 'Error al guardar';
      setServerError(msg);
    }
  };

  const readOnly = isEdit && !isAdmin;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">
        {isEdit ? (readOnly ? 'Ver Comunero' : 'Editar Comunero') : 'Nuevo Comunero'}
      </h1>

      <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-xl shadow-sm border p-6 space-y-5">
        {serverError && (
          <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
            <AlertCircle size={16} />
            {serverError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <Field label="Tipo Documento" error={errors.documentType?.message}>
            <select {...register('documentType')} disabled={readOnly} className="input">
              {documentTypes.map((dt) => <option key={dt} value={dt}>{dt}</option>)}
            </select>
          </Field>
          <Field label="Numero de Documento" error={errors.documentNumber?.message}>
            <input {...register('documentNumber')} disabled={readOnly} minLength={3} maxLength={20} className="input" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Primer Nombre *" error={errors.firstName?.message}>
            <input {...register('firstName')} disabled={readOnly} minLength={2} maxLength={50} className="input" />
          </Field>
          <Field label="Segundo Nombre" error={errors.secondName?.message}>
            <input {...register('secondName')} disabled={readOnly} maxLength={50} className="input" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Primer Apellido *" error={errors.firstLastName?.message}>
            <input {...register('firstLastName')} disabled={readOnly} minLength={2} maxLength={50} className="input" />
          </Field>
          <Field label="Segundo Apellido" error={errors.secondLastName?.message}>
            <input {...register('secondLastName')} disabled={readOnly} maxLength={50} className="input" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Fecha de Nacimiento *" error={errors.birthDate?.message}>
            <input type="date" {...register('birthDate')} disabled={readOnly} max={new Date().toISOString().split('T')[0]} className="input" />
          </Field>
          <Field label="Sexo *" error={errors.sex?.message}>
            <select {...register('sex')} disabled={readOnly} className="input">
              <option value="">Seleccionar</option>
              <option value="MASCULINO">Masculino</option>
              <option value="FEMENINO">Femenino</option>
            </select>
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Telefono" error={errors.phone?.message}>
            <input {...register('phone')} disabled={readOnly} maxLength={20} className="input" />
          </Field>
          <Field label="Correo" error={errors.email?.message}>
            <input type="email" {...register('email')} disabled={readOnly} className="input" />
          </Field>
        </div>

        <Field label="Territorio *" error={errors.territoryId?.message}>
          <select {...register('territoryId')} disabled={readOnly} className="input">
            <option value="">Seleccionar territorio</option>
            {territories?.data.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </Field>

        <div className="flex items-center gap-2">
          <input type="checkbox" {...register('isActive')} disabled={readOnly} id="isActive" className="w-4 h-4 text-primary-500 rounded" />
          <label htmlFor="isActive" className="text-sm text-gray-700">Activo</label>
        </div>

        <div className="flex gap-3 pt-4">
          {!readOnly && (
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-2.5 bg-primary-500 hover:bg-primary-600 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              <Save size={16} />
              {isSubmitting ? 'Guardando...' : isEdit ? 'Actualizar' : 'Crear'}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/comuneros')}
            className="flex items-center gap-2 px-6 py-2.5 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            <ArrowLeft size={16} />
            {readOnly ? 'Volver' : 'Cancelar'}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
