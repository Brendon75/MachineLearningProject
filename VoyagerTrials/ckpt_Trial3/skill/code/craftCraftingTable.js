async function craftCraftingTable(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");
  const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];
  const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"];

  // 1. Check if already have a crafting table
  if (bot.inventory.count(mcData.itemsByName["crafting_table"].id) > 0) {
    bot.chat("Already have a crafting table.");
    return;
  }

  // 2. Count total planks in inventory
  let plankCount = 0;
  let plankType = null;
  for (const plankName of plankNames) {
    const count = bot.inventory.count(mcData.itemsByName[plankName].id);
    if (count > 0 && !plankType) plankType = plankName;
    plankCount += count;
  }

  // 3. If not enough planks, check for logs and craft planks
  if (plankCount < 4) {
    // Count total logs
    let logCount = 0;
    let logType = null;
    for (const logName of logNames) {
      const count = bot.inventory.count(mcData.itemsByName[logName].id);
      if (count > 0 && !logType) logType = logName;
      logCount += count;
    }

    // If no logs, mine one
    if (logCount === 0) {
      bot.chat("No logs in inventory, searching for a log...");
      // Try to find a log nearby
      let foundLog = null;
      let foundLogName = null;
      for (const logName of logNames) {
        const block = bot.findBlock({
          matching: mcData.blocksByName[logName].id,
          maxDistance: 32
        });
        if (block) {
          foundLog = block;
          foundLogName = logName;
          break;
        }
      }
      // If not found, explore until found
      if (!foundLog) {
        const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
        const dir = dirs[Math.floor(Math.random() * dirs.length)];
        await exploreUntil(bot, dir, 60, () => {
          for (const logName of logNames) {
            const block = bot.findBlock({
              matching: mcData.blocksByName[logName].id,
              maxDistance: 32
            });
            if (block) return block;
          }
          return null;
        });
      }
      // Try to find again
      for (const logName of logNames) {
        const block = bot.findBlock({
          matching: mcData.blocksByName[logName].id,
          maxDistance: 32
        });
        if (block) {
          foundLog = block;
          foundLogName = logName;
          break;
        }
      }
      if (!foundLog) {
        bot.chat("Could not find any wood log after exploring.");
        return;
      }
      bot.chat(`Mining 1 ${foundLogName}...`);
      await mineBlock(bot, foundLogName, 1);
      logType = foundLogName;
      logCount = 1;
    }

    // Craft planks from logs
    // Each log gives 4 planks, so 1 log is enough for 4 planks
    plankType = logType.replace("_log", "_planks");
    const logsToUse = Math.ceil((4 - plankCount) / 4);
    bot.chat(`Crafting ${logsToUse * 4} ${plankType} from ${logsToUse} ${logType}...`);
    // Use the crafting helper for planks
    await craftItem(bot, plankType, logsToUse);
    plankCount += logsToUse * 4;
  }

  // 4. Find a plank type with at least 4 planks
  let plankToUse = null;
  for (const plankName of plankNames) {
    if (bot.inventory.count(mcData.itemsByName[plankName].id) >= 4) {
      plankToUse = plankName;
      break;
    }
  }
  if (!plankToUse) {
    bot.chat("Not enough planks to craft a crafting table.");
    return;
  }

  // 5. Craft the crafting table using the helper
  bot.chat("Crafting 1 crafting table...");
  await craftItem(bot, "crafting_table", 1);
  bot.chat("Crafted 1 crafting table.");
}