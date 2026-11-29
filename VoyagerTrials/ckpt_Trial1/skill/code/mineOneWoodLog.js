async function mineOneWoodLog(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // List of valid log block names
  const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];

  // Check if we already have a log in inventory
  let hasLog = false;
  for (const logName of logNames) {
    const logItem = bot.inventory.findInventoryItem(mcData.itemsByName[logName]?.id);
    if (logItem) {
      hasLog = true;
      break;
    }
  }
  if (hasLog) {
    bot.chat("Already have a wood log in inventory.");
    return;
  }

  // Try to find a log block nearby
  let logBlock = null;
  for (const logName of logNames) {
    logBlock = bot.findBlock({
      matching: mcData.blocksByName[logName].id,
      maxDistance: 32
    });
    if (logBlock) break;
  }

  // If not found, explore until we find one
  if (!logBlock) {
    bot.chat("No log nearby, exploring to find one...");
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
      logBlock = bot.findBlock({
        matching: mcData.blocksByName[logName].id,
        maxDistance: 32
      });
      if (logBlock) break;
    }
    if (!logBlock) {
      bot.chat("Could not find any log after exploring.");
      return;
    }
  }

  // Mine the log block
  for (const logName of logNames) {
    if (logBlock.name === logName) {
      bot.chat(`Mining 1 ${logName}...`);
      await mineBlock(bot, logName, 1);
      bot.chat(`Mined 1 ${logName}.`);
      return;
    }
  }
}