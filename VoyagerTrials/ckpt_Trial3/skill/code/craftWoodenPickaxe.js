async function craftWoodenPickaxe(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have a wooden pickaxe
  const pickaxeNames = ["wooden_pickaxe", "oak_pickaxe", "spruce_pickaxe", "birch_pickaxe", "jungle_pickaxe", "acacia_pickaxe", "dark_oak_pickaxe", "mangrove_pickaxe"];
  for (const name of pickaxeNames) {
    if (mcData.itemsByName[name] && bot.inventory.count(mcData.itemsByName[name].id) > 0) {
      bot.chat("Already have a wooden pickaxe.");
      return;
    }
  }

  // 2. Ensure at least 3 planks (any type)
  const plankNames = ["oak_planks", "spruce_planks", "birch_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"];
  let plankType = null;
  let plankCount = 0;
  for (const plankName of plankNames) {
    const count = bot.inventory.count(mcData.itemsByName[plankName].id);
    if (count > 0 && !plankType) plankType = plankName;
    plankCount += count;
  }
  if (plankCount < 3) {
    // Find a log to craft planks from
    const logNames = ["oak_log", "spruce_log", "birch_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];
    let logType = null;
    for (const logName of logNames) {
      if (bot.inventory.count(mcData.itemsByName[logName].id) > 0) {
        logType = logName;
        break;
      }
    }
    if (!logType) {
      bot.chat("No logs available to craft planks.");
      return;
    }
    plankType = logType.replace("_log", "_planks");
    const logsNeeded = Math.ceil((3 - plankCount) / 4);
    bot.chat(`Crafting ${logsNeeded * 4} ${plankType} from ${logsNeeded} ${logType}...`);
    await craftItem(bot, plankType, logsNeeded);
    plankCount += logsNeeded * 4;
  }

  // 3. Ensure at least 2 sticks
  const stickCount = bot.inventory.count(mcData.itemsByName["stick"].id);
  if (stickCount < 2) {
    // Use any plank type for sticks
    let plankForSticks = null;
    for (const plankName of plankNames) {
      if (bot.inventory.count(mcData.itemsByName[plankName].id) >= 2) {
        plankForSticks = plankName;
        break;
      }
    }
    if (!plankForSticks) {
      bot.chat("Not enough planks to craft sticks.");
      return;
    }
    bot.chat("Crafting sticks...");
    await craftItem(bot, "stick", 1); // 1 recipe = 4 sticks
  }

  // 4. Place crafting table if not already placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName.crafting_table.id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    // Place crafting table at a nearby position
    const placePos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", placePos);
    craftingTableBlock = bot.blockAt(placePos);
  }

  // 5. Craft wooden pickaxe
  bot.chat("Crafting wooden pickaxe...");
  await craftItem(bot, "wooden_pickaxe", 1);
  bot.chat("Crafted wooden pickaxe.");
}