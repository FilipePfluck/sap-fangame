import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ShopItem from "@/app/arena/[gameId]/ShopItem";

describe("the star under a shop pet", () => {
  const render = (canMergeIntoBoard: boolean) =>
    renderToStaticMarkup(
      <ShopItem
        name="Ant"
        sprite={null}
        subtitle="2/2"
        price={3}
        description=""
        isSelected={false}
        isFrozen={false}
        canMergeIntoBoard={canMergeIntoBoard}
        onSelect={() => {}}
        onFreeze={() => {}}
        onContextMenu={() => {}}
      />
    );

  it("shows when it can merge", () => expect(render(true)).toContain("⭐"));
  it("is hidden when it can't", () => expect(render(false)).not.toContain("⭐"));
});
