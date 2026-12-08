import React from 'react';
import Workspace from './Workspace';
const modules = import.meta.glob('./*/index.js', { eager: true, import: 'default' });
const configs = Object.values(modules);
export const workspaceTabs = role => configs.filter(config => config.roles.includes(role)).map(config => ({ id: config.id, label: config.title }));
export function WorkspaceView({ role, tab }) {
  const config = configs.find(item => item.id === tab && item.roles.includes(role));
  if (config?.Page) return <config.Page key={config.id} />;
  return config ? <Workspace key={config.id} config={config} /> : null;
}
