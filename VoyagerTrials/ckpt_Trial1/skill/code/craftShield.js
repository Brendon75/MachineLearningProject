async function craftShield(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if shield already in inventory
  const shieldId = mcData.itemsByName["shield"].id;
  if (bot.inventory.findInventoryItem(shieldId)) {
    bot.chat("Already have a shield.");
    return;
  }

  // 2. Check for iron ingot
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  let ironIngot = bot.inventory.findInventoryItem(ironIngotId);

  // 3. If no iron ingot, check for raw_iron
  if (!ironIngot) {
    const rawIronId = mcData.itemsByName["raw_iron"].id;
    let rawIron = bot.inventory.findInventoryItem(rawIronId);

    // 4. If no raw_iron, get from chest at (497, 63, 397)
    if (!rawIron) {
      bot.chat("Getting raw iron from chest...");
      await getItemFromChest(bot, new Vec3(497, 63, 397), {
        "raw_iron": 1
      });
      rawIron = bot.inventory.findInventoryItem(rawIronId);
      if (!rawIron) {
        bot.chat("Failed to get raw iron from chest.");
        return;
      }
    }

    // 5. Place furnace if not already placed nearby
    let furnaceBlock = bot.findBlock({
      matching: mcData.blocksByName["furnace"].id,
      maxDistance: 4
    });
    if (!furnaceBlock) {
      const pos = bot.entity.position.offset(1, 0, 0);
      bot.chat("Placing furnace...");
      await placeItem(bot, "furnace", pos);
      furnaceBlock = bot.blockAt(pos);
    }

    // 6. Smelt raw_iron into iron_ingot using coal as fuel
    bot.chat("Smelting raw iron into iron ingot...");
    await smeltItem(bot, "raw_iron", "coal", 1);
    ironIngot = bot.inventory.findInventoryItem(ironIngotId);
    if (!ironIngot) {
      bot.chat("Failed to smelt iron ingot.");
      return;
    }
  }

  // 7. Check for at least 6 planks
  const plankTypes = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"];
  let totalPlanks = 0;
  for (const name of plankTypes) {
    const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
    if (item) totalPlanks += item.count;
  }
  if (totalPlanks < 6) {
    // Try to craft planks from logs
    const logTypes = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];
    let logName = null;
    for (const name of logTypes) {
      const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
      if (item) {
        logName = name;
        break;
      }
    }
    if (logName) {
      bot.chat("Crafting planks from logs...");
      // Each log gives 4 planks, so craft enough to reach 6
      const needed = Math.ceil((6 - totalPlanks) / 4);
      await craftItem(bot, logName.replace("_log", "_planks"), needed);
    } else {
      bot.chat("Not enough planks or logs to craft shield.");
      return;
    }
  }

  // 8. Place crafting table if not already placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    const pos = bot.entity.position.offset(1, 0, 1);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", pos);
    craftingTableBlock = bot.blockAt(pos);
  }

  // 9. Craft shield
  bot.chat("Crafting shield...");
  await craftItem(bot, "shield", 1);

  // 10. Confirm
  if (bot.inventory.findInventoryItem(shieldId)) {
    bot.chat("Successfully crafted a shield!");
  } else {
    bot.chat("Failed to craft shield.");
  }
}