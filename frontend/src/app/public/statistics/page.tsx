'use client';

import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { LoadingState } from '@/components/ui/Spinner';
import { useStatistics } from '@/hooks/useStatistics';
import { SECTORS } from '@/lib/constants';
import { formatNumber, formatCO2 } from '@/lib/formatters';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

const COLORS = ['#1B5E20', '#004D40', '#FF6F00', '#2E7D32', '#F57F17', '#C62828'];

const StatisticsPage = () => {
  const { statistics, isLoading } = useStatistics();

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingState message="Statisztikák betöltése..." />
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <p className="text-gray-600">Statisztikák nem érhetőek el</p>
        </div>
      </div>
    );
  }

  const sectorData = Object.entries(statistics.projectsBySector).map(([sector, count]) => ({
    name: SECTORS[sector as keyof typeof SECTORS] || sector,
    value: count,
  }));

  const topProjectsData = statistics.topProjects.map((p) => ({
    name: p.code,
    value: Math.round(p.emissionReductions),
  }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Statisztikák</h1>
        <p className="text-xl text-gray-600">
          Áttekintés az HCU platform aktivitásáról és eredményeiről
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardBody>
            <p className="text-gray-600 text-sm mb-2">Összesen Kibocsátott HCU</p>
            <p className="text-3xl font-bold text-hcu-primary">
              {formatNumber(statistics.totalHcuIssued)}
            </p>
          </CardBody>
        </Card>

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

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Sector Distribution */}
        {sectorData.length > 0 && (
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Projektek szektoronként</h3>
            </CardHeader>
            <CardBody className="flex justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={sectorData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name} (${value})`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {sectorData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        )}

        {/* Monthly Issuance */}
        {statistics.monthlyIssuance.length > 0 && (
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Havi kibocsátás trend</h3>
            </CardHeader>
            <CardBody>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={statistics.monthlyIssuance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="issued"
                    stroke="#1B5E20"
                    name="Kibocsátva"
                  />
                  <Line
                    type="monotone"
                    dataKey="retired"
                    stroke="#C62828"
                    name="Nyugdíjazva"
                  />
                  <Line
                    type="monotone"
                    dataKey="transferred"
                    stroke="#0277BD"
                    name="Átadva"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        )}
      </div>

      {/* Top Projects */}
      {topProjectsData.length > 0 && (
        <Card className="mb-8">
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Legjobb projektek kibocsátás-csökkentésben</h3>
          </CardHeader>
          <CardBody>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topProjectsData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="value" fill="#1B5E20" name="tCO2e" />
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      )}

      {/* Buffer Pool Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Buffer Pool Státusz</h3>
          </CardHeader>
          <CardBody className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Rezerválva</span>
                <span className="font-semibold">
                  {formatNumber(statistics.bufferPoolStatus.totalReserved)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-hcu-primary h-2 rounded-full"
                  style={{
                    width: `${Math.min(
                      (statistics.bufferPoolStatus.utilizedReserved /
                        statistics.bufferPoolStatus.totalReserved) *
                      100,
                      100
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-500 text-sm">Felhasznált</p>
                <p className="text-lg font-semibold text-hcu-primary">
                  {formatNumber(statistics.bufferPoolStatus.utilizedReserved)}
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Elérhető</p>
                <p className="text-lg font-semibold text-hcu-success">
                  {formatNumber(statistics.bufferPoolStatus.availableReserved)}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <p className="text-gray-600 text-sm mb-2">Rezerv százalék</p>
              <p className="text-2xl font-bold text-hcu-primary">
                {(statistics.bufferPoolStatus.reservePercentage * 100).toFixed(1)}%
              </p>
            </div>
          </CardBody>
        </Card>

        {/* Apport Summary */}
        <Card>
          <CardHeader>
            <h3 className="text-lg font-semibold text-gray-900">Apport Összegzés</h3>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-500 text-sm">Összes Apport</p>
                <p className="text-2xl font-bold text-hcu-primary">
                  {formatNumber(statistics.apportSummary.totalRecords)}
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Várakozó felülvizsgálat</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatNumber(statistics.apportSummary.pendingReview)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-gray-500 text-sm">Befejezett</p>
                <p className="text-2xl font-bold text-hcu-success">
                  {formatNumber(statistics.apportSummary.completed)}
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Apportált HCU</p>
                <p className="text-2xl font-bold text-hcu-primary">
                  {formatNumber(statistics.apportSummary.totalHcuApported)}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200">
              <p className="text-gray-600 text-sm mb-2">Teljes Értékelés</p>
              <p className="text-xl font-semibold">
                {formatNumber(statistics.apportSummary.totalValuation)} HUF
              </p>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default StatisticsPage;
