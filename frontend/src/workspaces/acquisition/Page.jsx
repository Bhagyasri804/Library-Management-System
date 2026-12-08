import React from 'react';
import ToolPage from '../tools/ToolPage';
import { fields, initial } from './fields';
import { load, options, heading } from './records';
import { validate } from './validate';
import { summarize } from './summary';
const config = { id: 'acquisition', title: "Acquisition planner", description: "Plan proposed copy purchases against the live catalog.", fields, initial, load, options, heading, validate, summarize };
export default function Page() { return <ToolPage config={config} />; }
