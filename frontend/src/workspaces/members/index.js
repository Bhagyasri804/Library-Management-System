import { load } from './source';
import { columns } from './columns';
import { filters } from './filters';
import { metrics } from './metrics';
import Supplement from './Supplement';
export default {
  id: 'members_workspace',
  title: "Member audit",
  description: "Review account age, role distribution and contact format completeness.",
  reviewField: "emailCollision",
  roles: ['ADMIN'],
  load, columns, filters, metrics, Supplement,
  details: row => columns.map(column => ({ label: column.label, value: row[column.key] })),
};
