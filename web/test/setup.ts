// The Lv. 8 gem default is a market estimate that moves every few weeks, so the pack goldens are
// computed at fixed prices instead of the shipped ones. Changing the default then needs no
// re-baselining; gems.test.ts checks the shipped values on a fresh copy of the module.
import { GEM_LV8_DEFAULT } from "../src/lib/packs/gems";

Object.assign(GEM_LV8_DEFAULT, { nae: 320000, euc: 340000 });
