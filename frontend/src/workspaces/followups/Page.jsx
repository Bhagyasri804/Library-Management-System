import React from 'react';
import ToolPage from '../tools/ToolPage';
import { fields, initial } from './fields';
import { load, options, heading } from './records';
import { validate } from './validate';
import { summarize } from './summary';
const config = { id: 'followups', title: "Return follow-up planner", description: "Record personal follow-up tasks for issued books.", fields, initial, load, options, heading, validate, summarize };
export default function Page() { return <ToolPage config={config} />; }
