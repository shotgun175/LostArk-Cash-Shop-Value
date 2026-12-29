import { load, save } from "../storage";
import { KEY_OPTIONS, keyOption, type KeyOption } from "./floorPicker";

/** Where most Rare keys end up, and the rarity the weekly keys come in. */
const DEFAULT_FLOOR = "50 - 59";
const DEFAULT_RARITY = "Rare";

/**
 * What the Hell rewards page is looking at. The key and rarity are remembered (`csv.hrKey`,
 * `csv.hrRarity`); the floor and the Wealth +1 buttons describe one run, so they are not. Wealth
 * is kept per chest and belongs to one reward table and floor: changing either clears it.
 */
class HellPick {
  slug = $state<string>(keyOption(load("csv.hrKey") ?? "")?.slug ?? KEY_OPTIONS[0].slug);
  #rarity = $state<string>(load("csv.hrRarity") ?? DEFAULT_RARITY);
  #floor = $state<string>(DEFAULT_FLOOR);
  #wealth = $state.raw<Readonly<Record<string, boolean>>>({});

  get option(): KeyOption {
    return keyOption(this.slug) ?? KEY_OPTIONS[0];
  }

  /** The picked rarity, or Rare where this key's odds don't cover it (Netherworld keys have three). */
  get rarity(): string {
    return this.option.rarities.includes(this.#rarity) ? this.#rarity : DEFAULT_RARITY;
  }

  get floor(): string {
    return this.#floor;
  }

  /** Chest column -> Wealth +1 is on, for the key and floor being shown. */
  get wealth(): Readonly<Record<string, boolean>> {
    return this.#wealth;
  }

  setKey(slug: string): void {
    const option = keyOption(slug);
    if (!option) return;
    if (option.slug !== this.slug) this.#wealth = {};
    this.slug = option.slug;
    save("csv.hrKey", option.slug);
  }

  setRarity(rarity: string): void {
    this.#rarity = rarity;
    save("csv.hrRarity", rarity);
  }

  setFloor(floor: string): void {
    if (floor !== this.#floor) this.#wealth = {};
    this.#floor = floor;
  }

  toggleWealth(column: string): void {
    this.#wealth = { ...this.#wealth, [column]: !this.#wealth[column] };
  }

  /** Opens one floor of one key, for the links on the Hell Key math page. */
  show(slug: string, rarity: string, floor: string): void {
    this.setKey(slug);
    this.setRarity(rarity);
    this.setFloor(floor);
  }
}

export const hellPick = new HellPick();
