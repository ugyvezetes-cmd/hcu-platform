'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import { registerSchema, type RegisterFormData } from '@/lib/validators';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { ORGANIZATION_TYPES, COUNTRIES } from '@/lib/constants';
import { User, Mail, Lock, Phone, Building2, FileText } from 'lucide-react';

const RegisterPage = () => {
  const router = useRouter();
  const { register: registerUser } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState(1);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
  });

  const organizationTypeOptions = Object.entries(ORGANIZATION_TYPES).map(
    ([value, label]) => ({
      value,
      label,
    })
  );

  const countryOptions = Object.entries(COUNTRIES).map(([value, label]) => ({
    value,
    label,
  }));

  const roleOptions = [
    { value: 'PROJECT_DEVELOPER', label: 'Projekt Fejlesztő' },
    { value: 'EKR_AUDITOR', label: 'EKR Auditor' },
    { value: 'KONYVVIZSGALO', label: 'Könyvvizsgáló' },
    { value: 'APPORTOR', label: 'Apportőr' },
  ];

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      await registerUser({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        password: data.password,
        phone: data.phone,
        organizationName: data.organizationName,
        taxNumber: data.taxNumber,
        organizationType: data.organizationType,
        role: data.role,
        country: data.country,
      });

      router.push('/portal/dashboard');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Regisztráció sikertelen';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-bold text-gray-900">Regisztráció</h1>
          <p className="text-gray-600 text-sm mt-2">
            Hozzon létre egy HCU platform fiókot
          </p>
          <div className="mt-4 flex gap-2">
            {[1, 2, 3, 4].map((s) => (
              <div
                key={s}
                className={`h-1 flex-1 rounded-full transition-colors ${
                  s <= step ? 'bg-hcu-primary' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
        </CardHeader>

        <CardBody>
          {error && (
            <Alert variant="error" className="mb-6" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Step 1: Personal Information */}
            {step === 1 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600 mb-4">
                  1. lépés: Személyes információk
                </p>

                <Input
                  type="text"
                  label="Utónév"
                  placeholder="János"
                  icon={<User size={18} />}
                  error={errors.firstName?.message}
                  {...register('firstName')}
                />

                <Input
                  type="text"
                  label="Vezetéknév"
                  placeholder="Kovács"
                  icon={<User size={18} />}
                  error={errors.lastName?.message}
                  {...register('lastName')}
                />

                <Input
                  type="email"
                  label="Email"
                  placeholder="valaki@example.com"
                  icon={<Mail size={18} />}
                  error={errors.email?.message}
                  {...register('email')}
                />

                <Input
                  type="tel"
                  label="Telefonszám"
                  placeholder="+36 30 123 4567"
                  icon={<Phone size={18} />}
                  error={errors.phone?.message}
                  {...register('phone')}
                />

                <Button
                  type="button"
                  variant="primary"
                  fullWidth
                  onClick={() => setStep(2)}
                >
                  Következő
                </Button>
              </div>
            )}

            {/* Step 2: Organization Information */}
            {step === 2 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600 mb-4">
                  2. lépés: Szervezeti adatok
                </p>

                <Input
                  type="text"
                  label="Szervezet neve"
                  placeholder="Zöld Energia Kft."
                  icon={<Building2 size={18} />}
                  error={errors.organizationName?.message}
                  {...register('organizationName')}
                />

                <Input
                  type="text"
                  label="Adószám"
                  placeholder="12345678-1-23"
                  icon={<FileText size={18} />}
                  error={errors.taxNumber?.message}
                  {...register('taxNumber')}
                />

                <Select
                  label="Szervezet típusa"
                  options={organizationTypeOptions}
                  error={errors.organizationType?.message}
                  {...register('organizationType')}
                />

                <Select
                  label="Ország"
                  options={countryOptions}
                  error={errors.country?.message}
                  {...register('country')}
                />

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    onClick={() => setStep(1)}
                  >
                    Vissza
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    fullWidth
                    onClick={() => setStep(3)}
                  >
                    Következő
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Role Selection */}
            {step === 3 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600 mb-4">
                  3. lépés: Szerepkör kiválasztása
                </p>

                <Select
                  label="Szerepkör a platformon"
                  options={roleOptions}
                  error={errors.role?.message}
                  helperText="Válassza ki az Ön elsődleges szerepét"
                  {...register('role')}
                />

                <Input
                  type="password"
                  label="Jelszó"
                  placeholder="••••••••"
                  icon={<Lock size={18} />}
                  error={errors.password?.message}
                  helperText="Legalább 8 karakter"
                  {...register('password')}
                />

                <Input
                  type="password"
                  label="Jelszó megerősítése"
                  placeholder="••••••••"
                  icon={<Lock size={18} />}
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword')}
                />

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    onClick={() => setStep(2)}
                  >
                    Vissza
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    fullWidth
                    onClick={() => setStep(4)}
                  >
                    Következő
                  </Button>
                </div>
              </div>
            )}

            {/* Step 4: Review & Submit */}
            {step === 4 && (
              <div className="space-y-4">
                <p className="text-sm text-gray-600 mb-4">
                  4. lépés: Felülvizsgálat és véglegesítés
                </p>

                <div className="bg-gray-50 p-4 rounded-lg space-y-3 text-sm">
                  <div>
                    <p className="text-gray-500">Név</p>
                    <p className="font-semibold">
                      {watch('firstName')} {watch('lastName')}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500">Email</p>
                    <p className="font-semibold">{watch('email')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Szervezet</p>
                    <p className="font-semibold">{watch('organizationName')}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Szerepkör</p>
                    <p className="font-semibold">
                      {roleOptions.find((r) => r.value === watch('role'))?.label}
                    </p>
                  </div>
                </div>

                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    {...register('agreeTerms')}
                    className="mt-1"
                  />
                  <span>
                    Elfogadom az{' '}
                    <a href="#" className="text-hcu-primary hover:underline">
                      általános szerződési feltételeket
                    </a>{' '}
                    és az{' '}
                    <a href="#" className="text-hcu-primary hover:underline">
                      adatvédelmi irányelvet
                    </a>
                  </span>
                </label>

                {errors.agreeTerms && (
                  <p className="text-sm text-red-500">{errors.agreeTerms.message}</p>
                )}

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    fullWidth
                    onClick={() => setStep(3)}
                  >
                    Vissza
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    fullWidth
                    disabled={isLoading}
                    className="flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Spinner size="sm" color="white" />
                        <span>Regisztráció...</span>
                      </>
                    ) : (
                      'Regisztráció befejezése'
                    )}
                  </Button>
                </div>
              </div>
            )}
          </form>
        </CardBody>
      </Card>

      <p className="text-center text-white text-sm mt-6">
        Van már fiókja?{' '}
        <Link href="/auth/login" className="font-semibold hover:underline">
          Bejelentkezés
        </Link>
      </p>
    </>
  );
};

export default RegisterPage;
