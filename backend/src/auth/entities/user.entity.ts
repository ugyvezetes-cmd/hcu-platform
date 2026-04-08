import {
  Entity,
  PrimaryColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Organization } from './organization.entity';

export type UserRole =
  | 'admin'
  | 'project_developer'
  | 'ekr_auditor'
  | 'registry_operator'
  | 'konyvvizsgalo'
  | 'apportor';

@Entity('users')
@Index('idx_users_email', ['email'], { unique: true })
@Index('idx_users_organization_id', ['organizationId'])
@Index('idx_users_role', ['role'])
@Index('idx_users_created_at', ['createdAt'])
export class User {
  @PrimaryColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  firstName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  lastName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  phoneNumber: string;

  @Column({
    type: 'enum',
    enum: [
      'admin',
      'project_developer',
      'ekr_auditor',
      'registry_operator',
      'konyvvizsgalo',
      'apportor',
    ],
    default: 'project_developer',
  })
  role: UserRole;

  @Column('uuid', { nullable: true })
  organizationId: string;

  @ManyToOne(() => Organization, (org) => org.users, {
    onDelete: 'SET NULL',
    lazy: false,
  })
  @JoinColumn({ name: 'organizationId' })
  organization: Organization;

  @Column({ type: 'boolean', default: false })
  isEmailVerified: boolean;

  @Column({ type: 'timestamp', nullable: true })
  emailVerifiedAt: Date;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt: Date;

  @Column({ type: 'varchar', length: 500, nullable: true })
  refreshToken: string;

  @Column({ type: 'timestamp', nullable: true })
  refreshTokenExpiresAt: Date;

  @Column({ type: 'text', nullable: true })
  metadata: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  deletedAt: Date;
}
