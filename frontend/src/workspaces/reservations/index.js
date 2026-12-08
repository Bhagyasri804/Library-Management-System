import { load } from './source';
import { columns } from './columns';
import { filters } from './filters';
import { metrics } from './metrics';
import Supplement from './Supplement';
export default {
  id: 'reservations_workspace',
  title: "Reservation tracker",
  description: "Analyze pending waiting periods, request months and reservation date quality.",
  reviewField: "requestPriority",
  roles: ['STUDENT'],
  load, columns, filters, metrics, Supplement,
  details: row => columns.map(column => ({ label: column.label, value: row[column.key] })),
};
