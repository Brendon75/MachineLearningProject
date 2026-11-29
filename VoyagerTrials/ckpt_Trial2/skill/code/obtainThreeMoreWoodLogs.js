async function obtainThreeMoreWoodLogs(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // List of all log block names
  const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];

  // 1. Count total logs in inventory
  let totalLogs = 0;
  for (const logName of logNames) {
    const item = bot.inventory.findInventoryItem(mcData.itemsByName[logName]?.id);
    if (item) totalLogs += item.count;
  }

  // 2. If already have enough, return
  if (totalLogs >= 4) {
    bot.chat("Already have at least 4 wood logs.");
    return;
  }

  // 3. Calculate how many more logs are needed
  const logsNeeded = 4 - totalLogs;
  bot.chat(`Need ${logsNeeded} more wood logs.`);

  // 4. Mine logs one by one
  for (let i = 0; i < logsNeeded; i++) {
    let foundLogBlock = null;
    let logNameToMine = null;

    // Try to find any log nearby
    for (const logName of logNames) {
      foundLogBlock = bot.findBlock({
        matching: mcData.blocksByName[logName].id,
        maxDistance: 32
      });
      if (foundLogBlock) {
        logNameToMine = logName;
        break;
      }
    }

    // If not found, explore in a random direction until found
    if (!foundLogBlock) {
      bot.chat("No logs nearby, exploring...");
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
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
      // Try to find again
      for (const logName of logNames) {
        foundLogBlock = bot.findBlock({
          matching: mcData.blocksByName[logName].id,
          maxDistance: 32
        });
        if (foundLogBlock) {
          logNameToMine = logName;
          break;
        }
      }
      if (!foundLogBlock) {
        bot.chat("Could not find any logs after exploring.");
        return;
      }
    }

    // Mine the found log
    bot.chat(`Mining 1 ${logNameToMine}...`);
    await mineBlock(bot, logNameToMine, 1);
    bot.chat(`Mined 1 ${logNameToMine}.`);
  }
  bot.chat("Obtained 3 more wood logs.");
}