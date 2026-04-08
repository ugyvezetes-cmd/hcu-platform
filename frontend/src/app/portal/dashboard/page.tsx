'use client';

import { useAuth } from '@/hooks/useAuth';
import { useProjects } from '@/hooks/useProjects';
import { useStatistics } from '@/hooks/useStatistics';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/Spinner';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { PROJECT_STATUSES, SECTORS } from '@/lib/constants';
import { formatNumber, formatCO2, formatDate_ } from '@/lib/formatters';
import { USER_ROLES } from '@/lib/constants';
import Link from 'next/link';
import { TrendingUp, Users, Briefcase, BarChart3 } from 'lucide-react';

const DashboardPage = () => {
  const { user, isLoading: authLoading } = useAuth();
  const { projects, isLoading: projectsLoading } = useProjects();
  const { statistics, isLoading: statsLoading } = useStatistics();

  const isLoading = authLoading || projectsLoading || statsLoading;

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingState message="Adatok betöltése..." />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Alert variant="error" title="Hiba">
          Felhasználó információ nem elérhető
        </Alert>
      </div>
    );
  }

  const userRole = USER_ROLES[user.role];
  const myProjects = projects.filter((p) => p.developerId === user.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">
          Üdvözlöm, {user.firstName}!
        </h1>
        <p className="text-xl text-gray-600">
          Szerepkör: {userRole}
        </p>
      </div>

      {/* Role-based content */}
      {user.role === 'PROJECT_DEVELOPER' && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardBody>
                <p className="text-gray-600 text-sm mb-2">Saját Projektek</p>
                <p className="text-3xl font-bold text-hcu-primary">
                  {formatNumber(myProjects.length)}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <p className="text-gray-600 text-sm mb-2">Aktív Projektek</p>
                <p className="text-3xl font-bold text-hcu-primary">
                  {formatNumber(myProjects.filter((p) => p.status === 'ACTIVE').length)}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <p className="text-gray-600 text-sm mb-2">Kibocsátva HCU</p>
                <p className="text-2xl font-bold text-hcu-primary">
                  {formatNumber(myProjects.reduce((sum, p) => sum + p.hcuIssued, 0))}
                </p>
              </CardBody>
            </Card>

            <Card>
              <CardBody>
                <p className="text-gray-600 text-sm mb-2">Kibocsátás-csökkentés</p>
                <p className="text-2xl font-bold text-hcu-primary">
                  {formatCO2(myProjects.reduce((sum, p) => sum + p.emissionReductions, 0))}
                </p>
              </CardBody>
            </Card>
          </div>

          {/* Projects Table */}
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Saját Projektek</h2>
              <Link href="/portal/projects/new">
                <Button variant="primary" size="sm">
                  Új Projekt
                </Button>
              </Link>
            </CardHeader>
            <CardBody>
              {myProjects.length === 0 ? (
                <p className="text-gray-600 text-center py-8">Nincsenek projektek</p>
              ) : (
                <div className="space-y-4">
                  {myProjects.slice(0, 5).map((project) => {
                    const statusConfig = PROJECT_STATUSES[project.status];

                    return (
                      <Link
                        key={project.id}
                        href={`/portal/projects/${project.id}`}
                        className="block p-4 border border-gray-200 rounded-lg hover:border-hcu-primary transition-colors"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h3 className="font-semibold text-gray-900">
                                {project.title}
                              </h3>
                              <Badge
                                variant="custom"
                                color={statusConfig.color}
                              >
                                {statusConfig.label}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">
                              {SECTORS[project.sector]}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-500 mb-1">HCU Kibocsátva</p>
                            <p className="font-semibold">
                              {formatNumber(project.hcuIssued)}
                            </p>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardBody>
          </Card>
        </>
      )}

      {user.role === 'EKR_AUDITOR' && (
        <>
          {/* Auditor Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardBody className="flex gap-4 items-center">
                <CheckCircle size={32} className="text-hcu-primary flex-shrink-0" />
                <div>
                  <p className="text-gray-600 text-sm mb-1">Várakozó Ellenőrzések</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="flex gap-4 items-center">
                <TrendingUp size={32} className="text-hcu-primary flex-shrink-0" />
                <div>
                  <p className="text-gray-600 text-sm mb-1">Teljesített</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
              </CardBody>
            </Card>

            <Card>
              <CardBody className="flex gap-4 items-center">
                <BarChart3 size={32} className="text-hcu-primary flex-shrink-0" />
                <div>
                  <p className="text-gray-600 text-sm mb-1">Tanúsítványok</p>
                  <p className="text-2xl font-bold">0</p>
                </div>
              </CardBody>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Ellenőrzések</h2>
            </CardHeader>
            <CardBody>
              <p className="text-gray-600 text-center py-8">
                Nincsenek hozzárendelt ellenőrzések
              </p>
            </CardBody>
          </Card>
        </>
      )}

      {user.role === 'ADMIN' && (
        <>
          {/* Admin Dashboard */}
          {statistics && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardBody>
                  <p className="text-gray-600 text-sm mb-2">Összes Projekt</p>
                  <p className="text-3xl font-bold text-hcu-primary">
                    {formatNumber(statistics.totalProjects)}
                  </p>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <p className="text-gray-600 text-sm mb-2">Kibocsátott HCU</p>
                  <p className="text-3xl font-bold text-hcu-primary">
                    {formatNumber(statistics.totalHcuIssued)}
                  </p>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <p className="text-gray-600 text-sm mb-2">Kibocsátás-csökkentés</p>
                  <p className="text-2xl font-bold text-hcu-primary">
                    {formatCO2(statistics.totalEmissionReductions)}
                  </p>
                </CardBody>
              </Card>

              <Card>
                <CardBody>
                  <p className="text-gray-600 text-sm mb-2">Aktív Projektek</p>
                  <p className="text-3xl font-bold text-hcu-primary">
                    {formatNumber(statistics.activeProjects)}
                  </p>
                </CardBody>
              </Card>
            </div>
          )}

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Rendszerkezelés</h2>
            </CardHeader>
            <CardBody className="space-y-3">
              <Link href="/portal/admin">
                <Button variant="outline" fullWidth className="justify-start">
                  Admin Panel
                </Button>
              </Link>
              <Link href="/portal/users">
                <Button variant="outline" fullWidth className="justify-start">
                  Felhasználók Kezelése
                </Button>
              </Link>
            </CardBody>
          </Card>
        </>
      )}

      {user.role === 'KONYVVIZSGALO' && (
        <>
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Apport Felülvizsgálatok</h2>
            </CardHeader>
            <CardBody>
              <p className="text-gray-600 text-center py-8">
                Nincsenek felülvizsgálandó apport rekordok
              </p>
            </CardBody>
          </Card>
        </>
      )}

      {user.role === 'APPORTOR' && (
        <>
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold">Apport Rekordok</h2>
            </CardHeader>
            <CardBody>
              <p className="text-gray-600 text-center py-8">
                Nincsenek apport rekordok
              </p>
            </CardBody>
          </Card>
        </>
      )}
    </div>
  );
};

import { CheckCircle } from 'lucide-react';

export default DashboardPage;
