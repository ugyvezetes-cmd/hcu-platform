'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '@/hooks/useAuth';
import { loginSchema, type LoginFormData } from '@/lib/validators';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { Mail, Lock } from 'lucide-react';

const LoginPage = () => {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      await login(data.email, data.password);
      router.push('/portal/dashboard');
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Bejelentkezés sikertelen';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <h1 className="text-2xl font-bold text-gray-900">Bejelentkezés</h1>
          <p className="text-gray-600 text-sm mt-2">
            Az HCU platform felhasználói fiókjába való bejelentkezéshez
          </p>
        </CardHeader>

        <CardBody>
          {error && (
            <Alert variant="error" className="mb-6" onClose={() => setError(null)}>
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              type="email"
              label="Email"
              placeholder="valaki@example.com"
              icon={<Mail size={18} />}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              type="password"
              label="Jelszó"
              placeholder="••••••••"
              icon={<Lock size={18} />}
              error={errors.password?.message}
              {...register('password')}
            />

            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              disabled={isLoading}
              className="flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Spinner size="sm" color="white" />
                  <span>Bejelentkezés...</span>
                </>
              ) : (
                'Bejelentkezés'
              )}
            </Button>
          </form>

          <div className="mt-6 space-y-3 text-sm text-center">
            <Link href="#" className="text-hcu-primary hover:underline block">
              Elfelejtette a jelszavát?
            </Link>
          </div>
        </CardBody>
      </Card>

      <p className="text-center text-white text-sm mt-6">
        Nincs még fiókja?{' '}
        <Link href="/auth/register" className="font-semibold hover:underline">
          Regisztráljon most
        </Link>
      </p>
    </>
  );
};

export default LoginPage;
