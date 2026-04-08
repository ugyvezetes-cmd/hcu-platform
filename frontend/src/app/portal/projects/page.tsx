'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useProjects } from '@/hooks/useProjects';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { PROJECT_STATUSES, SECTORS } from '@/lib/constants';
import { formatNumber, formatCO2, formatDate_ } from '@/lib/formatters';
import { Plus, Edit3, Trash2, Award } from 'lucide-react';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001';

async function downloadCertificate(projectId: string) {
  try {
    const res = await fetch(
      `${API_BASE}/certificates/${projectId}/issue`,
      { method: 'POST' },
    );
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `HCU-Certificate-${projectId}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch (err) {
    console.error('Certificate download failed', err);
    alert('A tanúsítvány letöltése sikertelen. Kérjük próbálja újra.');
  }
}

const ProjectsPage = () => {
  const { user } = useAuth();
  const { projects, isLoading, deleteProject } = useProjects();

  const userProjects = projects.filter((p) => p.developerId === user?.id);

  const handleDelete = async (projectId: string) => {
    if (confirm('Biztosan törölni szeretné ezt a projektet?')) {
      await deleteProject(projectId);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Saját Projektek</h1>
          <p className="text-gray-600 mt-2">
            Ön projektjeinek kezelése és nyomon követése
          </p>
        </div>
        <Link href="/portal/projects/new">
          <Button variant="primary" size="lg" className="flex items-center gap-2">
            <Plus size={20} />
            Új Projekt
          </Button>
        </Link>
      </div>

      {/* Content */}
      {isLoading ? (
        <LoadingState message="Projektek betöltése..." />
      ) : userProjects.length === 0 ? (
        <EmptyState
          title="Nincsenek projektjei"
          description="Hozzon létre egy új projektet a platform segítségével"
          action={
            <Link href="/portal/projects/new">
              <Button variant="primary">Projekt Létrehozása</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {userProjects.map((project) => {
            const statusConfig = PROJECT_STATUSES[project.status];

            return (
              <Card key={project.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex-1">
                      <p className="text-sm text-gray-500 mb-1">{project.code}</p>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {project.title}
                      </h3>
                    </div>
                    <Badge variant="custom" color={statusConfig.color}>
                      {statusConfig.label}
                    </Badge>
                  </div>
                </CardHeader>

                <CardBody className="flex-1 space-y-4">
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Leírás</p>
                    <p className="text-gray-700 line-clamp-2">
                      {project.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Szektor</p>
                      <p className="font-semibold">
                        {SECTORS[project.sector]}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">HCU Kibocsátva</p>
                      <p className="font-semibold">
                        {formatNumber(project.hcuIssued)}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500 mb-1">
                      Kibocsátás-csökkentés
                    </p>
                    <p className="text-lg font-semibold text-hcu-primary">
                      {formatCO2(project.emissionReductions)}
                    </p>
                  </div>

                  <div className="text-sm text-gray-500">
                    Kezdés: {formatDate_(project.startDate)}
                  </div>
                </CardBody>

                <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex gap-2">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => downloadCertificate(project.id)}
                    className="flex items-center gap-1"
                  >
                    <Award size={16} />
                    Tanúsítvány letöltése
                  </Button>
                  <Link href={`/portal/projects/${project.id}`} className="flex-1">
                    <Button variant="outline" fullWidth size="sm">
                      <Edit3 size={16} className="mr-2" />
                      Szerkesztés
                    </Button>
                  </Link>
                  <button
                    onClick={() => handleDelete(project.id)}
                    className="px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProjectsPage;
