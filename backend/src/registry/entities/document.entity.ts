import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum DocumentType {
  PROJECT_DOCUMENT = 'project_document',
  VERIFICATION_REPORT = 'verification_report',
  METHODOLOGY = 'methodology',
  STANDARD = 'standard',
  GUIDANCE = 'guidance',
}

@Entity('documents')
export class Document extends BaseEntity {
  @Column({ type: 'enum', enum: DocumentType })
  type: DocumentType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'uuid', nullable: true })
  projectId?: string;

  @Column({ type: 'uuid', nullable: true })
  verificationId?: string;

  @Column({ type: 'varchar', length: 255 })
  fileName: string;

  @Column({ type: 'varchar', length: 100 })
  fileType: string; // pdf, docx, etc

  @Column({ type: 'bigint' })
  fileSize: number;

  @Column({ type: 'varchar', length: 255 })
  storageUrl: string;

  @Column({ type: 'boolean', default: true })
  public: boolean;

  @Column({ type: 'date' })
  uploadedDate: Date;

  @Column({ type: 'uuid', nullable: true })
  uploadedByUserId?: string;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;
}
