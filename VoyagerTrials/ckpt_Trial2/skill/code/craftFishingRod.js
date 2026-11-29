async function craftFishingRod(bot) {
  const mcData = require('minecraft-data')(bot.version);

  // 1. Check if already have a fishing rod
  const fishingRodId = mcData.itemsByName["fishing_rod"].id;
  if (bot.inventory.findInventoryItem(fishingRodId)) {
    bot.chat("Already have a fishing rod.");
    return;
  }

  // 2. Ensure at least 3 sticks
  const stickId = mcData.itemsByName["stick"].id;
  let stickItem = bot.inventory.findInventoryItem(stickId);
  let stickCount = stickItem ? stickItem.count : 0;
  if (stickCount < 3) {
    // Try to craft sticks from planks
    const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks"];
    let plankType = null;
    for (const plankName of plankNames) {
      const plankId = mcData.itemsByName[plankName]?.id;
      const item = plankId ? bot.inventory.findInventoryItem(plankId) : null;
      if (item && item.count > 0) {
        plankType = plankName;
        break;
      }
    }
    // If not enough planks, craft from logs
    if (!plankType) {
      const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log", "cherry_log", "bamboo_block"];
      let logType = null;
      for (const logName of logNames) {
        const logId = mcData.itemsByName[logName]?.id;
        const item = logId ? bot.inventory.findInventoryItem(logId) : null;
        if (item && item.count > 0) {
          logType = logName;
          break;
        }
      }
      if (!logType) {
        bot.chat("No logs available to craft planks for sticks. Please gather logs first.");
        return;
      }
      bot.chat(`Crafting 1 ${logType} into planks...`);
      await craftItem(bot, logType.replace("_log", "_planks"), 1);
      plankType = logType.replace("_log", "_planks");
    }
    bot.chat("Crafting sticks from planks...");
    await craftItem(bot, "stick", 1); // Each craft gives 4 sticks
    stickItem = bot.inventory.findInventoryItem(stickId);
    stickCount = stickItem ? stickItem.count : 0;
    if (stickCount < 3) {
      bot.chat("Failed to craft enough sticks.");
      return;
    }
  }

  // 3. Ensure at least 2 string
  const stringId = mcData.itemsByName["string"].id;
  let stringItem = bot.inventory.findInventoryItem(stringId);
  let stringCount = stringItem ? stringItem.count : 0;
  while (stringCount < 2) {
    bot.chat("Not enough string, searching for spiders...");
    const Vec3 = require('vec3');
    // Explore until find a spider
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    let spider = await exploreUntil(bot, dir, 60, () => {
      return bot.nearestEntity(e => e.name === "spider" && e.position.distanceTo(bot.entity.position) < 32);
    });
    if (!spider) {
      bot.chat("Could not find a spider after exploring.");
      return;
    }
    bot.chat("Killing spider for string...");
    await killMob(bot, "spider", 300);
    // Update string count
    stringItem = bot.inventory.findInventoryItem(stringId);
    stringCount = stringItem ? stringItem.count : 0;
  }

  // 4. Place crafting table if not nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    const craftingTableId = mcData.itemsByName["crafting_table"].id;
    const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
    if (!craftingTableItem) {
      // Try to craft a crafting table if possible
      const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks"];
      let totalPlanks = 0;
      for (const plankName of plankNames) {
        const plankId = mcData.itemsByName[plankName]?.id;
        const item = plankId ? bot.inventory.findInventoryItem(plankId) : null;
        if (item) totalPlanks += item.count;
      }
      if (totalPlanks < 4) {
        bot.chat("Not enough planks to craft a crafting table.");
        return;
      }
      bot.chat("Crafting crafting table...");
      await craftItem(bot, "crafting_table", 1);
    }
    const Vec3 = require('vec3');
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", pos);
    craftingTableBlock = bot.blockAt(pos);
  }

  // 5. Craft fishing rod
  bot.chat("Crafting fishing rod...");
  await craftItem(bot, "fishing_rod", 1);
  bot.chat("Crafted 1 fishing rod.");
}