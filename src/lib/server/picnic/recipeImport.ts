/**
 * Unser Importformat für Picnic-Rezepte und der Zubereitungstext daraus.
 * Rein und ohne SvelteKit-Abhängigkeiten, damit eigenständig testbar.
 *
 * Die Seiten selbst liest picnic-api; die Umrechnung steht in
 * `recipeMapping.ts`.
 */

export type PicnicRecipeTile = { id: string; name: string };

export type ParsedPicnicIngredient = {
	name: string;
	amount: number | null;
	/** Einheit wie geliefert (g, ml, TL, EL, Pck. …), Stückangaben als „Stück“ */
	unit: string | null;
	/** Picnic-Produkt-ID der Zutat, `null` bei ausgelaufenen Produkten */
	picnicId: string | null;
	/** Vorratszutat (Salz, Öl, Zwiebeln …), die Picnic nicht vorauswählt */
	pantry: boolean;
};

export type ParsedPicnicRecipe = {
	description: string | null;
	servings: number | null;
	ingredients: ParsedPicnicIngredient[];
	/** Zusatzzeilen wie „Eigene Zutaten: …" und „Du benötigst: …" */
	extraLines: string[];
	steps: string[];
	tip: string | null;
};

/** Entfernt PML-Farbcodes (#(#333333)) und Fett-Marker. */
export function cleanText(text: string): string {
	return text
		.replace(/#\(#[0-9a-f]{6}\)/gi, '')
		.replace(/\*\*/g, '')
		.trim();
}

/** Baut aus dem geparsten Rezept den Zubereitungstext für unsere DB. */
export function buildInstructions(parsed: ParsedPicnicRecipe): string {
	const parts: string[] = [];
	if (parsed.description) parts.push(parsed.description, '');
	parsed.steps.forEach((step, index) => {
		parts.push(`Schritt ${index + 1}: ${step}`, '');
	});
	if (parsed.extraLines.length > 0) parts.push(...parsed.extraLines, '');
	if (parsed.tip) parts.push(`Tipp: ${parsed.tip}`);
	return parts.join('\n').trim();
}
