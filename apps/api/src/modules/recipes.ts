import { readStore, writeStore } from '../common/persist';

/**
 * Resep bawaan per menu yang paling sering dipesan (flag `popular` di katalog).
 * Jumlah bahan dihitung per satu porsi reguler, sama untuk semua outlet.
 * Menu yang tidak ada di tabel ini tidak memotong stok, dan dicatat di log.
 */
export interface RecipeLine {
  ingredientId: string;
  qty: number;
}

export const MENU_RECIPES: Record<string, RecipeLine[]> = {
  // Appetizer
  'okonomiyaki-tamago': [
    { ingredientId: 'ing-egg', qty: 0.06 },
    { ingredientId: 'ing-cabbage', qty: 0.1 },
    { ingredientId: 'ing-oil', qty: 0.02 }
  ],
  'gyu-tataki': [{ ingredientId: 'ing-beef', qty: 0.12 }],

  // Sashimi
  'salmon-sashimi': [{ ingredientId: 'ing-salmon', qty: 0.1 }],
  'sake-aburi-sashimi': [{ ingredientId: 'ing-salmon', qty: 0.11 }],

  // Bomb
  'salmon-mentai-bomb': [
    { ingredientId: 'ing-rice', qty: 0.2 },
    { ingredientId: 'ing-salmon', qty: 0.08 },
    { ingredientId: 'ing-nori', qty: 0.5 }
  ],

  // Taco
  'salmon-avocado-taco': [
    { ingredientId: 'ing-nori', qty: 0.4 },
    { ingredientId: 'ing-salmon', qty: 0.08 }
  ],
  'beef-yakiniku-taco': [
    { ingredientId: 'ing-nori', qty: 0.4 },
    { ingredientId: 'ing-beef', qty: 0.1 },
    { ingredientId: 'ing-cabbage', qty: 0.05 }
  ],

  // Rice bowl
  'gion-kaisendon': [
    { ingredientId: 'ing-rice', qty: 0.22 },
    { ingredientId: 'ing-salmon', qty: 0.06 }
  ],
  'salmon-ikura-don': [
    { ingredientId: 'ing-rice', qty: 0.22 },
    { ingredientId: 'ing-salmon', qty: 0.09 },
    { ingredientId: 'ing-nori', qty: 0.2 }
  ],
  'gyu-truffle-don': [
    { ingredientId: 'ing-rice', qty: 0.22 },
    { ingredientId: 'ing-beef', qty: 0.11 }
  ],

  // Sushi roll dan nigiri
  'truffle-salmon-roll': [
    { ingredientId: 'ing-rice', qty: 0.15 },
    { ingredientId: 'ing-nori', qty: 0.6 },
    { ingredientId: 'ing-salmon', qty: 0.08 }
  ],
  'unagi-nigiri': [
    { ingredientId: 'ing-rice', qty: 0.1 },
    { ingredientId: 'ing-nori', qty: 0.2 }
  ],

  // Salad dan ishiyaki
  'ebi-avocado-salad': [
    { ingredientId: 'ing-cabbage', qty: 0.12 },
    { ingredientId: 'ing-oil', qty: 0.01 }
  ],
  'ishiyaki-salmon-butter': [
    { ingredientId: 'ing-salmon', qty: 0.1 },
    { ingredientId: 'ing-oil', qty: 0.02 },
    { ingredientId: 'ing-miso', qty: 0.01 }
  ]
};

/**
 * Ubahan resep per outlet, disimpan di apps/api/.data/recipes.json.
 * Bentuk file: { "KZ-GI": { "<menuId>": [{ ingredientId, qty }] } }.
 * Catatan: file lama berisi menu langsung di akar (global). Itu dipindah ke kunci '*' dan
 * hanya dipakai outlet yang belum punya ubahan sendiri.
 */
type OutletRecipes = Record<string, RecipeLine[]>;

const LEGACY_SCOPE = '*';
const overrides: Record<string, OutletRecipes> = {};

const stored = readStore<Record<string, unknown>>('recipes', {});
let migrated = false;
for (const [key, value] of Object.entries(stored)) {
  if (Array.isArray(value)) {
    // Format lama: menuId -> lines, berlaku untuk semua outlet.
    const legacy = (overrides[LEGACY_SCOPE] ??= {});
    legacy[key] = value as RecipeLine[];
    migrated = true;
    continue;
  }
  if (value && typeof value === 'object') {
    overrides[key.toUpperCase()] = value as OutletRecipes;
  }
}
if (migrated) writeStore('recipes', overrides);

function scopeFor(outletCode: string) {
  return outletCode.toUpperCase();
}

/** Resep aktif untuk satu menu di satu outlet: ubahan outlet, lalu bawaan. */
export function recipeFor(outletCode: string, menuId: string): RecipeLine[] | null {
  const code = scopeFor(outletCode);
  const custom = overrides[code]?.[menuId] ?? overrides[LEGACY_SCOPE]?.[menuId];
  if (custom) return custom;
  return MENU_RECIPES[menuId] ?? null;
}

/** Semua resep aktif outlet: bawaan ditimpa ubahan outlet itu. */
export function allRecipes(outletCode: string): Record<string, RecipeLine[]> {
  const code = scopeFor(outletCode);
  return { ...MENU_RECIPES, ...(overrides[LEGACY_SCOPE] ?? {}), ...(overrides[code] ?? {}) };
}

/** Daftar menu yang resepnya sudah diubah untuk outlet ini. */
export function customRecipeIds(outletCode: string): string[] {
  const code = scopeFor(outletCode);
  return Object.keys({ ...(overrides[LEGACY_SCOPE] ?? {}), ...(overrides[code] ?? {}) });
}

/** Simpan resep baru untuk satu menu di satu outlet. */
export function setRecipe(outletCode: string, menuId: string, lines: RecipeLine[]) {
  const code = scopeFor(outletCode);
  overrides[code] = { ...(overrides[code] ?? {}), [menuId]: lines };
  writeStore('recipes', overrides);
}

/** Kembalikan resep menu di outlet ini ke nilai bawaan. */
export function resetRecipe(outletCode: string, menuId: string) {
  const code = scopeFor(outletCode);
  const scope = overrides[code];
  if (scope) {
    delete scope[menuId];
    if (Object.keys(scope).length === 0) delete overrides[code];
  }
  if (overrides[LEGACY_SCOPE]) {
    delete overrides[LEGACY_SCOPE]![menuId];
    if (Object.keys(overrides[LEGACY_SCOPE]!).length === 0) delete overrides[LEGACY_SCOPE];
  }
  writeStore('recipes', overrides);
}
