'use client';

import { useState, useEffect } from 'react';
import { useProjects } from '@/hooks/useProjects';
import { PROJECT_STATUSES, SECTORS } from '@/lib/constants';
import { LoadingState } from '@/components/ui/Spinner';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate_, formatNumber, formatCO2 } from '@/lib/formatters';
import { Search } from 'lucide-react';
import Link from 'next/link';

const RegistryPage = () => {
  const { projects, isLoading, total, page, pageSize, fetchProjects } = useProjects();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  useEffect(() => {
    fetchProjects({
      search: searchTerm,
      sector: selectedSector,
      status: selectedStatus,
      page: 1,
      pageSize: 20,
    });
  }, [searchTerm, selectedSector, selectedStatus]);

  const sectorOptions = Object.entries(SECTORS).map(([value, label]) => ({
    value,
    label,
  }));

  const statusOptions = Object.entries(PROJECT_STATUSES).map(([value, data]) => ({
    value,
    label: data.label,
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Projekt Nyilvántartás</h1>
        <p className="text-xl text-gray-600">
          Szénkredites projektek a teljes platform életciklusa során
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-8">
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Keresés"
              placeholder="Projekt neve vagy kódja..."
              icon={<Search size={18} />}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />

            <Select
              label="Szektor"
              placeholder="Összes szektor"
              options={sectorOptions}
              value={selectedSector}
              onChange={(e) => setSelectedSector(e.target.value)}
            />

            <Select
              label="Státusz"
              placeholder="Összes státusz"
              options={statusOptions}
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            />
          </div>
        </CardBody>
      </Card>

      {/* Results */}
      {isLoading ? (
        <LoadingState message="Projektek betöltése..." />
      ) : projects.length === 0 ? (
        <EmptyState
          title="Nincsenek megjelenítendő projektek"
          description="Próbáljon más szűrési feltételeket használni"
        />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {projects.map((project) => {
              const statusConfig = PROJECT_STATUSES[project.status];

              return (
                <Link
                  key={project.id}
                  href={`/public/projects/${project.id}`}
                  className="hover:shadow-lg transition-shadow"
                >
                  <Card>
                    <CardHeader>
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex-1">
                          <p className="text-sm text-gray-500 mb-1">{project.code}</p>
                          <h3 className="text-xl font-semibold text-gray-900">
                            {project.title}
                          </h3>
                        </div>
                        <Badge variant="custom" color={statusConfig.color}>
                          {statusConfig.label}
                        </Badge>
                      </div>
                    </CardHeader>

                    <CardBody className="space-y-4">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Szektor</p>
                        <p className="font-medium">{SECTORS[project.sector]}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-sm text-gray-500 mb-1">Kibocsátás csökkentés</p>
                          <p className="font-medium">{formatCO2(project.emissionReductions)}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-500 mb-1">HCU kibocsátva</p>
                          <p className="font-medium">{formatNumber(project.hcuIssued)}</p>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500 mb-1">Hely</p>
                        <p className="font-medium">{project.location.address}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-500">Kezdés</p>
                          <p className="font-medium">{formatDate_(project.startDate)}</p>
                        </div>
                        {project.endDate && (
                          <div>
                            <p className="text-gray-500">Befejezés</p>
                            <p className="font-medium">{formatDate_(project.endDate)}</p>
                          </div>
                        )}
                      </div>
                    </CardBody>
                  </Card>
                </Link>
              );
            })}
          </div>

          {/* Pagination info */}
          <div className="text-center text-sm text-gray-600">
            Megjelenítve: {(page - 1) * pageSize + 1}-
            {Math.min(page * pageSize, total)} / {total} projekt
          </div>
        </>
      )}
    </div>
  );
};

export default RegistryPage;
