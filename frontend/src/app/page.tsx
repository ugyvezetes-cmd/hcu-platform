'use client';

import Link from 'next/link';
import { ArrowRight, Leaf, TrendingUp, Shield, Users, Zap } from 'lucide-react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { CarbonPriceChart } from '@/components/CarbonPriceChart';
import { useStatistics } from '@/hooks/useStatistics';
import { LoadingState } from '@/components/ui/Spinner';
import { formatNumber, formatCO2 } from '@/lib/formatters';

const HomePage = () => {
  const { statistics, isLoading } = useStatistics();

  const features = [
    {
      icon: <Shield size={32} className="text-hcu-primary" />,
      title: 'Tanúsított Nyilvántartás',
      description: 'Az EU CRCF-nek megfelelő biztonságos és átlátható szénkredit-nyilvántartás',
    },
    {
      icon: <TrendingUp size={32} className="text-hcu-primary" />,
      title: 'Projekt Ellenőrzés',
      description: 'Professzionális EKR auditorok által végzett projektverifikáció és monitoring',
    },
    {
      icon: <Zap size={32} className="text-hcu-primary" />,
      title: 'Apport Kezelés',
      description: 'Szénkredites apport kezelés könyvvizsgálói felülvizsgálattal és cégbírósági benyújtással',
    },
  ];

  return (
    <>
      <Header />

      <main>
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-hcu-primary to-hcu-secondary text-white py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                  Magyarország Szénkredit Nyilvántartása
                </h1>
                <p className="text-xl text-gray-100 mb-8 leading-relaxed">
                  Az HCU platform a magyar szénkredit-tanúsítási és nyilvántartási rendszer, amely az EU Szénkredites Szabályozási Keretrendszer (EU CRCF) alapján működik.
                </p>
                <div className="flex gap-4">
                  <Link href="/public/registry">
                    <Button variant="accent" size="lg">
                      Nyilvántartás megtekintése
                      <ArrowRight size={20} className="ml-2" />
                    </Button>
                  </Link>
                  <Link href="/auth/register">
                    <Button variant="outline" size="lg" className="text-white border-white hover:bg-white/10">
                      Regisztráció
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="hidden md:block">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-8 border border-white/20">
                  <Leaf size={64} className="text-hcu-accent mb-4" />
                  <p className="text-lg">Elkötelezettség a fenntartható fejlődés felé</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CO2 Price Chart Section */}
        <section className="py-16 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <CarbonPriceChart />
          </div>
        </section>

        {/* Statistics Section */}
        {isLoading ? (
          <section className="py-20 bg-white">
            <LoadingState message="Statisztikák betöltése..." />
          </section>
        ) : statistics ? (
          <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <h2 className="text-4xl font-bold text-gray-900 mb-4">Nyilvántartás Statisztikái</h2>
                <p className="text-xl text-gray-600">Az HCU platform aktív közreműködése a klímavédelemben</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <Card className="text-center">
                  <CardBody>
                    <div className="text-4xl font-bold text-hcu-primary mb-2">
                      {formatNumber(statistics.totalHcuIssued)}
                    </div>
                    <p className="text-gray-600 font-medium">HCU Kibocsátva</p>
                  </CardBody>
                </Card>

                <Card className="text-center">
                  <CardBody>
                    <div className="text-4xl font-bold text-hcu-primary mb-2">
                      {formatNumber(statistics.totalProjects)}
                    </div>
                    <p className="text-gray-600 font-medium">Aktív Projektek</p>
                  </CardBody>
                </Card>

                <Card className="text-center">
                  <CardBody>
                    <div className="text-3xl font-bold text-hcu-primary mb-2">
                      {formatCO2(statistics.totalEmissionReductions)}
                    </div>
                    <p className="text-gray-600 font-medium">Kibocsátás-csökkentés</p>
                  </CardBody>
                </Card>

                <Card className="text-center">
                  <CardBody>
                    <div className="text-4xl font-bold text-hcu-primary mb-2">
                      {formatNumber(statistics.activeProjects)}
                    </div>
                    <p className="text-gray-600 font-medium">Aktív Projektek</p>
                  </CardBody>
                </Card>
              </div>
            </div>
          </section>
        ) : null}

        {/* Features Section */}
        <section className="py-20 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Fő Funkciók</h2>
              <p className="text-xl text-gray-600">A platform szolgáltatásai</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {features.map((feature, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardBody>
                    <div className="mb-4">{feature.icon}</div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-16 bg-hcu-primary text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Csatlakozzon a Klímavédelemhez
            </h2>
            <p className="text-xl text-gray-100 mb-8 max-w-2xl mx-auto">
              Regisztráljon projektfejlesztőként vagy auditáljon projekteket a platform segítségével.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/auth/register">
                <Button variant="accent" size="lg">
                  Regisztráció most
                </Button>
              </Link>
              <Link href="/public/about">
                <Button
                  variant="outline"
                  size="lg"
                  className="text-white border-white hover:bg-white/10"
                >
                  További Információk
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default HomePage;
