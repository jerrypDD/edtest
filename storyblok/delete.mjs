#!/usr/bin/env node
/**
 * Delete stories and components from the space via the Management API.
 *
 *   node storyblok/delete.mjs stories <full_slug ...>        e.g. press/placeholder-1
 *   node storyblok/delete.mjs components <name ...>          e.g. press_release
 *   node storyblok/delete.mjs fields <component> <key ...>   e.g. press_list limit
 *
 * Delete the stories of a content type before its component; Storyblok refuses
 * to delete a component that stories still use. The component push merges
 * additively, so a field dropped from components.mjs is removed with `fields`.
 */
import { api, listAllStories } from './management.mjs';

async function deleteStories(slugs) {
	const existing = await listAllStories();
	for (const slug of slugs) {
		const story = existing.find((s) => !s.is_folder && s.full_slug === slug);
		if (!story) {
			console.warn(`no story ${slug}`);
			continue;
		}
		await api('DELETE', `/stories/${story.id}`);
		console.log(`deleted story ${slug}`);
	}
}

async function deleteComponents(names) {
	const { components } = await api('GET', '/components/');
	for (const name of names) {
		const component = components.find((c) => c.name === name);
		if (!component) {
			console.warn(`no component ${name}`);
			continue;
		}
		await api('DELETE', `/components/${component.id}`);
		console.log(`deleted component ${name}`);
	}
}

async function deleteFields(name, keys) {
	const { components } = await api('GET', '/components/');
	const component = components.find((c) => c.name === name);
	if (!component) throw new Error(`no component ${name}`);
	const schema = { ...component.schema };
	for (const key of keys) {
		if (!(key in schema)) {
			console.warn(`no field ${key} on ${name}`);
			continue;
		}
		delete schema[key];
		console.log(`deleted field ${key} from ${name}`);
	}
	await api('PUT', `/components/${component.id}`, { component: { ...component, schema } });
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'stories' && args.length) await deleteStories(args);
else if (cmd === 'components' && args.length) await deleteComponents(args);
else if (cmd === 'fields' && args.length > 1) await deleteFields(args[0], args.slice(1));
else console.log('usage: delete.mjs stories <full_slug ...> | components <name ...> | fields <component> <key ...>');
