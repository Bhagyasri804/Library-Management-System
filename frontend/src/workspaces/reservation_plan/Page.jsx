import React from 'react';
import ToolPage from '../tools/ToolPage';
import { fields, initial } from './fields';
import { load, options, heading } from './records';
import { validate } from './validate';
import { summarize } from './summary';
const config = { id: 'reservation_plan', title: "Reservation planner", description: "Keep personal pickup reminders and alternative reading plans.", fields, initial, load, options, heading, validate, summarize };
export default function Page() { return <ToolPage config={config} />; }
