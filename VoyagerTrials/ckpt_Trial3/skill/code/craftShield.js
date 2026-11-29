async function craftShield(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Helper: get a random direction Vec3
  function getRandomDirection() {
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    return dirs[Math.floor(Math.random() * dirs.length)];
  }

  // 1. Check if already have a shield
  const shieldId = mcData.itemsByName["shield"].id;
  if (bot.inventory.count(shieldId) > 0) {
    bot.chat("Already have a shield.");
    return;
  }

  // 2. Ensure at least 6 planks (any type)
  const plankNames = ["oak_planks", "spruce_planks", "birch_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"];
  const logNames = ["oak_log", "spruce_log", "birch_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];
  let plankCount = 0;
  let plankType = null;
  for (const plankName of plankNames) {
    const count = bot.inventory.count(mcData.itemsByName[plankName].id);
    if (count > 0 && !plankType) plankType = plankName;
    plankCount += count;
  }

  // If not enough planks, gather logs and craft planks
  while (plankCount < 6) {
    // Try to find a log in inventory
    let logType = null;
    for (const logName of logNames) {
      if (bot.inventory.count(mcData.itemsByName[logName].id) > 0) {
        logType = logName;
        break;
      }
    }
    // If no logs, mine one
    if (!logType) {
      bot.chat("Not enough planks, searching for a log...");
      let foundLog = null;
      let foundLogName = null;
      for (const logName of logNames) {
        const block = bot.findBlock({
          matching: mcData.blocksByName[logName]?.id,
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
        const dir = getRandomDirection();
        await exploreUntil(bot, dir, 60, () => {
          for (const logName of logNames) {
            const block = bot.findBlock({
              matching: mcData.blocksByName[logName]?.id,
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
          matching: mcData.blocksByName[logName]?.id,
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
    }
    // Craft planks from logs
    plankType = logType.replace("_log", "_planks");
    const logsToUse = Math.ceil((6 - plankCount) / 4);
    bot.chat(`Crafting ${logsToUse * 4} ${plankType} from ${logsToUse} ${logType}...`);
    await craftItem(bot, plankType, logsToUse);
    plankCount += logsToUse * 4;
  }

  // 3. Ensure at least 1 iron ingot
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  if (bot.inventory.count(ironIngotId) < 1) {
    bot.chat("Not enough iron ingots to craft a shield.");
    return;
  }

  // 4. Place crafting table if not already placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    bot.chat("Placing crafting table...");
    const placePos = bot.entity.position.offset(1, 0, 0);
    await placeItem(bot, "crafting_table", placePos);
    craftingTableBlock = bot.blockAt(placePos);
  }

  // 5. Craft shield
  bot.chat("Crafting shield...");
  await craftItem(bot, "shield", 1);

  // 6. Confirm
  if (bot.inventory.count(shieldId) > 0) {
    bot.chat("Successfully crafted a shield!");
  } else {
    bot.chat("Failed to craft a shield.");
  }
}