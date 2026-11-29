async function cookOneSalmon(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Step 1: Ensure at least 1 raw salmon in inventory
  const salmonId = mcData.itemsByName["salmon"].id;
  let salmon = bot.inventory.findInventoryItem(salmonId);
  if (!salmon || salmon.count < 1) {
    bot.chat("No raw salmon in inventory. Attempting to fish for salmon...");
    // Find water nearby
    let waterBlock = bot.findBlock({
      matching: block => block.name === "water",
      maxDistance: 32
    });
    if (!waterBlock) {
      // Explore until water is found
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
      for (let i = 0; i < dirs.length && !waterBlock; i++) {
        waterBlock = await exploreUntil(bot, dirs[i], 60, () => {
          return bot.findBlock({
            matching: block => block.name === "water",
            maxDistance: 32
          });
        });
      }
      if (!waterBlock) {
        bot.chat("Could not find water to fish for salmon.");
        return;
      }
    }
    // Equip fishing rod if available
    const fishingRodId = mcData.itemsByName["fishing_rod"]?.id;
    let fishingRod = fishingRodId ? bot.inventory.findInventoryItem(fishingRodId) : null;
    if (!fishingRod) {
      bot.chat("No fishing rod available to catch salmon.");
      return;
    }
    await bot.pathfinder.goto(new GoalLookAtBlock(waterBlock.position, bot.world));
    await bot.equip(fishingRod, "hand");
    // Fish until at least 1 salmon is caught (try up to 5 times)
    for (let i = 0; i < 5; i++) {
      await bot.fish();
      await bot.waitForTicks(10);
      salmon = bot.inventory.findInventoryItem(salmonId);
      if (salmon && salmon.count >= 1) break;
    }
    if (!salmon || salmon.count < 1) {
      bot.chat("Failed to catch salmon after several attempts.");
      return;
    }
  }

  // Step 2: Ensure a furnace is placed nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });

  // Helper: Try to place furnace at a valid nearby position
  async function tryPlaceFurnaceNearby() {
    const furnaceItem = bot.inventory.findInventoryItem(mcData.itemsByName["furnace"].id);
    if (!furnaceItem) return false;
    // Try several offsets
    const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    for (const offset of offsets) {
      const pos = bot.entity.position.offset(offset.x, offset.y, offset.z).floored();
      const blockAtPos = bot.blockAt(pos);
      if (blockAtPos && blockAtPos.name === "air") {
        // Check block below is solid
        const below = bot.blockAt(pos.offset(0, -1, 0));
        if (below && below.boundingBox === "block" && below.name !== "air" && below.name !== "water" && below.name !== "lava") {
          try {
            await placeItem(bot, "furnace", pos);
            return bot.blockAt(pos);
          } catch (e) {
            // Placement failed, try next
            continue;
          }
        }
      }
    }
    return null;
  }
  if (!furnaceBlock) {
    bot.chat("No furnace nearby, attempting to place one...");
    furnaceBlock = await tryPlaceFurnaceNearby();
    if (!furnaceBlock) {
      bot.chat("Failed to place furnace nearby. Exploring for a better spot...");
      // Move a bit and try again
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
      for (let i = 0; i < dirs.length && !furnaceBlock; i++) {
        await exploreUntil(bot, dirs[i], 10, () => null);
        furnaceBlock = await tryPlaceFurnaceNearby();
        if (furnaceBlock) break;
      }
      if (!furnaceBlock) {
        bot.chat("Still unable to place a furnace. Aborting.");
        return;
      }
    }
  }

  // Step 3: Find fuel in inventory
  const fuelOptions = ["coal", "charcoal", "oak_planks", "birch_planks", "acacia_planks", "jungle_planks", "spruce_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks", "oak_log", "birch_log", "acacia_log", "jungle_log", "spruce_log", "dark_oak_log", "mangrove_log", "cherry_log", "bamboo_block", "stick"];
  let fuelName = null;
  for (const name of fuelOptions) {
    if (mcData.itemsByName[name] && bot.inventory.findInventoryItem(mcData.itemsByName[name].id)) {
      fuelName = name;
      break;
    }
  }
  if (!fuelName) {
    bot.chat("No suitable fuel found in inventory.");
    return;
  }

  // Step 4: Smelt 1 salmon
  bot.chat(`Cooking 1 salmon using ${fuelName} as fuel...`);
  await smeltItem(bot, "salmon", fuelName, 1);

  // Step 5: Confirm cooked salmon in inventory
  const cookedSalmonId = mcData.itemsByName["cooked_salmon"].id;
  const cookedSalmon = bot.inventory.findInventoryItem(cookedSalmonId);
  if (cookedSalmon && cookedSalmon.count > 0) {
    bot.chat("Successfully cooked 1 salmon.");
  } else {
    bot.chat("Failed to cook salmon.");
  }
}