# Unified ID Generation System

## Overview

This document describes the unified, meaningful ID generation system implemented across all modules in the Office ERP. The system ensures consistency, readability, and maintainability of IDs throughout the application.

## ID Patterns

### Year-Based IDs
Used for entities that are created throughout the year and should reset annually.

**Format**: `{PREFIX}-{YYYY}-{SEQUENCE}`

| Module | Prefix | Sequence Digits | Example |
|--------|--------|-----------------|---------|
| Employee | EMP | 4 | EMP-2026-0001 |
| Admin | ADM | 3 | ADM-2026-001 |
| HR | HR | 3 | HR-2026-001 |
| Trainee | TRN | 4 | TRN-2026-0001 |
| Client | CLT | 3 | CLT-2026-001 |
| Project | PRJ | 3 | PRJ-2026-001 |
| Task | TSK | 3 | TSK-2026-001 |
| Leave | LEV | 3 | LEV-2026-001 |

**Behavior**:
- Sequence resets to 001 at the start of each year
- IDs are unique per year
- Easy to identify the year of creation

### Department-Based IDs
Used for entities that belong to specific departments and should have unique sequences per department.

**Format**: `{PREFIX}-{DEPT_CODE}-{SEQUENCE}`

| Module | Prefix | Sequence Digits | Example |
|--------|--------|-----------------|---------|
| Department | DEP | 3 | DEP-HR-001 |
| Team | TEAM | 3 | TEAM-DEV-001 |

**Behavior**:
- Sequence is per department
- HR departments: DEP-HR-001, DEP-HR-002
- Development departments: DEP-DEV-001, DEP-DEV-002
- IDs are unique across all departments
- Sequence never resets (unless record is deleted)

## Department Codes

| Department Name | Code |
|-----------------|------|
| Software Development | DEV |
| Development | DEV |
| Engineering | ENG |
| Quality Assurance | QA |
| Human Resources | HR |
| Finance | FIN |
| Marketing | MKT |
| Sales | SAL |
| Design | DES |
| IT Support | IT |
| Operations | OPS |
| Administration | ADM |
| *Other* | *Auto-generated (3 letters)* |

## Implementation

### Backend Utility (`Backend/utils/idGenerator.js`)

The unified ID generator provides:

1. **`generateId(module, options)`** - Generic ID generator
   - Module-based configuration
   - Automatic pattern selection
   - Consistent across all modules

2. **`generateYearBasedId(prefix, digits, modelName, idField)`** - Year-based IDs
   - Resets annually
   - Tracks last sequence per year
   - Configurable sequence digits

3. **`generateDepartmentBasedId(prefix, code, digits, modelName, idField, deptField, deptId)`** - Department-based IDs
   - Per-department sequences
   - Only counts non-deleted records
   - Configurable sequence digits

4. **`getDepartmentCode(name)`** - Department code mapping
   - Consistent code generation
   - Handles variations
   - Fallback to auto-generation

### Model Integration

#### Department Model
```javascript
departmentSchema.pre("save", async function(next) {
  if (this.isNew && !this.departmentId) {
    const deptCode = getDepartmentCode(this.name);
    const count = await Department.countDocuments({ departmentCode: deptCode });
    const sequence = String(count + 1).padStart(3, "0");
    this.departmentId = `DEP-${deptCode}-${sequence}`;
  }
  next();
});
```

#### Team Model
```javascript
teamSchema.pre("save", async function(next) {
  if (this.isNew && !this.teamId) {
    const department = await Department.findById(this.department);
    const deptCode = getDepartmentCode(department.name);
    const count = await Team.countDocuments({ 
      department: this.department, 
      isDeleted: false 
    });
    const sequence = String(count + 1).padStart(3, "0");
    this.teamId = `TEAM-${deptCode}-${sequence}`;
  }
  next();
});
```

#### Employee Controller (Existing)
```javascript
const currentYear = new Date().getFullYear();
const lastEmployee = await Employee.findOne({
  employeeId: new RegExp(`^EMP-${currentYear}-`)
}).sort({ createdAt: -1 });
const nextNumber = lastEmployee ? parseInt(lastEmployee.employeeId.split("-")[2]) + 1 : 1;
const employeeId = `EMP-${currentYear}-${String(nextNumber).padStart(4, "0")}`;
```

## Migration

### Run Migration Script

```bash
cd Backend
node scripts/migrateUnifiedIds.js
```

### What It Does

1. **Department IDs**:
   - Finds departments without proper `departmentId`
   - Groups by department code
   - Generates sequential IDs per code
   - Updates `departmentId` and `departmentCode` fields

2. **Team IDs**:
   - Finds teams without proper `teamId`
   - Groups by department
   - Generates sequential IDs per department
   - Updates `teamId` field

### Safety Features

- Checks for existing IDs before updating
- Skips if ID conflict detected
- Detailed logging of all changes
- Idempotent - safe to run multiple times
- Only updates records without proper IDs

## Frontend Display

### Update Display Components

1. **Department Table**: Display `departmentId` column
2. **Team Table**: Already displays `teamId` column
3. **Department Details**: Show `departmentId` prominently
4. **Forms**: Make ID fields read-only

### Search Integration

All ID fields should be:
- Indexed in database
- Searchable in UI
- Displayed in search results
- Included in exports

## Examples

### Year-Based IDs
```
First employee of 2026: EMP-2026-0001
Second employee of 2026: EMP-2026-0002
First employee of 2027: EMP-2027-0001 (resets)
```

### Department-Based IDs
```
First HR department: DEP-HR-001
Second HR department: DEP-HR-002
First Development department: DEP-DEV-001
First team in HR: TEAM-HR-001
Second team in HR: TEAM-HR-002
First team in Development: TEAM-DEV-001
```

## Benefits

1. **Consistency**: Same pattern across all modules
2. **Readability**: Human-readable, meaningful IDs
3. **Maintainability**: Centralized logic, easy to update
4. **Scalability**: Handles thousands of records
5. **Audit Trail**: Year codes indicate creation time
6. **Organization**: Department codes group related entities
7. **Search**: Easy to search and filter by ID
8. **Reporting**: Clear ID patterns for reports

## Future Modules

When adding new modules, follow this pattern:

1. Add configuration to `ID_CONFIG` in `idGenerator.js`
2. Choose year-based or department-based pattern
3. Add pre-save hook to model
4. Update migration script if needed
5. Display ID in UI

## Maintenance

### Adding New Department Codes

Edit `getDepartmentCode()` in `idGenerator.js`:
```javascript
const DEPARTMENT_CODES = {
  'new department': 'NEW',
  // ... existing codes
};
```

### Changing ID Pattern

1. Update `ID_CONFIG` in `idGenerator.js`
2. Update relevant model pre-save hooks
3. Create migration script for existing data
4. Update frontend display logic

### Year Transition

On January 1st, year-based IDs will automatically reset to 001 for the new year. No manual intervention needed.

## Troubleshooting

### ID Generation Fails

Check:
1. Model has the ID field
  2. Pre-save hook is correctly implemented
3. Dependencies (like Department) exist
4. Console logs for error messages

### Duplicate ID Error

Check:
1. Unique index on ID field
2. Pre-save hook is working
3. Migration hasn't created conflicts
4. Manual entries don't violate pattern

### Migration Issues

- Check MongoDB connection string
- Ensure models are imported correctly
- Run with `--max-old-space-size=4096` for large datasets
- Check console logs for specific errors

## Testing

### Test Scenarios

1. Create new department → Should get DEP-{CODE}-001
2. Create second department with same code → Should get DEP-{CODE}-002
3. Create team in HR → Should get TEAM-HR-001
4. Create second team in HR → Should get TEAM-HR-002
5. Create employee → Should get EMP-{YEAR}-0001
6. Create employee next year → Should get EMP-{NEW_YEAR}-0001

### Test Commands

```bash
# Test migration
node Backend/scripts/migrateUnifiedIds.js

# Create test department via API
POST /api/departments
{
  "name": "Test Department"
}

# Create test team via API
POST /api/teams
{
  "name": "Test Team",
  "department": "...",
  "teamLead": "..."
}
```

## Support

For issues:
1. Check console logs for generation errors
2. Verify ID patterns in database
3. Run migration script for existing data
4. Ensure `idGenerator.js` is correctly imported
5. Check database indexes are created