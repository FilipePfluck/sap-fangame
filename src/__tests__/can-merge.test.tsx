import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ShopItem from "@/app/arena/[gameId]/ShopItem";
import { canMergeIntoTeam } from "@/lib/game/can-merge";
import { PET_REGISTRY } from "@/lib/pets";
import { pet } from "./helpers";

const { Ant } = PET_REGISTRY;

describe("canMergeIntoTeam", () => {
  it.each([1, 2])("is true for a duplicate of a level %i pet on the team", (level) => {
    expect(canMergeIntoTeam(Ant, [null, pet({ type: "Duck" }), pet({ type: "Ant", level })])).toBe(true);
  });

  it("is false when the pet on the team is already level 3", () => {
    expect(canMergeIntoTeam(Ant, [pet({ type: "Ant", level: 3 })])).toBe(false);
  });

  it("is true when only one of two copies on the team is level 3", () => {
    expect(canMergeIntoTeam(Ant, [pet({ type: "Ant", level: 3 }), pet({ type: "Ant" })])).toBe(true);
  });

  it("is false without a duplicate on the team", () => {
    expect(canMergeIntoTeam(Ant, [null, pet({ type: "Duck" })])).toBe(false);
  });
});

describe("the star under a shop pet", () => {
  const render = (canMerge: boolean) =>
    renderToStaticMarkup(
      <ShopItem
        name="Ant"
        sprite={null}
        subtitle="2/2"
        price={3}
        description=""
        isSelected={false}
        isFrozen={false}
        canMerge={canMerge}
        onSelect={() => {}}
        onFreeze={() => {}}
        onContextMenu={() => {}}
      />
    );

  it("shows when it can merge", () => expect(render(true)).toContain("⭐"));
  it("is hidden when it can't", () => expect(render(false)).not.toContain("⭐"));
});
