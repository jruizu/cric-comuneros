import { z } from 'zod';

const documentTypeValues = [
  'CEDULA CIUDADANIA',
  'TARJETA IDENTIDAD',
  'REGISTRO CIVIL',
  'CEDULA EXTRANJERIA',
  'PASAPORTE',
] as const;

const sexValues = ['MASCULINO', 'FEMENINO'] as const;

const onlyLetters = /^[A-Za-zÀ-ÿÑñ\s]+$/;
const onlyDigits = /^\d+$/;
const phoneRegex = /^[0-9+\-\s()]*$/;

export const createComuneroSchema = z.object({
  documentType: z.enum(documentTypeValues, { message: 'Tipo de documento invalido' }),
  documentNumber: z
    .string()
    .min(3, 'Minimo 3 caracteres')
    .max(20, 'Maximo 20 caracteres')
    .regex(onlyDigits, 'El numero de documento solo debe contener digitos'),
  firstName: z
    .string()
    .min(2, 'Minimo 2 caracteres')
    .max(50, 'Maximo 50 caracteres')
    .regex(onlyLetters, 'Solo se permiten letras'),
  secondName: z
    .string()
    .max(50)
    .regex(onlyLetters, 'Solo se permiten letras')
    .optional()
    .or(z.literal(''))
    .default(''),
  firstLastName: z
    .string()
    .min(2, 'Minimo 2 caracteres')
    .max(50, 'Maximo 50 caracteres')
    .regex(onlyLetters, 'Solo se permiten letras'),
  secondLastName: z
    .string()
    .max(50)
    .regex(onlyLetters, 'Solo se permiten letras')
    .optional()
    .or(z.literal(''))
    .default(''),
  birthDate: z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), { message: 'Fecha invalida' })
    .refine((val) => new Date(val) <= new Date(), { message: 'La fecha de nacimiento no puede ser futura' }),
  sex: z.enum(sexValues, { message: 'Sexo invalido' }),
  phone: z
    .string()
    .max(20, 'Maximo 20 caracteres')
    .regex(phoneRegex, 'Formato de telefono invalido')
    .optional()
    .or(z.literal(''))
    .default(''),
  email: z.string().email('Email invalido').optional().or(z.literal('')).default(''),
  isActive: z.boolean().optional().default(true),
  territoryId: z.string().uuid('ID de territorio invalido'),
});

export const updateComuneroSchema = createComuneroSchema.partial();

export const comuneroQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().optional(),
  territoryId: z.string().uuid().optional(),
  isActive: z
    .string()
    .optional()
    .transform((val) => {
      if (val === 'true') return true;
      if (val === 'false') return false;
      return undefined;
    }),
  sex: z.enum(sexValues).optional(),
});

export type CreateComuneroInput = z.infer<typeof createComuneroSchema>;
export type UpdateComuneroInput = z.infer<typeof updateComuneroSchema>;
export type ComuneroQuery = z.infer<typeof comuneroQuerySchema>;
