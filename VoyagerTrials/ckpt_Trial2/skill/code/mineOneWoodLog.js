async function mineOneWoodLog(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // List of all log block names
  const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];

  // 1. Check inventory for any log
  let hasLog = false;
  for (const logName of logNames) {
    const item = bot.inventory.findInventoryItem(mcData.itemsByName[logName]?.id);
    if (item) {
      hasLog = true;
      break;
    }
  }
  if (hasLog) {
    bot.chat("Already have a wood log.");
    return;
  }

  // 2. Try to find a log nearby
  let foundLogBlock = null;
  for (const logName of logNames) {
    foundLogBlock = bot.findBlock({
      matching: mcData.blocksByName[logName].id,
      maxDistance: 32
    });
    if (foundLogBlock) break;
  }

  // 3. If not found, explore until find a log
  if (!foundLogBlock) {
    bot.chat("No logs nearby, exploring...");
    // Pick a random direction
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
    // Try to find again
    for (const logName of logNames) {
      foundLogBlock = bot.findBlock({
        matching: mcData.blocksByName[logName].id,
        maxDistance: 32
      });
      if (foundLogBlock) break;
    }
    if (!foundLogBlock) {
      bot.chat("Could not find any logs after exploring.");
      return;
    }
  }

  // 4. Mine the found log
  let logNameToMine = null;
  for (const logName of logNames) {
    if (foundLogBlock.name === logName) {
      logNameToMine = logName;
      break;
    }
  }
  if (!logNameToMine) {
    bot.chat("Found log block, but could not identify its type.");
    return;
  }
  bot.chat(`Mining 1 ${logNameToMine}...`);
  await mineBlock(bot, logNameToMine, 1);
  bot.chat("Mined 1 wood log.");
}