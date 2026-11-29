async function craftWoodenPickaxe(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have a wooden pickaxe
  const pickaxeNames = ["wooden_pickaxe", "oak_pickaxe", "birch_pickaxe", "spruce_pickaxe", "jungle_pickaxe", "acacia_pickaxe", "dark_oak_pickaxe", "mangrove_pickaxe", "bamboo_pickaxe", "cherry_pickaxe"];
  for (const name of pickaxeNames) {
    const id = mcData.itemsByName[name]?.id;
    if (id && bot.inventory.findInventoryItem(id)) {
      bot.chat("Already have a wooden pickaxe.");
      return;
    }
  }

  // 2. Count total planks in inventory
  const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks"];
  let totalPlanks = 0;
  let plankType = null;
  for (const plankName of plankNames) {
    const plankId = mcData.itemsByName[plankName]?.id;
    const item = plankId ? bot.inventory.findInventoryItem(plankId) : null;
    if (item) {
      totalPlanks += item.count;
      if (!plankType) plankType = plankName;
    }
  }

  // 3. If not enough planks, craft from logs
  if (totalPlanks < 3) {
    // List of all log block names
    const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log", "cherry_log", "bamboo_block"];
    let logsAvailable = 0;
    let logType = null;
    for (const logName of logNames) {
      const logId = mcData.itemsByName[logName]?.id;
      const item = logId ? bot.inventory.findInventoryItem(logId) : null;
      if (item) {
        logsAvailable += item.count;
        if (!logType) logType = logName;
      }
    }
    if (logsAvailable === 0) {
      bot.chat("No logs available to craft planks. Please gather logs first.");
      return;
    }
    // Craft enough planks to reach 3
    const planksNeeded = Math.ceil((3 - totalPlanks) / 4);
    for (let i = 0; i < planksNeeded; i++) {
      bot.chat(`Crafting 1 ${logType} into planks...`);
      await craftItem(bot, logType.replace("_log", "_planks"), 1);
    }
    // Update plankType for crafting pickaxe
    plankType = logType.replace("_log", "_planks");
  }

  // 4. Check if have at least 2 sticks, if not, craft from planks
  const stickId = mcData.itemsByName["stick"].id;
  let stickItem = bot.inventory.findInventoryItem(stickId);
  if (!stickItem || stickItem.count < 2) {
    // Use any plank type for sticks
    let plankForStick = plankType;
    if (!plankForStick) {
      for (const plankName of plankNames) {
        const plankId = mcData.itemsByName[plankName]?.id;
        if (plankId && bot.inventory.findInventoryItem(plankId)) {
          plankForStick = plankName;
          break;
        }
      }
    }
    if (!plankForStick) {
      bot.chat("No planks available to craft sticks.");
      return;
    }
    bot.chat("Crafting sticks from planks...");
    await craftItem(bot, "stick", 1); // Each craft gives 4 sticks
  }

  // 5. Place crafting table near the bot if not already placed
  const craftingTableId = mcData.itemsByName["crafting_table"].id;
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
    if (!craftingTableItem) {
      bot.chat("No crafting table available to place.");
      return;
    }
    // Find a nearby position to place
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", pos);
    craftingTableBlock = bot.blockAt(pos);
  }

  // 6. Craft the wooden pickaxe
  bot.chat("Crafting wooden pickaxe...");
  await craftItem(bot, "wooden_pickaxe", 1);
  bot.chat("Crafted 1 wooden pickaxe.");
}