async function craftFishingRod(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Helper: Try to place crafting table at a valid adjacent position
  async function tryPlaceCraftingTable(bot) {
    const basePos = bot.entity.position.floored();
    const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, 1, 0), new Vec3(0, -1, 0)];
    for (const offset of offsets) {
      const pos = basePos.plus(offset);
      const blockBelow = bot.blockAt(pos.offset(0, -1, 0));
      const blockAtPos = bot.blockAt(pos);
      if (blockAtPos && blockAtPos.name === "air" && blockBelow && blockBelow.boundingBox === "block" && blockBelow.name !== "air") {
        try {
          await placeItem(bot, "crafting_table", pos);
          return pos;
        } catch (e) {
          // Try next position
        }
      }
    }
    throw new Error("Could not place crafting table nearby.");
  }

  // 1. Check if already have a fishing rod
  if (bot.inventory.count(mcData.itemsByName["fishing_rod"].id) > 0) {
    bot.chat("Already have a fishing rod.");
    return;
  }

  // 2. Ensure at least 3 sticks
  let stickCount = bot.inventory.count(mcData.itemsByName["stick"].id);
  if (stickCount < 3) {
    // Try to craft sticks from planks
    const plankNames = ["oak_planks", "spruce_planks", "birch_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"];
    let plankType = null;
    for (const name of plankNames) {
      if (bot.inventory.count(mcData.itemsByName[name]?.id || -1) >= 2) {
        plankType = name;
        break;
      }
    }
    if (!plankType) {
      bot.chat("Not enough planks to craft sticks.");
      return;
    }
    bot.chat("Crafting sticks...");
    await craftItem(bot, "stick", 1); // 1 recipe = 4 sticks
    stickCount = bot.inventory.count(mcData.itemsByName["stick"].id);
    if (stickCount < 3) {
      bot.chat("Failed to craft enough sticks.");
      return;
    }
  }

  // 3. Ensure at least 2 string
  let stringCount = bot.inventory.count(mcData.itemsByName["string"].id);
  if (stringCount < 2) {
    bot.chat("Not enough string to craft a fishing rod.");
    return;
  }

  // 4. Place crafting table if not already placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    bot.chat("Placing crafting table...");
    try {
      await tryPlaceCraftingTable(bot);
      craftingTableBlock = bot.findBlock({
        matching: mcData.blocksByName["crafting_table"].id,
        maxDistance: 4
      });
      if (!craftingTableBlock) {
        bot.chat("Failed to place crafting table nearby.");
        return;
      }
    } catch (e) {
      bot.chat("Failed to place crafting table nearby.");
      return;
    }
  }

  // 5. Craft fishing rod
  bot.chat("Crafting fishing rod...");
  await craftItem(bot, "fishing_rod", 1);

  // 6. Confirm
  if (bot.inventory.count(mcData.itemsByName["fishing_rod"].id) > 0) {
    bot.chat("Successfully crafted a fishing rod!");
  } else {
    bot.chat("Failed to craft a fishing rod.");
  }
}