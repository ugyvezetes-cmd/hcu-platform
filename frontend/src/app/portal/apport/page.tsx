'use client';

import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { APPORT_STATUSES } from '@/lib/constants';
import Link from 'next/link';
import { TrendingUp } from 'lucide-react';

const ApportPage = () => {
  // Mock data - in real app, this would come from API
  const apportRecords: any[] = [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Apport Kezelés</h1>
          <p className="text-gray-600 mt-2">
            Szénkredites apport rekordok kezelése
          </p>
        </div>
        <Link href="/portal/apport/new">
          <Button variant="primary" size="lg">
            Új Apport
          </Button>
        </Link>
      </div>

      {/* Apport Records */}
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold">Apport Rekordok</h2>
        </CardHeader>

        <CardBody>
          {apportRecords.length === 0 ? (
            <div className="text-center py-12">
              <TrendingUp size={48} className="text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">
                Nincsenek apport rekordok
              </p>
              <Link href="/portal/apport/new">
                <Button variant="primary">Apport Létrehozása</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left px-4 py-2 font-semibold text-gray-900">
                      Apport ID
                    </th>
                    <th className="text-left px-4 py-2 font-semibold text-gray-900">
                      HCU Mennyiség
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
                  {apportRecords.map((record) => {
                    const statusConfig = APPORT_STATUSES[record.status];

                    return (
                      <tr
                        key={record.id}
                        className="border-b border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <td className="px-4 py-3 font-semibold">
                          {record.id.slice(0, 8)}
                        </td>
                        <td className="px-4 py-3">
                          {record.hcuUnits.length}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant="custom"
                            color={statusConfig.color}
                          >
                            {statusConfig.label}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Link href={`/portal/apport/${record.id}`}>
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

export default ApportPage;
