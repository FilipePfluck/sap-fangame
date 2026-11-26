import { AbilityContext } from "@/lib/types";
import { mushroomEffect } from "@/lib/perks/tier 6/mushroom";
import { honeyEffect } from "@/lib/perks/tier 1/honey";
import { breadEffect } from "@/lib/perks/tier 4/bread";
import { cakeEffect } from "@/lib/perks/tier 3/cake";
import { chiliEffect } from "@/lib/perks/tier 5/chili";
import { TriggerPerk } from "@/lib/perks/perk";

// Used for routing perk calls to their triggers.  Cannot be placed directly on the perk data itself, as it
// functions present on the perk directly causes issues with serialization.
export function triggerEffect(perk: TriggerPerk, ctx: AbilityContext) {
  switch (perk.name) {
    case "Bread":
      breadEffect(ctx);
      break;

    case "Cake":
      cakeEffect(ctx);
      break;

    case "Chili":
      chiliEffect(ctx);
      break;

    case "Honey":
      honeyEffect(ctx);
      break;

    case "Mushroom":
      mushroomEffect(ctx);
      break;
  }
}



