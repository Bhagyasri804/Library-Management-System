import { load } from './source';
import { columns } from './columns';
import { filters } from './filters';
import { metrics } from './metrics';
import Supplement from './Supplement';
export default {
  id: 'circulation_workspace',
  title: "Circulation queue",
  description: "Prioritize returns by overdue duration, due date and borrower contact readiness.",
  reviewField: "dateSequence",
  roles: ['LIBRARIAN'],
  load, columns, filters, metrics, Supplement,
  details: row => columns.map(column => ({ label: column.label, value: row[column.key] })),
};
