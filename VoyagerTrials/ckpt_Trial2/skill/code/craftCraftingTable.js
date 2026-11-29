async function craftCraftingTable(bot) {
  const mcData = require('minecraft-data')(bot.version);

  // Step 1: Check if already have a crafting table
  const craftingTableId = mcData.itemsByName["crafting_table"].id;
  const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
  if (craftingTableItem) {
    bot.chat("Already have a crafting table.");
    return;
  }

  // Step 2: Count total wooden planks in inventory
  const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks"];
  let totalPlanks = 0;
  for (const plankName of plankNames) {
    const plankId = mcData.itemsByName[plankName]?.id;
    if (!plankId) continue;
    const item = bot.inventory.findInventoryItem(plankId);
    if (item) totalPlanks += item.count;
  }

  // Step 3: If not enough planks, craft from logs
  if (totalPlanks < 4) {
    // List of all log block names
    const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log", "cherry_log", "bamboo_block"];
    let logsAvailable = 0;
    for (const logName of logNames) {
      const logId = mcData.itemsByName[logName]?.id;
      if (!logId) continue;
      const item = bot.inventory.findInventoryItem(logId);
      if (item) logsAvailable += item.count;
    }
    if (logsAvailable === 0) {
      bot.chat("No logs available to craft planks. Please gather logs first.");
      return;
    }
    // Craft enough planks to reach 4
    const planksNeeded = Math.ceil((4 - totalPlanks) / 4);
    let logsToUse = [];
    for (const logName of logNames) {
      const logId = mcData.itemsByName[logName]?.id;
      if (!logId) continue;
      const item = bot.inventory.findInventoryItem(logId);
      if (item) {
        for (let i = 0; i < item.count; i++) {
          logsToUse.push(logName);
          if (logsToUse.length >= planksNeeded) break;
        }
      }
      if (logsToUse.length >= planksNeeded) break;
    }
    for (const logName of logsToUse) {
      bot.chat(`Crafting 1 ${logName} into planks...`);
      await craftItem(bot, logName.replace("_log", "_planks"), 1);
    }
  }

  // Step 4: Craft the crafting table
  bot.chat("Crafting 1 crafting table...");
  await craftItem(bot, "crafting_table", 1);
  bot.chat("Crafted 1 crafting table.");
}