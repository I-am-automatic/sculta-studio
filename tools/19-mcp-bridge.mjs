#!/usr/bin/env node
// mcp-bridge.mjs - stdio MCP server that forwards to Sculta Studio running on the phone.
//
//   node mcp-bridge.mjs http://192.168.1.23:8737/mcp <token>
//
// Claude Desktop / Cursor / Cline start this file and talk MCP over stdio; every
// request is forwarded to the phone's HTTP endpoint, where the Sculta engine runs.

import readline from 'node:readline';

const url = process.argv[2] || process.env.SCULTA_URL;
const token = process.argv[3] || process.env.SCULTA_TOKEN;

if (!url || !token) {
  process.stderr.write('usage: node mcp-bridge.mjs <http://phone-ip:port/mcp> <token>\n');
  process.exit(1);
}

const out = (obj) => process.stdout.write(JSON.stringify(obj) + '\n');

async function forward(line, id) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
      body: line,
      signal: AbortSignal.timeout(180000)
    });
    const text = await res.text();
    if (!res.ok) {
      if (id !== undefined) {
        out({ jsonrpc: '2.0', id, error: { code: -32000, message: `phone answered ${res.status}: ${text.slice(0, 300)}` } });
      }
      return;
    }
    const trimmed = text.trim();
    if (id !== undefined && trimmed) process.stdout.write(trimmed + '\n');
  } catch (e) {
    if (id !== undefined) {
      out({ jsonrpc: '2.0', id, error: { code: -32001, message: `cannot reach the phone (${e.message}). Is Sculta Studio open on the same Wi-Fi?` } });
    }
  }
}

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch (e) {
    return;
  }
  const id = Object.prototype.hasOwnProperty.call(req, 'id') ? req.id : undefined;
  forward(trimmed, id);
});
rl.on('close', () => process.exit(0));
