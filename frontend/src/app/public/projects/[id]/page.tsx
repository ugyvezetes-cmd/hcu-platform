'use client';

import { useState, useEffect } from 'react';
import { useProjects } from '@/hooks/useProjects';
import { useParams } from 'next/navigation';
import { PROJECT_STATUSES, SECTORS, VERIFICATION_STATUSES } from '@/lib/constants';
import { formatDate_, formatCO2, formatCurrency, formatNumber } from '@/lib/formatters';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/Spinner';
import { Alert } from '@/components/ui/Alert';
import { Tabs } from '@/components/ui/Tabs';
import { MapPin, DollarSign, Leaf, CheckCircle } from 'lucide-react';

const ProjectDetailPage = () => {
  const params = useParams();
  const projectId = params?.id as string;
  const { getProject, isLoading, error } = useProjects();
  const [project, setProject] = useState<any>(null);

  useEffect(() => {
    if (projectId) {
      getProject(projectId).then(setProject);
    }
  }, [projectId]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingState message="Projekt betöltése..." />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Alert variant="error" title="Hiba">
          A projekt nem található vagy hiba történt az adatok lekérésekor.
        </Alert>
      </div>
    );
  }

  const statusConfig = PROJECT_STATUSES[project.status];

  const tabs = [
    {
      id: 'overview',
      label: 'Áttekintés',
      content: (
        <div className="space-y-6">
          <Card>
            <CardBody>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Alapadatok</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-500 text-sm mb-1">Projekt kód</p>
                  <p className="text-lg font-semibold">{project.code}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">Szektor</p>
                  <p className="text-lg font-semibold">
                    {SECTORS[project.sector]}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">Módszertan</p>
                  <p className="text-lg font-semibold">{project.methodology}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">Státusz</p>
                  <Badge variant="custom" color={statusConfig.color}>
                    {statusConfig.label}
                  </Badge>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Leírás</h3>
              <p className="text-gray-700 leading-relaxed">{project.description}</p>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Kibocsátási adatok
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-gray-500 text-sm mb-1">Kiindulási kibocsátás</p>
                  <p className="text-2xl font-semibold text-hcu-primary">
                    {formatCO2(project.baselineEmissions)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">Projekt kibocsátás</p>
                  <p className="text-2xl font-semibold text-hcu-primary">
                    {formatCO2(project.projectEmissions)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-500 text-sm mb-1">
                    Kibocsátás-csökkentés
                  </p>
                  <p className="text-2xl font-semibold text-hcu-success">
                    {formatCO2(project.emissionReductions)}
                  </p>
                </div>
              </div>

              {project.leakageEmissions && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-gray-500 text-sm mb-1">Szökési kibocsátás</p>
                  <p className="text-lg font-semibold">
                    {formatCO2(project.leakageEmissions)}
                  </p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      ),
    },
    {
      id: 'location',
      label: 'Hely',
      icon: <MapPin size={18} />,
      content: (
        <Card>
          <CardBody className="space-y-4">
            <div>
              <p className="text-gray-500 text-sm mb-1">Cím</p>
              <p className="text-lg font-semibold">{project.location.address}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-500 text-sm mb-1">Ország</p>
                <p className="font-semibold">{project.location.country}</p>
              </div>
              <div>
                <p className="text-gray-500 text-sm mb-1">Koordináták</p>
                <p className="font-semibold">
                  {project.location.latitude.toFixed(4)},
                  {project.location.longitude.toFixed(4)}
                </p>
              </div>
            </div>
            <div className="mt-6 bg-gray-100 h-64 rounded-lg flex items-center justify-center">
              <p className="text-gray-600">
                Térkép megjelenítés jövőben
              </p>
            </div>
          </CardBody>
        </Card>
      ),
    },
    {
      id: 'investment',
      label: 'Beruházás',
      icon: <DollarSign size={18} />,
      content: (
        <Card>
          <CardBody className="space-y-4">
            <div>
              <p className="text-gray-500 text-sm mb-1">Beruházási összeg</p>
              <p className="text-2xl font-bold text-hcu-primary">
                {formatCurrency(project.investmentAmount, project.currency)}
              </p>
            </div>
            <div className="pt-4 border-t border-gray-200">
              <p className="text-gray-500 text-sm mb-1">Beruházás dátuma</p>
              <p className="font-semibold">{formatDate_(project.startDate)}</p>
            </div>
          </CardBody>
        </Card>
      ),
    },
    {
      id: 'hcu',
      label: 'HCU',
      icon: <Leaf size={18} />,
      content: (
        <Card>
          <CardBody className="space-y-4">
            <div>
              <p className="text-gray-500 text-sm mb-1">Kibocsátott HCU</p>
              <p className="text-3xl font-bold text-hcu-primary">
                {formatNumber(project.hcuIssued)}
              </p>
            </div>
            <div className="pt-4 border-t border-gray-200">
              <p className="text-gray-500 text-sm mb-2">Kibocsátási hatékonyság</p>
              <p className="font-semibold">
                {project.emissionReductions > 0
                  ? (project.hcuIssued / project.emissionReductions).toFixed(4)
                  : 0} HCU/tCO2e
              </p>
            </div>
          </CardBody>
        </Card>
      ),
    },
  ];

  if (project.verifications && project.verifications.length > 0) {
    tabs.push({
      id: 'verification',
      label: 'Ellenőrzés',
      icon: <CheckCircle size={18} />,
      content: (
        <div className="space-y-4">
          {project.verifications.map((verification: any) => {
            const verificationStatusConfig =
              VERIFICATION_STATUSES[verification.status];

            return (
              <Card key={verification.id}>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-gray-900">
                      Ellenőrzés #{verification.id.slice(0, 8)}
                    </h3>
                    <Badge
                      variant="custom"
                      color={verificationStatusConfig.color}
                    >
                      {verificationStatusConfig.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardBody className="space-y-4">
                  {verification.auditor && (
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Auditor</p>
                      <p className="font-semibold">
                        {verification.auditor.firstName}{' '}
                        {verification.auditor.lastName}
                      </p>
                    </div>
                  )}

                  {verification.approvalDate && (
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Jóváhagyás dátuma</p>
                      <p className="font-semibold">
                        {formatDate_(verification.approvalDate)}
                      </p>
                    </div>
                  )}

                  {verification.findings && verification.findings.length > 0 && (
                    <div className="pt-4 border-t border-gray-200">
                      <p className="font-semibold mb-3">Megállapítások</p>
                      <div className="space-y-2">
                        {verification.findings.map((finding: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 bg-gray-50 rounded border border-gray-200"
                          >
                            <p className="text-sm text-gray-700">
                              {finding.description}
                            </p>
                            {finding.resolution && (
                              <p className="text-sm text-gray-600 mt-2">
                                Megoldás: {finding.resolution}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
      ),
    });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <p className="text-sm text-gray-500 mb-2">{project.code}</p>
            <h1 className="text-4xl font-bold text-gray-900">{project.title}</h1>
          </div>
          <Badge variant="custom" color={statusConfig.color} className="text-base px-4 py-2">
            {statusConfig.label}
          </Badge>
        </div>
      </div>

      {/* Timeline */}
      <Card className="mb-8">
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-gray-500 text-sm mb-1">Kezdés</p>
              <p className="text-lg font-semibold">
                {formatDate_(project.startDate)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Befejezés</p>
              <p className="text-lg font-semibold">
                {project.endDate ? formatDate_(project.endDate) : 'Folyamatban'}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Projektvezető</p>
              <p className="text-lg font-semibold">
                {project.developer?.name || 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Ország</p>
              <p className="text-lg font-semibold">{project.location.country}</p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Tabs */}
      <Tabs tabs={tabs} defaultTab="overview" />
    </div>
  );
};

export default ProjectDetailPage;
