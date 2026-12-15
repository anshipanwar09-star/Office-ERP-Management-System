/**
 * Department Code Mapping (Frontend)
 * Matches the backend department code mapping for consistent Team ID generation
 */

const DEPARTMENT_CODES = {
  // Development & Engineering
  'software development': 'DEV',
  'development': 'DEV',
  'engineering': 'ENG',
  'software engineering': 'SWE',
  'full stack development': 'FSD',
  'backend development': 'BKD',
  'frontend development': 'FRD',
  'mobile development': 'MBD',
  
  // Quality Assurance
  'quality assurance': 'QA',
  'qa': 'QA',
  'testing': 'TST',
  'quality control': 'QC',
  
  // Human Resources
  'human resources': 'HR',
  'hr': 'HR',
  'human resource': 'HR',
  'people operations': 'POP',
  'talent acquisition': 'TA',
  
  // Finance
  'finance': 'FIN',
  'financial': 'FIN',
  'accounting': 'ACC',
  'finance & accounting': 'FNA',
  
  // Marketing
  'marketing': 'MKT',
  'digital marketing': 'DGM',
  'brand marketing': 'BRM',
  'content marketing': 'CMK',
  
  // Sales
  'sales': 'SAL',
  'sales & marketing': 'SAM',
  'business development': 'BD',
  'revenue': 'REV',
  
  // Design
  'design': 'DES',
  'ux design': 'UXD',
  'ui design': 'UID',
  'product design': 'PRD',
  'graphic design': 'GRD',
  
  // IT Support
  'it support': 'IT',
  'information technology': 'IT',
  'technical support': 'TSP',
  'it operations': 'IOP',
  'help desk': 'HLP',
  
  // Operations
  'operations': 'OPS',
  'business operations': 'BOP',
  'office operations': 'OOP',
  
  // Administration
  'administration': 'ADM',
  'admin': 'ADM',
  'administrative': 'ADM',
  'office administration': 'OAM',
  
  // Other common departments
  'legal': 'LEG',
  'compliance': 'CMP',
  'security': 'SEC',
  'data': 'DAT',
  'analytics': 'ANA',
  'research': 'RND',
  'product': 'PRD',
  'customer success': 'CUS',
  'customer support': 'CS',
  'client services': 'CLI',
  'procurement': 'PRC',
  'logistics': 'LOG',
  'supply chain': 'SUP',
  'management': 'MGT',
  'executive': 'EXE',
  'board': 'BRD',
};

/**
 * Get department code from department name
 * @param {string} departmentName - The name of the department
 * @returns {string} - The 3-letter department code or 'GEN' (generic) if not found
 */
export const getDepartmentCode = (departmentName) => {
  if (!departmentName) return 'GEN';
  
  const normalizedName = departmentName.toLowerCase().trim();
  
  // Direct match
  if (DEPARTMENT_CODES[normalizedName]) {
    return DEPARTMENT_CODES[normalizedName];
  }
  
  // Partial match (if department name contains a known keyword)
  for (const [key, code] of Object.entries(DEPARTMENT_CODES)) {
    if (normalizedName.includes(key) || key.includes(normalizedName)) {
      return code;
    }
  }
  
  // Generate code from first 3 letters (uppercase)
  const generatedCode = normalizedName
    .replace(/[^a-z]/g, '')
    .substring(0, 3)
    .toUpperCase();
  
  return generatedCode || 'GEN';
};

/**
 * Get all available department codes
 * @returns {Object} - Object mapping department names to codes
 */
export const getAllDepartmentCodes = () => {
  return DEPARTMENT_CODES;
};

export default { getDepartmentCode, getAllDepartmentCodes, DEPARTMENT_CODES };