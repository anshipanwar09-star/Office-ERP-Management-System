# Migration Scripts

This directory contains database migration scripts for the Office ERP system.

## Available Scripts

### migrateTeamIds.js

**Purpose**: Generate proper Team IDs for existing teams that don't have them.

**Description**: This script finds all teams without a valid Team ID (format: TEAM-{DEPARTMENT_CODE}-{SEQUENCE_NUMBER}) and generates proper IDs for them using the new department-based code system.

**Usage**:
```bash
# From the Backend directory
node scripts/migrateTeamIds.js

# Or with environment variable
MONGODB_URI=mongodb://localhost:27017/office-erp node scripts/migrateTeamIds.js
```

**What it does**:
1. Connects to the MongoDB database
2. Finds all teams without proper Team IDs
3. Groups teams by department
4. Generates sequential Team IDs per department
5. Updates each team with the new Team ID
6. Provides a summary report

**Team ID Format**: `TEAM-{DEPARTMENT_CODE}-{SEQUENCE_NUMBER}`

**Examples**:
- TEAM-DEV-001 (First Development team)
- TEAM-HR-001 (First HR team)
- TEAM-DEV-002 (Second Development team)
- TEAM-QA-001 (First QA team)

**Department Codes**:
- DEV = Development
- HR = Human Resources
- QA = Quality Assurance
- FIN = Finance
- MKT = Marketing
- SAL = Sales
- DES = Design
- IT = IT Support
- OPS = Operations
- ADM = Administration
- GEN = Generic (fallback)

**Important Notes**:
- This script is idempotent - it can be run multiple times safely
- It only updates teams without proper Team IDs
- Existing valid Team IDs are never changed
- Sequence numbers are calculated per department
- Archived/deleted teams are included in sequence calculation to prevent ID reuse

**When to run**:
- After updating the Team model with the new ID generation system
- When you notice teams without proper Team IDs
- After database restoration from backup

**Rollback**:
If you need to rollback, you would need to restore from a database backup taken before running the migration. This script does not create a backup automatically.