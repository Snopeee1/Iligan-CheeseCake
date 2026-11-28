import "server-only";
import { list, type MenuItemRow, type MenuOverride } from "./db";
import { MENU, type MenuCategory, type MenuItem } from "./content";

export type LiveItem = MenuItem & { available: boolean; imageUrl?: string | null; custom?: boolean };
export type LiveCategory = Omit<MenuCategory, "groups"> & { groups: { name: string; note?: string; membersOnly?: boolean; items: LiveItem[] }[] };

const fromRow = (r: MenuItemRow, c: MenuCategory, group?: string, membersOnly?: boolean): MenuItem & { custom: true; imageUrl?: string | null } => ({
  key: r.key,
  name: r.name,
  price: r.price ?? null,
  description: r.description ?? undefined,
  image: null,
  imageUrl: r.imageUrl ?? null,
  category: c.name,
  categoryId: c.id,
  group,
  membersOnly,
  custom: true,
});

/** Every menu item: content/menu.json plus items staff added, before price/sold-out/hide edits. */
export async function getAllItems(): Promise<(MenuItem & { custom?: boolean; imageUrl?: string | null })[]> {
  const rows = await list("menu_items", { order: ["createdAt", "asc"] });
  return withCustom(MENU, rows).flatMap((c) => c.groups.flatMap((g) => g.items));
}

function withCustom(menu: MenuCategory[], rows: MenuItemRow[]) {
  return menu.map((c) => ({
    ...c,
    groups: c.groups.map((g, gi) => ({
      ...g,
      items: [...g.items, ...rows.filter((r) => r.categoryId === c.id && (r.groupName ? r.groupName === g.name : gi === 0)).map((r) => fromRow(r, c, c.groups.length > 1 ? g.name : undefined, g.membersOnly))] as (MenuItem & { custom?: boolean; imageUrl?: string | null })[],
    })),
  }));
}

/** Menu with the admin's additions and price / availability / visibility / photo edits applied. */
export async function getLiveMenu(): Promise<LiveCategory[]> {
  const [overrides, rows] = await Promise.all([list("menu_overrides"), list("menu_items", { order: ["createdAt", "asc"] })]);
  const o = new Map<string, MenuOverride>(overrides.map((r) => [r.key, r]));
  return withCustom(MENU, rows).map((c) => ({
    ...c,
    groups: c.groups.map((g) => ({
      ...g,
      items: g.items
        .filter((i) => !o.get(i.key)?.hidden)
        .map((i) => {
          const ov = o.get(i.key);
          return { ...i, price: ov && ov.price !== undefined && ov.price !== null ? ov.price : i.price, available: ov?.available ?? true, imageUrl: ov?.imageUrl || i.imageUrl || null };
        }),
    })),
  }));
}

export async function getLiveItems() {
  return (await getLiveMenu()).flatMap((c) => c.groups.flatMap((g) => g.items));
}
