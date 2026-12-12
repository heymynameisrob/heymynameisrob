#!/usr/bin/env node
// Installs shared agent config from home/ into Pi and OpenCode.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = path.join(path.dirname(fileURLToPath(import.meta.url)), 'home');
const HOME = os.homedir();
const AGENTS_DIR = path.join(HOME, '.agents');
const PI_DIR = path.join(HOME, '.pi', 'agent');
const OPENCODE_DIR = path.join(HOME, '.config', 'opencode');
const IGNORED = new Set(['node_modules', '.DS_Store', '.git']);

const log = (message) => console.log(message);
const src = (...parts) => path.join(SOURCE, ...parts);

function exists(target) {
	try {
		fs.lstatSync(target);
		return true;
	} catch {
		return false;
	}
}

function copy(from, to) {
	fs.rmSync(to, { recursive: true, force: true });
	fs.mkdirSync(path.dirname(to), { recursive: true });
	fs.cpSync(from, to, { recursive: true, filter: (file) => !IGNORED.has(path.basename(file)) });
	log(`copy    ${to}`);
}

function copyEntries(fromDir, toDir) {
	if (!fs.existsSync(fromDir)) return;
	if (exists(toDir) && fs.lstatSync(toDir).isSymbolicLink()) {
		fs.rmSync(toDir);
		log(`unlink  ${toDir}`);
	}
	for (const name of fs.readdirSync(fromDir)) {
		if (!IGNORED.has(name)) copy(path.join(fromDir, name), path.join(toDir, name));
	}
}

function link(target, linkPath) {
	if (exists(linkPath)) {
		const stat = fs.lstatSync(linkPath);
		if (stat.isSymbolicLink() && path.resolve(path.dirname(linkPath), fs.readlinkSync(linkPath)) === target) return;
		if (stat.isDirectory() && !stat.isSymbolicLink()) {
			// Keep anything only present locally before replacing the directory with a link.
			for (const name of fs.readdirSync(linkPath)) {
				const dest = path.join(target, name);
				if (!exists(dest)) fs.renameSync(path.join(linkPath, name), dest);
			}
		}
		fs.rmSync(linkPath, { recursive: true, force: true });
	}
	fs.mkdirSync(path.dirname(linkPath), { recursive: true });
	fs.symlinkSync(target, linkPath);
	log(`link    ${linkPath} -> ${target}`);
}

function readJson(file, fallback) {
	return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : fallback;
}

function writeJson(file, data) {
	fs.mkdirSync(path.dirname(file), { recursive: true });
	fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
}

function withOverride(server, client) {
	const { pi, opencode, ...base } = server;
	const override = { pi, opencode }[client];
	if (!override) return base;
	// A per-client transport replaces the default one.
	if (override.url) delete base.command, delete base.args;
	if (override.command) delete base.url;
	return { ...base, ...override };
}

function toPi(server) {
	return withOverride(server, 'pi');
}

function toOpencode(server) {
	const { url, command, args = [], env, headers, enabled = true } = withOverride(server, 'opencode');
	if (url) return { type: 'remote', url, ...(headers && { headers }), enabled };
	return { type: 'local', command: [command, ...args], ...(env && { environment: env }), enabled };
}

function addMissing(existing, servers, convert) {
	const added = [];
	for (const [name, server] of Object.entries(servers)) {
		if (name in existing) continue;
		existing[name] = convert(server);
		added.push(name);
	}
	return added;
}

function installMcp() {
	const { mcpServers = {} } = readJson(src('mcp.json'), {});

	const piFile = path.join(PI_DIR, 'mcp.json');
	const pi = readJson(piFile, {});
	pi.mcpServers ??= {};
	const piAdded = addMissing(pi.mcpServers, mcpServers, toPi);
	writeJson(piFile, pi);
	log(`mcp     ${piFile} (+${piAdded.join(', ') || 'none'})`);

	const ocFile = path.join(OPENCODE_DIR, 'opencode.json');
	const oc = readJson(ocFile, { $schema: 'https://opencode.ai/config.json' });
	oc.mcp ??= {};
	const ocAdded = addMissing(oc.mcp, mcpServers, toOpencode);
	writeJson(ocFile, oc);
	log(`mcp     ${ocFile} (+${ocAdded.join(', ') || 'none'})`);
}

function installShared() {
	const skills = path.join(AGENTS_DIR, 'skills');
	fs.mkdirSync(skills, { recursive: true });
	copyEntries(src('skills'), skills);
	link(skills, path.join(PI_DIR, 'skills'));
	link(skills, path.join(OPENCODE_DIR, 'skills'));

	for (const name of ['AGENTS.md', 'GLOSSARY.md']) {
		const file = path.join(AGENTS_DIR, name);
		copy(src(name), file);
		link(file, path.join(PI_DIR, name));
		link(file, path.join(OPENCODE_DIR, name));
	}
}

function installPi() {
	const plugins = src('plugins', 'pi');
	for (const name of fs.readdirSync(plugins)) {
		if (IGNORED.has(name)) continue;
		const from = path.join(plugins, name);
		if (fs.statSync(from).isDirectory()) copyEntries(from, path.join(PI_DIR, name));
		else copy(from, path.join(PI_DIR, name));
	}
	copyEntries(src('themes', 'pi'), path.join(PI_DIR, 'themes'));
}

function installOpencode() {
	copyEntries(src('plugins', 'opencode'), path.join(OPENCODE_DIR, 'plugins'));
	copyEntries(src('themes', 'opencode'), path.join(OPENCODE_DIR, 'themes'));
}

installShared();
installPi();
installOpencode();
installMcp();
log('Done. Run `npm ci` in ~/.pi/agent if Pi dependencies changed.');
