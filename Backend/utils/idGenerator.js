/**
 * Unified ID Generation Utility for Office ERP
 * 
 * Provides consistent, meaningful ID generation across all modules
 * 
 * ID Patterns:
 * - Year-based: {PREFIX}-{YYYY}-{SEQUENCE}
 * - Department-based: {PREFIX}-{DEPT_CODE}-{SEQUENCE}
 */

const mongoose = require("mongoose");

/**
 * ID Generation Configuration
 */
const ID_CONFIG = {
  // Year-based IDs (reset each year)
  EMPLOYEE: { prefix: "EMP", sequenceDigits: 4, type: "year" },
  ADMIN: { prefix: "ADM", sequenceDigits: 3, type: "year" },
  HR: { prefix: "HR", sequenceDigits: 3, type: "year" },
  TRAINEE: { prefix: "TRN", sequenceDigits: 4, type: "year" },
  CLIENT: { prefix: "CLT", sequenceDigits: 3, type: "year" },
  PROJECT: { prefix: "PRJ", sequenceDigits: 3, type: "year" },
  TASK: { prefix: "TSK", sequenceDigits: 3, type: "year" },
  LEAVE: { prefix: "LEV", sequenceDigits: 3, type: "year" },
  
  // Department-based IDs (per department)
  DEPARTMENT: { prefix: "DEP", sequenceDigits: 3, type: "department" },
  TEAM: { prefix: "TEAM", sequenceDigits: 3, type: "department" },
};

/**
 * Generate a year-based ID
 * Format: {PREFIX}-{YYYY}-{SEQUENCE}
 * Example: EMP-2026-0001
 * 
 * @param {string} prefix - The module prefix (e.g., "EMP", "ADM")
 * @param {number} sequenceDigits - Number of digits for sequence (default: 4)
 * @param {string} modelName - The Mongoose model name to query
 * @param {string} idField - The field name to check for existing IDs
 * @returns {Promise<string>} - Generated ID
 */
async function generateYearBasedId(prefix, sequenceDigits = 4, modelName, idField) {
  const currentYear = new Date().getFullYear();
  
  try {
    const Model = mongoose.model(modelName);
    
    // Find the last ID for this year
    const lastRecord = await Model.findOne({
      [idField]: new RegExp(`^${prefix}-${currentYear}-`)
    }).sort({ createdAt: -1 });
    
    let nextNumber = 1;
    
    if (lastRecord) {
      const lastId = lastRecord[idField];
      const parts = lastId.split("-");
      const lastSequence = parseInt(parts[parts.length - 1]);
      nextNumber = lastSequence + 1;
    }
    
    // Pad sequence with leading zeros
    const paddedSequence = String(nextNumber).padStart(sequenceDigits, "0");
    
    return `${prefix}-${currentYear}-${paddedSequence}`;
  } catch (error) {
    console.error(`Error generating year-based ID for ${prefix}:`, error);
    // Fallback: use timestamp
    return `${prefix}-${currentYear}-${Date.now()}`;
  }
}

/**
 * Generate a department-based ID
 * Format: {PREFIX}-{DEPT_CODE}-{SEQUENCE}
 * Example: DEP-HR-001, TEAM-DEV-001
 * 
 * @param {string} prefix - The module prefix (e.g., "DEP", "TEAM")
 * @param {string} departmentCode - The 3-letter department code
 * @param {number} sequenceDigits - Number of digits for sequence (default: 3)
 * @param {string} modelName - The Mongoose model name to query
 * @param {string} idField - The field name to check for existing IDs
 * @param {string} departmentField - The field name for department reference
 * @param {string} departmentId - The department ObjectId
 * @returns {Promise<string>} - Generated ID
 */
async function generateDepartmentBasedId(
  prefix, 
  departmentCode, 
  sequenceDigits = 3, 
  modelName, 
  idField, 
  departmentField, 
  departmentId
) {
  try {
    const Model = mongoose.model(modelName);
    
    // Count existing records for this department
    const count = await Model.countDocuments({
      [departmentField]: departmentId,
      isDeleted: { $ne: true } // Only count non-deleted records
    });
    
    const nextNumber = count + 1;
    const paddedSequence = String(nextNumber).padStart(sequenceDigits, "0");
    
    return `${prefix}-${departmentCode}-${paddedSequence}`;
  } catch (error) {
    console.error(`Error generating department-based ID for ${prefix}:`, error);
    // Fallback: use timestamp
    return `${prefix}-${departmentCode}-${Date.now()}`;
  }
}

/**
 * Get department code from department name
 * @param {string} departmentName - The name of the department
 * @returns {string} - The 3-letter department code
 */
function getDepartmentCode(departmentName) {
  if (!departmentName) return 'GEN';
  
  const normalizedName = departmentName.toLowerCase().trim();
  
  const DEPARTMENT_CODES = {
    'software development': 'DEV',
    'development': 'DEV',
    'engineering': 'ENG',
    'quality assurance': 'QA',
    'qa': 'QA',
    'human resources': 'HR',
    'hr': 'HR',
    'finance': 'FIN',
    'marketing': 'MKT',
    'sales': 'SAL',
    'design': 'DES',
    'it support': 'IT',
    'operations': 'OPS',
    'administration': 'ADM',
  };
  
  // Direct match
  if (DEPARTMENT_CODES[normalizedName]) {
    return DEPARTMENT_CODES[normalizedName];
  }
  
  // Partial match
  for (const [key, code] of Object.entries(DEPARTMENT_CODES)) {
    if (normalizedName.includes(key) || key.includes(normalizedName)) {
      return code;
    }
  }
  
  // Generate from first 3 letters
  const generatedCode = normalizedName
    .replace(/[^a-z]/g, '')
    .substring(0, 3)
    .toUpperCase();
  
  return generatedCode || 'GEN';
}

/**
 * Generic ID generator based on configuration
 * @param {string} module - The module name (key from ID_CONFIG)
 * @param {Object} options - Additional options
 * @returns {Promise<string>} - Generated ID
 */
async function generateId(module, options = {}) {
  const config = ID_CONFIG[module];
  if (!config) {
    throw new Error(`Unknown module: ${module}`);
  }
  
  const { 
    modelName, 
    idField, 
    departmentField, 
    departmentId, 
    departmentName 
  } = options;
  
  if (config.type === "year") {
    return generateYearBasedId(
      config.prefix,
      config.sequenceDigits,
      modelName,
      idField
    );
  } else if (config.type === "department") {
    const deptCode = departmentName 
      ? getDepartmentCode(departmentName)
      : getDepartmentCode(departmentId); // Will try to fetch if ObjectId
    
    return generateDepartmentBasedId(
      config.prefix,
      deptCode,
      config.sequenceDigits,
      modelName,
      idField,
      departmentField,
      departmentId
    );
  }
  
  throw new Error(`Unknown ID type: ${config.type}`);
}

module.exports = {
  generateId,
  generateYearBasedId,
  generateDepartmentBasedId,
  getDepartmentCode,
  ID_CONFIG,
};