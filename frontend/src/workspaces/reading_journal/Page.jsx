import React from 'react';
import ToolPage from '../tools/ToolPage';
import { fields, initial } from './fields';
import { load, options, heading } from './records';
import { validate } from './validate';
import { summarize } from './summary';
const config = { id: 'reading_journal', title: "Reading journal", description: "Maintain private reading progress and reflections for borrowed books.", fields, initial, load, options, heading, validate, summarize };
export default function Page() { return <ToolPage config={config} />; }
