'use client';

import { useState } from 'react';
import { useHcu } from '@/hooks/useHcu';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { LoadingState, Spinner } from '@/components/ui/Spinner';
import { Badge } from '@/components/ui/Badge';
import { HCU_STATUSES } from '@/lib/constants';
import { formatDate_, formatHcuSerialNumber } from '@/lib/formatters';
import { Search } from 'lucide-react';

const SearchPage = () => {
  const [searchInput, setSearchInput] = useState('');
  const { hcuUnit, isLoading, error, searchHcu } = useHcu();
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);

    if (searchInput.trim()) {
      await searchHcu(searchInput);
    }
  };

  const statusConfig = hcuUnit
    ? HCU_STATUSES[hcuUnit.status]
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">HCU Keresés</h1>
        <p className="text-xl text-gray-600">
          Keresse meg az HCU egységeket a sorozatszámuk alapján
        </p>
      </div>

      {/* Search Form */}
      <Card className="mb-8">
        <CardBody>
          <form onSubmit={handleSearch} className="flex gap-2">
            <Input
              type="text"
              placeholder="HCU sorozatszám (pl. HU-HCU-2024-ABCD1234)"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              icon={<Search size={18} />}
              className="flex-1"
              fullWidth
            />
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isLoading}
              className="px-8"
            >
              {isLoading ? <Spinner size="sm" color="white" /> : 'Keresés'}
            </Button>
          </form>
        </CardBody>
      </Card>

      {/* Results */}
      {isLoading && <LoadingState message="HCU keresése..." />}

      {error && hasSearched && (
        <Alert variant="error" title="Keresési hiba">
          {error.message}
        </Alert>
      )}

      {hcuUnit && hasSearched && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-start gap-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">HCU Egység</p>
                  <h2 className="text-2xl font-bold text-gray-900">
                    {formatHcuSerialNumber(hcuUnit.serialNumber)}
                  </h2>
                </div>
                {statusConfig && (
                  <Badge
                    variant="custom"
                    color={statusConfig.color}
                    className="text-base px-4 py-2"
                  >
                    {statusConfig.label}
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardBody className="space-y-6">
              {/* Basic Information */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Alapadatok</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Kibocsátás dátuma</p>
                    <p className="font-semibold">
                      {formatDate_(hcuUnit.issuanceDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Vintage</p>
                    <p className="font-semibold">{hcuUnit.vintage}</p>
                  </div>
                </div>
              </div>

              {/* Project Information */}
              {hcuUnit.project && (
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Projekt információ</h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Projekt</p>
                      <p className="font-semibold">{hcuUnit.project.title}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Projekt kód</p>
                      <p className="font-semibold">{hcuUnit.project.code}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Ownership */}
              {hcuUnit.ownerOrganization && (
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Jelenlegi tulajdonos</h3>
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Szervezet</p>
                    <p className="font-semibold">
                      {hcuUnit.ownerOrganization.name}
                    </p>
                  </div>
                </div>
              )}

              {/* Certificate Information */}
              {hcuUnit.certificates && hcuUnit.certificates.length > 0 && (
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4">Tanúsítás</h3>
                  <div className="space-y-3">
                    {hcuUnit.certificates.map((cert, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-gray-50 rounded border border-gray-200"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <p className="text-gray-500 text-sm mb-1">
                              Tanúsított dátuma
                            </p>
                            <p className="font-semibold">
                              {formatDate_(cert.verificationDate)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-gray-500 text-sm mb-1">Auditor</p>
                            <p className="font-semibold">
                              {cert.auditor.firstName} {cert.auditor.lastName}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Retirement Information */}
              {hcuUnit.status === 'RETIRED' && (
                <div className="pt-4 border-t border-gray-200 bg-purple-50 p-4 rounded">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Nyugdíjazás információ
                  </h3>
                  <div className="space-y-2">
                    <div>
                      <p className="text-gray-500 text-sm mb-1">Nyugdíjazás dátuma</p>
                      <p className="font-semibold">
                        {hcuUnit.retirementDate
                          ? formatDate_(hcuUnit.retirementDate)
                          : 'N/A'}
                      </p>
                    </div>
                    {hcuUnit.retirementReason && (
                      <div>
                        <p className="text-gray-500 text-sm mb-1">Oka</p>
                        <p className="font-semibold">{hcuUnit.retirementReason}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Apport Information */}
              {hcuUnit.apportRecord && (
                <div className="pt-4 border-t border-gray-200 bg-indigo-50 p-4 rounded">
                  <h3 className="font-semibold text-gray-900 mb-3">
                    Apport információ
                  </h3>
                  <div>
                    <p className="text-gray-500 text-sm mb-1">Apport rekord ID</p>
                    <p className="font-semibold">
                      {hcuUnit.apportRecord.id.slice(0, 8)}
                    </p>
                  </div>
                </div>
              )}

              {/* Transactions */}
              {hcuUnit.transactions && hcuUnit.transactions.length > 0 && (
                <div className="pt-4 border-t border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Tranzakciók ({hcuUnit.transactions.length})
                  </h3>
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {hcuUnit.transactions.map((tx, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-gray-50 rounded border border-gray-200 text-sm"
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <Badge variant="primary" className="mb-2">
                              {tx.transactionType}
                            </Badge>
                            {tx.fromOrganization && (
                              <p className="text-gray-600">
                                Forrás: {tx.fromOrganization.name}
                              </p>
                            )}
                            {tx.toOrganization && (
                              <p className="text-gray-600">
                                Cél: {tx.toOrganization.name}
                              </p>
                            )}
                          </div>
                          <p className="text-gray-500 text-xs whitespace-nowrap">
                            {formatDate_(tx.transactionDate)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      )}

      {!hasSearched && (
        <div className="text-center py-12">
          <Search size={48} className="text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Kereséshez adjon meg egy HCU sorozatszámot</p>
        </div>
      )}

      {hasSearched && !hcuUnit && !isLoading && !error && (
        <Alert variant="warning" title="Nincs eredmény">
          Nem találtunk HCU egységet a megadott sorozatszámmal.
        </Alert>
      )}
    </div>
  );
};

export default SearchPage;
