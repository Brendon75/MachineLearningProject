async function craftWoodenPickaxe(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have a wooden pickaxe
  const pickaxeNames = ["wooden_pickaxe", "oak_pickaxe", "birch_pickaxe", "spruce_pickaxe", "jungle_pickaxe", "acacia_pickaxe", "dark_oak_pickaxe", "mangrove_pickaxe"];
  for (const name of pickaxeNames) {
    const item = mcData.itemsByName[name];
    if (item && bot.inventory.findInventoryItem(item.id)) {
      bot.chat("Already have a wooden pickaxe.");
      return;
    }
  }

  // 2. Ensure at least 3 planks
  const plankTypes = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"];
  let totalPlanks = 0;
  let plankName = null;
  for (const name of plankTypes) {
    const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
    if (item) {
      totalPlanks += item.count;
      if (!plankName) plankName = name;
    }
  }
  // If not enough planks, craft from logs
  if (totalPlanks < 3) {
    // Find logs in inventory
    const logTypes = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];
    let logName = null;
    for (const name of logTypes) {
      const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
      if (item) {
        logName = name;
        break;
      }
    }
    if (!logName) {
      bot.chat("No logs available to craft planks.");
      return;
    }
    bot.chat(`Crafting planks from ${logName}...`);
    // Craft enough planks to reach at least 3
    const needed = Math.ceil((3 - totalPlanks) / 4);
    await craftItem(bot, logName.replace("_log", "_planks"), needed);
    plankName = logName.replace("_log", "_planks");
    totalPlanks += needed * 4;
  }

  // 3. Ensure at least 2 sticks
  let stickCount = 0;
  const stickItem = bot.inventory.findInventoryItem(mcData.itemsByName["stick"].id);
  if (stickItem) stickCount = stickItem.count;
  if (stickCount < 2) {
    // Need to craft sticks (2 planks = 4 sticks)
    if (!plankName) {
      // Find any plank
      for (const name of plankTypes) {
        const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
        if (item && item.count >= 2) {
          plankName = name;
          break;
        }
      }
    }
    if (!plankName) {
      bot.chat("Not enough planks to craft sticks.");
      return;
    }
    bot.chat("Crafting sticks...");
    await craftItem(bot, "stick", 1);
  }

  // 4. Place crafting table if not already placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    // Place crafting table next to bot
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", pos);
    craftingTableBlock = bot.blockAt(pos);
  }

  // 5. Craft wooden pickaxe
  bot.chat("Crafting wooden pickaxe...");
  await craftItem(bot, "wooden_pickaxe", 1);
  bot.chat("Crafted wooden pickaxe.");
}