export interface EmployeeRecord {
  id: number;
  name: string;
  department: string;
  role: string;
  location: string;
  rating: number;
}

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Infrastructure', 'DevOps', 'Security', 'QA'];
const ROLES = ['Senior Engineer', 'Lead Architect', 'Staff Engineer', 'Product Manager', 'Principal Designer', 'Engineering Manager'];
const LOCATIONS = ['Remote - US', 'San Francisco, CA', 'New York, NY', 'Austin, TX', 'London, UK', 'Tokyo, Japan', 'Berlin, Germany'];
const FIRST_NAMES = ['Alex', 'Jordan', 'Taylor', 'Morgan', 'Casey', 'Sam', 'Chris', 'Pat', 'Riley', 'Jamie', 'Avery', 'Cameron', 'Dakota', 'Quinn', 'Skyler'];
const LAST_NAMES = ['Vance', 'Chen', 'Rodriguez', 'Patel', 'Kim', 'O\'Connor', 'Mueller', 'Dubois', 'Tanaka', 'Silva', 'Kowalski', 'Novak'];

export function generateEmployees(count = 8000): EmployeeRecord[] {
  const records: EmployeeRecord[] = [];
  for (let i = 1; i <= count; i++) {
    const firstName = FIRST_NAMES[i % FIRST_NAMES.length];
    const lastName = LAST_NAMES[(i * 3) % LAST_NAMES.length];
    records.push({
      id: i,
      name: `${firstName} ${lastName} #${i}`,
      department: DEPARTMENTS[i % DEPARTMENTS.length],
      role: ROLES[i % ROLES.length],
      location: LOCATIONS[i % LOCATIONS.length],
      rating: parseFloat((3.5 + ((i % 15) / 10)).toFixed(1)),
    });
  }
  return records;
}

// Pure deterministic CPU burn to simulate expensive formatting/rendering
// without violating React 19 purity rules (no performance.now in render)
export function simulateExpensiveComputation(iterations = 40000) {
  let total = 0;
  for (let i = 0; i < iterations; i++) {
    total += Math.sqrt(i) * Math.sin(i);
  }
  return total;
}

export const MOCK_EMPLOYEES = generateEmployees(8000);
