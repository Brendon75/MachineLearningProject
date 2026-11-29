async function craftCraftingTable(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // Step 1: Check if crafting table is already in inventory
  const craftingTableId = mcData.itemsByName["crafting_table"].id;
  const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
  if (craftingTableItem) {
    bot.chat("Already have a crafting table in inventory.");
    return;
  }

  // Step 2: Check for planks in inventory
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

  // Step 3: If not enough planks, craft from logs
  if (totalPlanks < 4) {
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
    // Craft planks from logs (1 log = 4 planks)
    bot.chat(`Crafting planks from ${logName}...`);
    await craftItem(bot, logName.replace("_log", "_planks"), 1);
    plankName = logName.replace("_log", "_planks");
    totalPlanks += 4;
  }

  // Step 4: Craft the crafting table
  if (totalPlanks >= 4) {
    bot.chat("Crafting a crafting table...");
    await craftItem(bot, "crafting_table", 1);
    bot.chat("Crafted a crafting table.");
  } else {
    bot.chat("Not enough planks to craft a crafting table.");
  }
}