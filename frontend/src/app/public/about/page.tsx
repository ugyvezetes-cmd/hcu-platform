import Link from 'next/link';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Shield, Globe, Users, Zap } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Header */}
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">Az HCU Platform Rólunk</h1>
        <p className="text-xl text-gray-600">
          Magyarország szénkredites nyilvántartási és tanúsítási rendszere az EU CRCF alapján
        </p>
      </div>

      {/* Overview Section */}
      <Card className="mb-8">
        <CardHeader>
          <h2 className="text-2xl font-bold text-gray-900">A Platform Célja</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            Az HCU (Hungarian Carbon Unit) platform a magyar szénkredit-nyilvántartás és
            tanúsítási rendszere, amely az Európai Unió Szénkredites Szabályozási
            Keretrendszere (EU CRCF - EU Carbon Removal Certification Framework) alapján
            működik.
          </p>
          <p className="text-gray-700 leading-relaxed">
            A platform célja az olyan kibocsátáscsökkentési vagy szénmegkötési projekteket
            tanúsítani és nyilvántartani, amelyek megfelelnek az EU szigorú minőségi és
            ellenőrzési követelményeinek.
          </p>
        </CardBody>
      </Card>

      {/* Legal Basis Section */}
      <Card className="mb-8">
        <CardHeader>
          <h2 className="text-2xl font-bold text-gray-900">Jogi Alap</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            Az HCU platform a következő magyar jogszabályok alapján működik:
          </p>
          <ul className="space-y-3 list-disc list-inside">
            <li className="text-gray-700">
              <strong>Polgári Törvénykönyv (Ptk.)</strong> - A szervezetek és szerződések
              jogi keretei
            </li>
            <li className="text-gray-700">
              <strong>Számviteli törvény</strong> - A szervezetek pénzügyi beszámolási
              kötelezettségei
            </li>
            <li className="text-gray-700">
              <strong>EU CRCF Rendelet</strong> - Az Unió szénkredites minőségi
              követelményei
            </li>
          </ul>
        </CardBody>
      </Card>

      {/* Core Processes Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Fő Folyamatok</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Project Registration */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Projektregisztráció</h3>
            </CardHeader>
            <CardBody className="space-y-3 text-gray-700">
              <p>
                A projektfejlesztők az alábbi adatokkal regisztrálhatják projektjeiket:
              </p>
              <ul className="space-y-2 list-disc list-inside text-sm">
                <li>Projekt alapadatai és leírása</li>
                <li>Metodológia választása (ACM, Tool formátum)</li>
                <li>Kibocsátási alapadatok és becslések</li>
                <li>Beruházási információk</li>
                <li>Támogató dokumentumok</li>
              </ul>
            </CardBody>
          </Card>

          {/* Verification Process */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Ellenőrzési Folyamat</h3>
            </CardHeader>
            <CardBody className="space-y-3 text-gray-700">
              <p>
                Az EKR auditorok (EBOD-ban jegyzett szakértők) az alábbiak szerint
                ellenőriznek:
              </p>
              <ul className="space-y-2 list-disc list-inside text-sm">
                <li>Metodológiai megfelelőség</li>
                <li>Adatminőség és validáció</li>
                <li>Kibocsátásbecslések helyessége</li>
                <li>Dokumentációs kompletítség</li>
                <li>EU CRCF megfelelőség</li>
              </ul>
            </CardBody>
          </Card>

          {/* HCU Issuance */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">HCU Kibocsátás</h3>
            </CardHeader>
            <CardBody className="space-y-3 text-gray-700">
              <p>
                Az ellenőrzést követően az alábbi feltételek mellett kerülhet sor HCU
                kibocsátásra:
              </p>
              <ul className="space-y-2 list-disc list-inside text-sm">
                <li>Sikeres projektellenőrzés</li>
                <li>Projektverifíkáció tanúsítvány</li>
                <li>Monitorozási adatok validálása</li>
                <li>Kibocsátások rögzítése</li>
                <li>Tanúsítványok generálása</li>
              </ul>
            </CardBody>
          </Card>

          {/* Apport Process */}
          <Card>
            <CardHeader>
              <h3 className="text-lg font-semibold text-gray-900">Apport Kezelés</h3>
            </CardHeader>
            <CardBody className="space-y-3 text-gray-700">
              <p>
                Az apportőrök szénkrediteket apportálhatnak az alábbi folyamattal:
              </p>
              <ul className="space-y-2 list-disc list-inside text-sm">
                <li>Apportálendő HCU-k kiválasztása</li>
                <li>Értékelési szakértő által történő értékelés</li>
                <li>Könyvvizsgáló által történő felülvizsgálat</li>
                <li>Részvényesi határozat szükségessége</li>
                <li>Cégbíróság felé benyújtás</li>
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Auditor Requirements Section */}
      <Card className="mb-8">
        <CardHeader>
          <h2 className="text-2xl font-bold text-gray-900">EKR Auditor Követelmények</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            Az EKR (Emisszió Kezelő Rendszer) auditoroknak teljesíteniük kell az alábbi
            követelményeket:
          </p>
          <ul className="space-y-3 list-disc list-inside text-gray-700">
            <li>
              <strong>Alapprofesszió:</strong> Mérnök, közgazdász, vagy környezetspecialista
              végzettség
            </li>
            <li>
              <strong>Szakmai tapasztalat:</strong> Legalább 5 év tapasztalat a
              szénkredites vagy klímaprojektekben
            </li>
            <li>
              <strong>NAH akkreditáció:</strong> Az EBOD-ban történő regisztráció és
              akkreditáció
            </li>
            <li>
              <strong>EU CRCF tanúsítás:</strong> Az EU CRCF szabályrendszer ismerete
            </li>
            <li>
              <strong>Független pozíció:</strong> Függetlenség az ellenőrzendő projekttől
            </li>
          </ul>
        </CardBody>
      </Card>

      {/* NAH Accreditation Section */}
      <Card className="mb-8">
        <CardHeader>
          <h2 className="text-2xl font-bold text-gray-900">NAH Akkreditáció</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-gray-700 leading-relaxed">
            A NAH (Nemzeti Akkreditálási Hatóság) biztosítja az EKR auditorok és
            szervezetek akkreditációját. Az akkreditációs folyamat biztosítja:
          </p>
          <ul className="space-y-3 list-disc list-inside text-gray-700">
            <li>Auditorok megfelelő képzettségét és tapasztalatát</li>
            <li>Az ellenőrzések függetlenségét</li>
            <li>A minőségellenőrzési rendszerek meglétét</li>
            <li>Az EU CRCF feltételek teljesítését</li>
            <li>A szakmai etikai normák betartását</li>
          </ul>
        </CardBody>
      </Card>

      {/* Features Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Platform Jellemzői</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardBody className="flex gap-4">
              <Shield size={32} className="text-hcu-primary flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Biztonság</h3>
                <p className="text-gray-600 text-sm">
                  Titkosított adatátvitel és tárolás, EU szabványoknak megfelelő
                  adatkezelés
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex gap-4">
              <Globe size={32} className="text-hcu-primary flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Transzparencia</h3>
                <p className="text-gray-600 text-sm">
                  Nyilvános nyilvántartás, projektinformációk szabad hozzáférése
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex gap-4">
              <Users size={32} className="text-hcu-primary flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Együttműködés</h3>
                <p className="text-gray-600 text-sm">
                  Projektfejlesztők, auditorok, szervezetek közötti zökkenőmentes
                  kommunikáció
                </p>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody className="flex gap-4">
              <Zap size={32} className="text-hcu-primary flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Hatékonyság</h3>
                <p className="text-gray-600 text-sm">
                  Automatizált folyamatok, digitális dokumentumkezelés, gyors feldolgozás
                </p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-hcu-primary text-white rounded-lg p-8 text-center">
        <h2 className="text-2xl font-bold mb-4">Csatlakozzon az HCU Platformhoz</h2>
        <p className="text-lg text-gray-100 mb-6">
          Szénkreditek regisztrálása, ellenőrzése vagy apportálása
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/auth/register">
            <Button variant="accent" size="lg">
              Regisztráció
            </Button>
          </Link>
          <Link href="/">
            <Button
              variant="outline"
              size="lg"
              className="text-white border-white hover:bg-white/10"
            >
              Vissza a kezdőoldalra
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
