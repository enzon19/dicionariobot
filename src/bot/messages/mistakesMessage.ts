import type { Context } from 'grammy';
import fs from 'fs';

type Mistake = {
	wrong: string;
	right: string;
};

function splitWords(text: string) {
	return text
		.toLowerCase()
		.replace(/[\p{P}]/gu, '')
		.split(/\s+/)
		.filter((e) => e);
}

const mistakesList: Mistake[] = JSON.parse(fs.readFileSync('public/mistakes.json', 'utf-8'));
const mistakeMap = new Map(mistakesList.map((m) => [splitWords(m.wrong).join(' '), m.right]));
const maxMistakeWords = Math.max(...[...mistakeMap.keys()].map((k) => k.split(' ').length));

export async function checkForMistakesAndBuildMessage(ctx: Context, text: string) {
	const words = splitWords(text);

	const corrections = new Set<string>();

	for (let i = 0; i < words.length; i++) {
		for (let n = 1; n <= maxMistakeWords && i + n <= words.length; n++) {
			const correction = mistakeMap.get(words.slice(i, i + n).join(' '));
			if (correction) corrections.add(correction + '*');
		}
	}

	if (corrections.size == 0) return null;
	return [...corrections].join('\n');
}
