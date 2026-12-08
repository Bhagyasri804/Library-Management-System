import { load } from './source';
import { columns } from './columns';
import { filters } from './filters';
import { metrics } from './metrics';
import Supplement from './Supplement';
export default {
  id: 'reading_workspace',
  title: "Loan history",
  description: "Inspect borrowing trends by month, loan duration and on-time return performance.",
  reviewField: "durationReview",
  roles: ['STUDENT'],
  load, columns, filters, metrics, Supplement,
  details: row => columns.map(column => ({ label: column.label, value: row[column.key] })),
};
