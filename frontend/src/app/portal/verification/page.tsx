'use client';

import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { VERIFICATION_STATUSES } from '@/lib/constants';
import Link from 'next/link';
import { CheckCircle } from 'lucide-react';

const VerificationPage = () => {
  // Mock data - in real app, this would come from API
  const verifications: any[] = [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900">Ellenőrzések</h1>
        <p className="text-gray-600 mt-2">
          Projekt ellenőrzések kezelése és nyomon követése
        </p>
      </div>

      {/* Verifications Table */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Hozzárendelt Ellenőrzések</h2>
          <Link href="/portal/verification/new">
            <Button variant="primary" size="sm">
              Új Ellenőrzés
            </Button>
          </Link>
        </CardHeader>

        <CardBody>
          {verifications.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle size={48} className="text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">
                Nincsenek hozzárendelt ellenőrzések
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left px-4 py-2 font-semibold text-gray-900">
                      Projekt
                    </th>
                    <th className="text-left px-4 py-2 font-semibold text-gray-900">
                      Státusz
                    </th>
                    <th className="text-left px-4 py-2 font-semibold text-gray-900">
                      Műveletek
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {verifications.map((verification) => {
                    const statusConfig =
                      VERIFICATION_STATUSES[verification.status];

                    return (
                      <tr
                        key={verification.id}
                        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3">{verification.project.title}</td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="custom"
                            color={statusConfig.color}
                          >
                            {statusConfig.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Link href={`/portal/verification/${verification.id}`}>
                            <Button variant="ghost" size="sm">
                              Megtekintés
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default VerificationPage;
