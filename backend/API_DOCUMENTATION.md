# HCU Platform API Documentation

Hungarian Carbon Unit (HCU) carbon credit certification system for managing carbon credits lifecycle.

## Base URL
```
http://localhost:3000/api
```

## Authentication
All endpoints except public registry endpoints require Bearer token authentication:
```
Authorization: Bearer <JWT_TOKEN>
```

## Modules Overview

### 1. Projects Module (`/projects`)

Manages carbon credit project lifecycle with state machine transitions.

#### Project Statuses
- `draft` - Initial state
- `submitted` - Submitted for validation
- `under_review` - Under admin review
- `validated` - Validated and approved
- `registered` - Registered in the system
- `monitoring` - In active monitoring period
- `verification_pending` - Awaiting verification
- `verified` - Verification completed
- `completed` - Project completed
- `suspended` - Temporarily suspended
- `rejected` - Rejected

#### Endpoints

**Create Project**
```
POST /projects
Body: CreateProjectDto
Response: ProjectResponseDto
Roles: project_developer, admin
```

**List Projects**
```
GET /projects
Query: ProjectQueryDto (sector, status, organizationId, page, limit, search)
Response: ProjectsPaginatedResponseDto
```

**Get Project Details**
```
GET /projects/:id
Response: ProjectResponseDto
```

**Update Project**
```
PATCH /projects/:id
Body: UpdateProjectDto
Response: ProjectResponseDto
Roles: owner, admin
Note: Only draft/rejected projects can be updated
```

**Submit Project for Validation**
```
POST /projects/:id/submit
Response: ProjectResponseDto
Roles: project_developer
```

**Validate Project**
```
POST /projects/:id/validate
Body: { approved: boolean, comments?: string }
Response: ProjectResponseDto
Roles: admin, registry_operator
```

**Register Project**
```
POST /projects/:id/register
Response: ProjectResponseDto
Roles: admin, registry_operator
```

**Get Monitoring Data**
```
GET /projects/:id/monitoring
Response: Monitoring data object
```

**Submit Monitoring Report**
```
POST /projects/:id/monitoring
Body: Monitoring data
Response: ProjectResponseDto
```

---

### 2. HCU Module (`/hcu`)

Manages HCU (Hungarian Carbon Unit) issuance, transfers, and retirement.

#### HCU Serial Number Format
```
HU-HCU-[SECTOR]-[YEAR]-[PROJECT_CODE]-[NNNNNN]
Example: HU-HCU-RE-2024-a1b2c3d4-000001
```

#### Buffer Pool Allocation (% of issued HCUs)
- Energy Efficiency (EE): 10%
- Renewable Energy (RE): 15%
- Biomass and Biofuels (BU): 10%
- Waste Management (WM): 20%
- Agriculture (AG): 25%
- Transportation (TR): 15%

#### Endpoints

**Issue HCU Units**
```
POST /hcu/issue
Body: { projectId, vintageYear, quantity }
Response: HCUResponseDto
Roles: admin, registry_operator
```

**List HCU Units**
```
GET /hcu
Query: HCUQueryDto (status, projectId, serialNumber, ownerId, vintageYear, page, limit)
Response: HCUPaginatedResponseDto
```

**Get HCU Details**
```
GET /hcu/:id
Response: HCUResponseDto with transfer history
```

**Lookup by Serial Number**
```
GET /hcu/serial/:serialNumber
Response: HCUResponseDto
```

**Transfer HCU**
```
POST /hcu/:id/transfer
Body: { toUserId, toOrgId, notes? }
Response: HCUResponseDto
Roles: current owner
```

**Retire HCU**
```
POST /hcu/:id/retire
Body: { reason, reference }
Response: HCUResponseDto
Roles: admin, registry_operator
```

**Cancel HCU**
```
POST /hcu/:id/cancel
Body: { reason }
Response: HCUResponseDto
Roles: admin, registry_operator
Note: Only for issued/pending_issuance units
```

**Get Statistics**
```
GET /hcu/statistics
Response: HCUStatisticsDto
```

---

### 3. Verification Module (`/verifications`)

Third-party verification of emission reductions.

#### Finding Types
- `CAR` - Corrective Action Request (critical issues)
- `CL` - Clarification (information clarification)
- `FAR` - Forward Action Request (future improvements)

#### Verification Opinions
- `unqualified` - Unconditional verification
- `qualified` - Verification with minor findings
- `adverse` - Unable to verify as presented
- `disclaimer` - Cannot form opinion

#### Endpoints

**Create Verification**
```
POST /verifications
Body: { projectId, verificationStartDate, verificationEndDate? }
Response: VerificationResponseDto
Roles: ekr_auditor
```

**List Verifications**
```
GET /verifications
Query: { projectId?, status?, page, limit }
Response: VerificationPaginatedResponseDto
```

**Get Verification Details**
```
GET /verifications/:id
Response: VerificationResponseDto with findings
```

**Update Verification**
```
PATCH /verifications/:id
Body: Partial update data
Response: VerificationResponseDto
Note: Draft only
```

**Start Verification**
```
POST /verifications/:id/start
Response: VerificationResponseDto
```

**Add Finding**
```
POST /verifications/:id/findings
Body: { type (CAR|CL|FAR), severity (critical|major|minor), description }
Response: VerificationResponseDto
```

**Update Finding Status**
```
PATCH /verifications/:id/findings/:findingId
Body: { closureNotes }
Response: VerificationResponseDto
```

**Complete Verification**
```
POST /verifications/:id/complete
Body: { opinionType, verificationStatement, emissionReductionVerified }
Response: VerificationResponseDto
Roles: admin, registry_operator
```

**Reject Verification**
```
POST /verifications/:id/reject
Body: { rejectionReason }
Response: VerificationResponseDto
```

---

### 4. Apport Module (`/apport`)

Hungarian asset contribution (apport) management with legal compliance.

#### Apport Valuation Methods
- `market` - Market value method
- `dcf` - Discounted Cash Flow method
- `cost` - Cost-based valuation

#### Legal References
- Szt. 23.§ - Accounting for contributed assets
- Szt. 47.§(3) - Depreciation regulations
- Ptk. 3:10.§, 3:99.§, 3:161.§ - Civil Code provisions

#### Endpoints

**Create Apport Record**
```
POST /apport
Body: { organizationId, description }
Response: ApportResponseDto
Roles: apportor, admin
```

**List Apport Records**
```
GET /apport
Query: { orgId?, status?, page, limit }
Response: ApportPaginatedResponseDto
```

**Get Apport Details**
```
GET /apport/:id
Response: ApportResponseDto
```

**Submit Valuation**
```
POST /apport/:id/valuation
Body: { method (market|dcf|cost), marketValue?, dcfValue?, costValue?, methodology? }
Response: ApportResponseDto
```

**Submit Könyvvizsgáló Review**
```
POST /apport/:id/konyvvizsgalo-review
Body: { approved, notes? }
Response: ApportResponseDto
Roles: konyvvizsgalo (auditor)
```

**Record Shareholders Approval**
```
POST /apport/:id/shareholders-approve
Body: { resolution }
Response: ApportResponseDto
```

**Submit to Cégbíróság (Court)**
```
POST /apport/:id/submit-court
Body: { caseNumber }
Response: ApportResponseDto
Roles: admin, registry_operator
```

**Register Completion**
```
POST /apport/:id/register
Response: ApportResponseDto
Auto-generates accounting entries (T 114/K 411-412, T 571/K 119)
```

**Get Accounting Entries**
```
GET /apport/:id/accounting-entries
Response: { recordId, entries[], legalReferences }
```

---

### 5. Public Registry Module (`/registry`)

Public-access registry for projects and HCU verification (no authentication required).

#### Endpoints

**List Public Projects**
```
GET /registry/projects
Query: { sector?, status?, searchTerm?, page, limit }
Response: Paginated public project list
Note: Only registered projects visible
```

**Get Public Project Details**
```
GET /registry/projects/:id
Response: Public project details
```

**Search HCU Units**
```
GET /registry/hcu/search
Query: { serialNumber, sector?, vintageYear? }
Response: HCU details
```

**Verify HCU Authenticity**
```
GET /registry/hcu/:serialNumber/verify
Response: {
  valid: boolean,
  serialNumber,
  status,
  projectId,
  vintageYear,
  quantity,
  issuanceDate,
  retirementDate?,
  chainOfCustody: string[]
}
```

**Get Registry Statistics**
```
GET /registry/statistics
Response: {
  projects: { totalProjects, projectedEmissionReduction, ... },
  hcu: { totalIssued, totalRetired, ... },
  lastUpdated
}
```

**Get Statistics by Sector**
```
GET /registry/statistics/by-sector
Response: { projectsBySector, hcuBySector }
```

**Get Statistics by Year**
```
GET /registry/statistics/by-year
Response: { projectsByYear, hcuByYear }
```

**List Methodologies**
```
GET /registry/methodologies
Query: { active? }
Response: Methodology[]
```

**Get Methodology Details**
```
GET /registry/methodologies/:id
Response: Methodology
```

---

### 6. Reporting Module (`/reporting`)

Admin reporting and audit trails (requires admin role).

#### Endpoints

**Get Admin Dashboard**
```
GET /reporting/dashboard
Response: {
  summary: { totalProjects, totalHCUUnits, ... },
  projectsByStatus,
  hcusByStatus,
  topSectors,
  recentActivity
}
Roles: admin
```

**Export Projects**
```
GET /reporting/projects/export
Query: { format: 'csv' | 'xlsx' }
Response: File download
Roles: admin
```

**Export HCU Units**
```
GET /reporting/hcu/export
Query: { format: 'csv' | 'xlsx' }
Response: File download
Roles: admin
```

**Query Audit Trail**
```
GET /reporting/audit-trail
Query: { entityType?, entityId?, startDate?, endDate?, page, limit }
Response: {
  data: AuditTrail[],
  total,
  page,
  limit
}
Roles: admin, konyvvizsgalo
```

**Get Könyvvizsgáló Summary**
```
GET /reporting/konyvvizsgalo/summary
Query: { organizationId }
Response: {
  organizationId,
  projectCount,
  registeredProjects,
  verifiedProjects,
  recentVerifications,
  totalHCUIssuanceQuantity,
  hcuByStatus
}
Roles: konyvvizsgalo
```

---

### 7. Notifications Module (`/notifications`)

Webhook management for event notifications.

#### Webhook Events
- `project.created`
- `project.submitted`
- `project.validated`
- `project.registered`
- `hcu.issued`
- `hcu.transferred`
- `hcu.retired`
- `verification.completed`
- `apport.registered`

#### Endpoints

**List Webhook Subscriptions**
```
GET /notifications/webhooks
Query: { organizationId }
Response: Webhook[]
```

**Create Webhook Subscription**
```
POST /notifications/webhooks
Body: { organizationId, url, events[], secret? }
Response: Webhook
```

**Test Webhook**
```
POST /notifications/webhooks/:id/test
Response: { success, statusCode?, error? }
```

**Delete Webhook Subscription**
```
DELETE /notifications/webhooks/:id
Response: 204 No Content
```

---

## Error Responses

All error responses follow this format:

```json
{
  "statusCode": 400,
  "message": "Error message",
  "error": "BadRequest"
}
```

### Common HTTP Status Codes
- `200` - OK
- `201` - Created
- `204` - No Content
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `409` - Conflict
- `500` - Internal Server Error

---

## Database Schema

### Entities

**Projects**
- id (UUID)
- title, description
- sector (enum)
- status (enum)
- methodology, location
- investmentAmount, estimatedEmissionReduction
- baselineData, additionalityProof
- projectStartDate, projectEndDate
- organizationId, createdByUserId
- verifiedEmissionReduction, reviewComments
- metadata (JSON)

**HCU Units**
- id (UUID)
- serialNumber (unique)
- projectId, status (enum)
- vintageYear, quantity
- currentOwnerId, currentOwnerOrgId
- issuerOrgId
- issuanceDate, retirementDate
- retirementReason, cancellationReason
- transferHistory (JSON array)
- metadata (JSON)

**Transactions**
- id (UUID)
- type (ISSUANCE, TRANSFER, RETIREMENT, CANCELLATION)
- hcuUnitId, fromUserId, toUserId
- quantity, notes
- blockchainHash, verified

**Buffer Pools**
- id (UUID)
- sectorCode, vintageYear
- totalAllocated, usedAmount
- percentageAllocation

**Verifications**
- id (UUID)
- projectId, status (enum)
- verifierUserId, verifierOrgId
- verificationStartDate, verificationEndDate
- verifiedEmissionReduction
- opinionType (enum)
- materialityThreshold (default 5%)
- findings (JSON array)
- metadata (JSON)

**Apport Records**
- id (UUID)
- organizationId, appointorUserId, status (enum)
- description, valuedAmount
- valuationMethod, valuationMethodology
- konyvvizsgaloUserId, konyvvizsgaloApproved
- shareholdersApprovalDate, cegbirosagCaseNumber
- accountingEntries (JSON array)
- legalReferences (JSON)

**Audit Trails**
- id (UUID)
- action (enum), entityType, entityId
- userId, userName
- changes (JSON)
- ipAddress
- metadata (JSON)

**Webhooks**
- id (UUID)
- organizationId, url
- events (array)
- secret, active
- lastTriggeredAt, failureCount
- metadata (JSON)

---

## Environment Variables

```
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=password
DB_NAME=hcu_platform
CORS_ORIGIN=*
```

---

## Deployment

The system is built with NestJS and TypeORM, using PostgreSQL database.

### Docker Setup
```bash
docker-compose up -d
npm install
npm run start:dev
```

### Production
```bash
npm run build
npm run start:prod
```

---

## Security

- All sensitive endpoints require JWT authentication
- Webhook signatures use HMAC-SHA256
- Database passwords and secrets stored in environment variables
- CORS enabled for specified origins only
- Input validation on all endpoints
- SQL injection protection via TypeORM parameterized queries
