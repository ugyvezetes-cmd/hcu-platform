import { SetMetadata } from '@nestjs/common';

export type UserRole =
  | 'admin'
  | 'project_developer'
  | 'ekr_auditor'
  | 'registry_operator'
  | 'konyvvizsgalo'
  | 'apportor';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
