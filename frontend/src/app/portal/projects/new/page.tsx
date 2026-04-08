'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useProjects } from '@/hooks/useProjects';
import { projectSchema, type ProjectFormData } from '@/lib/validators';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Spinner } from '@/components/ui/Spinner';
import { Tabs } from '@/components/ui/Tabs';
import { SECTORS, METHODOLOGIES, COUNTRIES, CURRENCIES } from '@/lib/constants';

const NewProjectPage = () => {
  const router = useRouter();
  const { createProject, isLoading, error } = useProjects();
  const [currentStep, setCurrentStep] = useState(1);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
    mode: 'onBlur',
  });

  const sectorOptions = Object.entries(SECTORS).map(([value, label]) => ({
    value,
    label,
  }));

  const methodologyOptions = Object.entries(METHODOLOGIES).map(
    ([value, label]) => ({
      value,
      label,
    })
  );

  const countryOptions = Object.entries(COUNTRIES).map(([value, label]) => ({
    value,
    label,
  }));

  const currencyOptions = Object.entries(CURRENCIES).map(([value, label]) => ({
    value,
    label,
  }));

  const onSubmit = async (data: ProjectFormData) => {
    setFormError(null);

    try {
      await createProject(data);
      router.push('/portal/projects');
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Hiba történt';
      setFormError(errorMessage);
    }
  };

  const tabs = [
    {
      id: 'basic',
      label: '1. Alapadatok',
      content: (
        <div className="space-y-4">
          <textarea
            placeholder="Projekt leírása..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-hcu-primary focus:border-transparent"
            rows={4}
            {...register('description')}
          />
          {errors.description && (
            <p className="text-sm text-red-500">{errors.description.message}</p>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Szektor"
              options={sectorOptions}
              error={errors.sector?.message}
              {...register('sector')}
            />

            <Input
              type="date"
              label="Kezdő dátum"
              error={errors.startDate?.message}
              {...register('startDate')}
            />
          </div>

          <Input
            type="date"
            label="Befejezés dátuma (opcionális)"
            error={errors.endDate?.message}
            {...register('endDate')}
          />

          <Button
            type="button"
            variant="primary"
            fullWidth
            onClick={() => setCurrentStep(2)}
          >
            Következő
          </Button>
        </div>
      ),
    },
    {
      id: 'location',
      label: '2. Helye',
      content: (
        <div className="space-y-4">
          <Input
            type="text"
            label="Cím"
            placeholder="Cím"
            error={errors.location?.message}
            {...register('location.address')}
          />

          <div className="grid grid-cols-2 gap-4">
            <Input
              type="number"
              label="Szélesség"
              placeholder="Latitude"
              error={errors.location?.message}
              step={0.0001}
              {...register('location.latitude', { valueAsNumber: true })}
            />

            <Input
              type="number"
              label="Hosszúság"
              placeholder="Longitude"
              error={errors.location?.message}
              step={0.0001}
              {...register('location.longitude', { valueAsNumber: true })}
            />
          </div>

          <Select
            label="Ország"
            options={countryOptions}
            error={errors.location?.message}
            {...register('location.country')}
          />

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => setCurrentStep(1)}
            >
              Vissza
            </Button>
            <Button
              type="button"
              variant="primary"
              fullWidth
              onClick={() => setCurrentStep(3)}
            >
              Következő
            </Button>
          </div>
        </div>
      ),
    },
    {
      id: 'emissions',
      label: '3. Kibocsátások',
      content: (
        <div className="space-y-4">
          <Select
            label="Metodológia"
            options={methodologyOptions}
            error={errors.methodology?.message}
            {...register('methodology')}
          />

          <Input
            type="number"
            label="Kiindulási kibocsátás (tCO2e)"
            placeholder="0"
            error={errors.baselineEmissions?.message}
            step={0.01}
            {...register('baselineEmissions', { valueAsNumber: true })}
          />

          <Input
            type="number"
            label="Projekt kibocsátás (tCO2e)"
            placeholder="0"
            error={errors.projectEmissions?.message}
            step={0.01}
            {...register('projectEmissions', { valueAsNumber: true })}
          />

          <Input
            type="number"
            label="Szökési kibocsátás (tCO2e) - opcionális"
            placeholder="0"
            error={errors.leakageEmissions?.message}
            step={0.01}
            {...register('leakageEmissions', { valueAsNumber: true })}
          />

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => setCurrentStep(2)}
            >
              Vissza
            </Button>
            <Button
              type="button"
              variant="primary"
              fullWidth
              onClick={() => setCurrentStep(4)}
            >
              Következő
            </Button>
          </div>
        </div>
      ),
    },
    {
      id: 'investment',
      label: '4. Beruházás',
      content: (
        <div className="space-y-4">
          <Input
            type="number"
            label="Beruházási összeg"
            placeholder="0"
            error={errors.investmentAmount?.message}
            step={0.01}
            {...register('investmentAmount', { valueAsNumber: true })}
          />

          <Select
            label="Pénznem"
            options={currencyOptions}
            error={errors.currency?.message}
            {...register('currency')}
          />

          <div className="bg-gray-50 p-4 rounded-lg">
            <p className="text-sm text-gray-600 mb-3 font-semibold">
              Összegzés
            </p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Szektor:</span>
                <span className="font-semibold">
                  {SECTORS[watch('sector' as keyof typeof SECTORS)] || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Kibocsátás-csökkentés:</span>
                <span className="font-semibold">
                  {(
                    watch('baselineEmissions') - watch('projectEmissions')
                  ).toFixed(2)}{' '}
                  tCO2e
                </span>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => setCurrentStep(3)}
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
                  <span>Projekt létrehozása...</span>
                </>
              ) : (
                'Projekt Létrehozása'
              )}
            </Button>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Új Projekt Létrehozása</h1>
        <p className="text-gray-600 mt-2">
          Hozzon létre egy új szénkredites projektet
        </p>
      </div>

      {/* Error Alert */}
      {formError && (
        <Alert variant="error" className="mb-6" onClose={() => setFormError(null)}>
          {formError}
        </Alert>
      )}

      {/* Form */}
      <Card>
        <form onSubmit={handleSubmit(onSubmit)}>
          <Tabs
            tabs={tabs}
            defaultTab="basic"
            onChange={(tabId) => {
              const stepMap = { basic: 1, location: 2, emissions: 3, investment: 4 };
              setCurrentStep(stepMap[tabId as keyof typeof stepMap]);
            }}
          />
        </form>
      </Card>
    </div>
  );
};

export default NewProjectPage;
