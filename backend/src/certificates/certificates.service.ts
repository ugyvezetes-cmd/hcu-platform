import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import PDFDocument = require('pdfkit');
import { Project } from '../projects/entities/project.entity';

export interface CertificateResult {
  buffer: Buffer | null;
  filename: string;
}

@Injectable()
export class CertificatesService {
  private readonly logger = new Logger(CertificatesService.name);

  constructor(
    @InjectRepository(Project)
    private readonly projectsRepository: Repository<Project>,
  ) {}

  async issueCertificate(projectId: string): Promise<CertificateResult> {
    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
    });

    if (!project) {
      return { buffer: null, filename: '' };
    }

    const buffer = await this.generatePdf(project);
    const filename = `HCU-Certificate-${project.id}.pdf`;

    this.logger.log(`Issued certificate for project ${projectId}`);
    return { buffer, filename };
  }

  private generatePdf(project: any): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const chunks: Buffer[] = [];

        doc.on('data', (chunk: Buffer) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        doc
          .fontSize(24)
          .text('Hungarian Carbon Unit (HCU)', { align: 'center' })
          .moveDown(0.3)
          .fontSize(18)
          .text('Certificate of Issuance', { align: 'center' })
          .moveDown(1);

        doc
          .fontSize(12)
          .text(`Certificate ID: HCU-${project.id}`)
          .text(`Issued at: ${new Date().toISOString()}`)
          .moveDown(1);

        doc
          .fontSize(14)
          .text('Project Details', { underline: true })
          .moveDown(0.5)
          .fontSize(12)
          .text(`Name: ${project.name ?? '-'}`)
          .text(`Sector: ${project.sector ?? '-'}`)
          .text(`Status: ${project.status ?? '-'}`)
          .text(`Location: ${project.location ?? '-'}`)
          .text(
            `Estimated HCU: ${project.estimatedHcu ?? project.estimated_hcu ?? '-'}`,
          )
          .moveDown(2);

        doc
          .fontSize(10)
          .fillColor('gray')
          .text(
            'This certificate confirms the issuance of Hungarian Carbon Units for the above project under the HCU Platform registry.',
            { align: 'center' },
          );

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}
