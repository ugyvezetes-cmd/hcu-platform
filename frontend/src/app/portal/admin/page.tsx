'use client';

import { useAuth } from '@/hooks/useAuth';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';

const AdminPage = () => {
  const { user } = useAuth();

  if (user?.role !== 'ADMIN') {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Alert variant="error" title="Hozzáférés megtagadva">
          Ön nem rendelkezik admin jogosultságokkal
        </Alert>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Admin Panel</h1>
        <p className="text-gray-600 mt-2">
          Rendszer kezelés és konfigurációs beállítások
        </p>
      </div>

      {/* Admin Sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Management */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Felhasználó Kezelés</h2>
          </CardHeader>
          <CardBody className="space-y-3">
            <p className="text-gray-600 text-sm">
              Felhasználók kezelése, szerepkörök hozzárendelése, fiókok deaktiválása
            </p>
            <a
              href="/portal/users"
              className="inline-block text-hcu-primary hover:underline font-medium text-sm"
            >
              Felhasználók megtekintése →
            </a>
          </CardBody>
        </Card>

        {/* Project Approvals */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Projekt Jóváhagyások</h2>
          </CardHeader>
          <CardBody className="space-y-3">
            <p className="text-gray-600 text-sm">
              Függőben lévő projektjóváhagyások kezelése és felülvizsgálata
            </p>
            <a
              href="#"
              className="inline-block text-hcu-primary hover:underline font-medium text-sm"
            >
              Jóváhagyásra váró projektek →
            </a>
          </CardBody>
        </Card>

        {/* System Settings */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Rendszer Beállítások</h2>
          </CardHeader>
          <CardBody className="space-y-3">
            <p className="text-gray-600 text-sm">
              Platform konfigurációs beállítások, paraméterek módosítása
            </p>
            <a
              href="#"
              className="inline-block text-hcu-primary hover:underline font-medium text-sm"
            >
              Beállítások →
            </a>
          </CardBody>
        </Card>

        {/* Audit Logs */}
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold">Audit Naplók</h2>
          </CardHeader>
          <CardBody className="space-y-3">
            <p className="text-gray-600 text-sm">
              Rendszer tevékenység és felhasználói műveletek nyomon követése
            </p>
            <a
              href="#"
              className="inline-block text-hcu-primary hover:underline font-medium text-sm"
            >
              Naplók megtekintése →
            </a>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default AdminPage;
