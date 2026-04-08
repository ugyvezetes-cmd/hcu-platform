import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

export enum AuditAction {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  ISSUE = 'ISSUE',
  TRANSFER = 'TRANSFER',
  RETIRE = 'RETIRE',
  SUBMIT = 'SUBMIT',
  REVIEW = 'REVIEW',
}

@Entity('audit_trails')
@Index(['entityType', 'entityId'])
@Index(['userId', 'createdAt'])
@Index(['action', 'createdAt'])
export class AuditTrail extends BaseEntity {
  @Column({ type: 'enum', enum: AuditAction })
  action: AuditAction;

  @Column({ type: 'varchar', length: 50 })
  entityType: string; // 'project', 'hcu', 'verification', etc

  @Column({ type: 'uuid' })
  entityId: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  userName?: string;

  @Column({ type: 'json' })
  changes: Record<string, any>; // Before/after values

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  ipAddress?: string;

  @Column({ type: 'json', nullable: true })
  metadata?: Record<string, any>;
}
