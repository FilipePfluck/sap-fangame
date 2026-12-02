import { AbilityContext } from "@/lib/types";
import { mushroomEffect } from "@/lib/perks/tier 6/mushroom";
import { honeyEffect } from "@/lib/perks/tier 1/honey";
import { breadEffect } from "@/lib/perks/tier 4/bread";
import { cakeEffect } from "@/lib/perks/tier 3/cake";
import { chiliEffect } from "@/lib/perks/tier 5/chili";
import { AbilityPerk } from "@/lib/perks/perk";
import {
  AbilityResponse,
  GET_EMPTY_ABILITY_RESPONSE,
} from "@/lib/pets/ability";

// Used for routing perk calls to their triggers.  Cannot be placed directly on the perk data itself, as it
// functions present on the perk directly causes issues with serialization.
export function triggerEffect(perk: AbilityPerk, ctx: AbilityContext): AbilityResponse {
  switch (perk.name) {
    case "Bread":
      return breadEffect(ctx);

    case "Cake":
      return cakeEffect(ctx);

    case "Chili":
      return chiliEffect(ctx);

    case "Honey":
      return honeyEffect(ctx);

    case "Mushroom":
      return mushroomEffect(ctx);
  }

  return GET_EMPTY_ABILITY_RESPONSE(ctx.self);
}

