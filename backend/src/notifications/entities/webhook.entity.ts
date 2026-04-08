import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum WebhookEvent {
  PROJECT_CREATED = 'project.created',
  PROJECT_SUBMITTED = 'project.submitted',
  PROJECT_VALIDATED = 'project.validated',
  PROJECT_REGISTERED = 'project.registered',
  HCU_ISSUED = 'hcu.issued',
  HCU_TRANSFERRED = 'hcu.transferred',
  HCU_RETIRED = 'hcu.retired',
  VERIFICATION_COMPLETED = 'verification.completed',
  APPORT_REGISTERED = 'apport.registered',
}

@Entity('webhooks')
export class Webhook extends BaseEntity {
  @Column({ type: 'uuid' })
  organizationId: string;

  @Column({ type: 'varchar', length: 500 })
  url: string;

  @Column({ type: 'simple-array' })
  events: WebhookEvent[];

  @Column({ type: 'varchar', length: 255, nullable: true })
  secret?: string; // HMAC secret for verification

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'date', nullable: true })
  lastTriggeredAt?: Date;

  @Column({ type: 'integer', default: 0 })
  failureCount: number;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;
}
