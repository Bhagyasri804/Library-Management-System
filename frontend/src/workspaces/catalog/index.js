import { load } from './source';
import { columns } from './columns';
import { filters } from './filters';
import { metrics } from './metrics';
import Supplement from './Supplement';
export default {
  id: 'catalog_workspace',
  title: "Catalog audit",
  description: "Review inventory balance, ISBN format, category distribution and copy utilization.",
  reviewField: "stockCoverage",
  roles: ['ADMIN'],
  load, columns, filters, metrics, Supplement,
  details: row => columns.map(column => ({ label: column.label, value: row[column.key] })),
};
