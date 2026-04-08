import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Érvényes email cím szükséges'),
  password: z.string().min(8, 'A jelszónak legalább 8 karakter hosszúnak kell lennie'),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  firstName: z.string().min(2, 'Az utónév legalább 2 karakter hosszú kell legyen'),
  lastName: z.string().min(2, 'A vezetéknév legalább 2 karakter hosszú kell legyen'),
  email: z.string().email('Érvényes email cím szükséges'),
  password: z.string().min(8, 'A jelszónak legalább 8 karakter hosszúnak kell lennie'),
  confirmPassword: z.string().min(8, 'A jelszónak legalább 8 karakter hosszúnak kell lennie'),
  phone: z.string().regex(/^(\+36|06)[\d\s-]{9,}$/, 'Érvényes magyar telefonszám szükséges'),
  organizationName: z.string().min(3, 'A szervezet neve legalább 3 karakter hosszú kell legyen'),
  taxNumber: z.string().regex(/^\d{8}-\d$|^\d{10}$/, 'Érvényes adószám szükséges'),
  organizationType: z.enum(['individual', 'company', 'nonprofit'], {
    errorMap: () => ({ message: 'Érvényes szervezet típus szükséges' }),
  }),
  role: z.string().min(1, 'Válasszon egy szerepet'),
  country: z.string().min(1, 'Válassza ki az országot'),
  agreeTerms: z.boolean().refine((val) => val === true, {
    message: 'El kell fogadnia az általános szerződési feltételeket',
  }),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'A jelszavak nem egyeznek',
  path: ['confirmPassword'],
});

export type RegisterFormData = z.infer<typeof registerSchema>;

export const projectSchema = z.object({
  title: z.string().min(5, 'A projekt neve legalább 5 karakter hosszú kell legyen').max(200, 'A projekt neve legfeljebb 200 karakter lehet'),
  description: z.string().min(20, 'A leírás legalább 20 karakter hosszú kell legyen').max(2000, 'A leírás legfeljebb 2000 karakter lehet'),
  sector: z.string().min(1, 'Válassza ki a szektort'),
  methodology: z.string().min(1, 'Válassza ki a metodológiát'),
  startDate: z.coerce.date().refine((date) => date < new Date(), {
    message: 'A kezdő dátum nem lehet a jövőben',
  }),
  endDate: z.coerce.date().optional(),
  location: z.object({
    address: z.string().min(5, 'Érvényes cím szükséges'),
    latitude: z.number().min(-90).max(90, 'Érvényes szélesség szükséges'),
    longitude: z.number().min(-180).max(180, 'Érvényes hosszúság szükséges'),
    country: z.string().min(1, 'Válassza ki az országot'),
  }),
  baselineEmissions: z.coerce.number().positive('A kiindulási kibocsátásnak pozitív számnak kell lennie'),
  projectEmissions: z.coerce.number().nonnegative('A projekt kibocsátásának nem negatív számnak kell lennie'),
  leakageEmissions: z.coerce.number().nonnegative('A szökési kibocsátásnak nem negatív számnak kell lennie').optional(),
  investmentAmount: z.coerce.number().positive('A beruházási összegnek pozitív számnak kell lennie'),
  currency: z.enum(['HUF', 'EUR', 'USD']),
});

export type ProjectFormData = z.infer<typeof projectSchema>;

export const verificationSchema = z.object({
  projectId: z.string().min(1, 'Válassza ki a projektet'),
  monitoringDataId: z.string().min(1, 'Válassza ki a monitorozási adatokat'),
  findings: z.array(z.object({
    description: z.string().min(10, 'A megállapítás leírása legalább 10 karakter hosszú kell legyen'),
    severity: z.enum(['minor', 'major', 'critical'], {
      errorMap: () => ({ message: 'Válassza ki a súlyosságot' }),
    }),
    category: z.string().min(1, 'Válassza ki a kategóriát'),
  })).optional(),
});

export type VerificationFormData = z.infer<typeof verificationSchema>;

export const apportSchema = z.object({
  hcuSerialNumbers: z.array(z.string().regex(/^HU-HCU-\d{4}-[A-Z0-9]{8}$/, 'Érvényes HCU sorozatszám szükséges')).min(1, 'Legalább egy HCU kiválasztása szükséges'),
  valuationAmount: z.coerce.number().positive('Az értékelési összegnek pozitív számnak kell lennie'),
  valuationCurrency: z.enum(['HUF', 'EUR']),
});

export type ApportFormData = z.infer<typeof apportSchema>;

export const searchHcuSchema = z.object({
  serialNumber: z.string()
    .min(1, 'Adjon meg egy HCU sorozatszámot')
    .regex(/^HU-HCU-\d{4}-[A-Z0-9]{8}$|^[A-Z0-9\s-]+$/, 'Érvényes HCU sorozatszám formátum szükséges'),
});

export type SearchHcuData = z.infer<typeof searchHcuSchema>;

export const documentSchema = z.object({
  file: z
    .instanceof(File)
    .refine((file) => file.size <= 10 * 1024 * 1024, 'A fájl nem lehet nagyobb 10MB-nál')
    .refine(
      (file) => [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'image/jpeg',
        'image/png',
      ].includes(file.type),
      'Csak PDF, Word, Excel vagy képfájlok engedélyezottek'
    ),
});

export type DocumentUploadData = z.infer<typeof documentSchema>;

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Adja meg az aktuális jelszót'),
  newPassword: z.string().min(8, 'Az új jelszónak legalább 8 karakter hosszúnak kell lennie'),
  confirmPassword: z.string().min(8, 'A jelszó megerősítésének legalább 8 karakter hosszúnak kell lennie'),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Az új jelszavak nem egyeznek',
  path: ['confirmPassword'],
});

export type PasswordChangeData = z.infer<typeof passwordChangeSchema>;

export const profileSchema = z.object({
  firstName: z.string().min(2, 'Az utónév legalább 2 karakter hosszú kell legyen'),
  lastName: z.string().min(2, 'A vezetéknév legalább 2 karakter hosszú kell legyen'),
  phone: z.string().regex(/^(\+36|06)[\d\s-]{9,}$/, 'Érvényes magyar telefonszám szükséges'),
  email: z.string().email('Érvényes email cím szükséges'),
});

export type ProfileData = z.infer<typeof profileSchema>;
