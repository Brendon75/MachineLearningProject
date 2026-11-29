async function smeltFourRawIron(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check for at least 4 raw iron
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  const rawIron = bot.inventory.findInventoryItem(rawIronId);
  if (!rawIron || rawIron.count < 4) {
    bot.chat("Not enough raw iron to smelt (need 4).");
    return;
  }

  // 2. Check for fuel (coal or planks)
  let fuelName = null;
  let fuelCount = 0;
  const coalId = mcData.itemsByName["coal"].id;
  const planksId = mcData.itemsByName["oak_planks"].id;
  const coal = bot.inventory.findInventoryItem(coalId);
  const planks = bot.inventory.findInventoryItem(planksId);
  if (coal && coal.count >= 4) {
    fuelName = "coal";
    fuelCount = coal.count;
  } else if (planks && planks.count >= 4) {
    fuelName = "oak_planks";
    fuelCount = planks.count;
  } else {
    // Try to craft planks from logs
    const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log", "cherry_log", "bamboo_block"];
    let totalPlanks = planks ? planks.count : 0;
    let logType = null;
    let logCount = 0;
    for (const logName of logNames) {
      const logId = mcData.itemsByName[logName]?.id;
      const logItem = logId ? bot.inventory.findInventoryItem(logId) : null;
      if (logItem && logItem.count > 0) {
        logType = logName;
        logCount = logItem.count;
        break;
      }
    }
    if (logType) {
      // Each log crafts into 4 planks
      const planksNeeded = 4 - totalPlanks;
      const logsNeeded = Math.ceil(planksNeeded / 4);
      const craftCount = Math.min(logCount, logsNeeded);
      bot.chat(`Crafting ${craftCount} ${logType} into planks for fuel...`);
      await craftItem(bot, logType.replace("_log", "_planks"), craftCount);
      // Recount planks
      const newPlanks = bot.inventory.findInventoryItem(planksId);
      if (newPlanks && newPlanks.count >= 4) {
        fuelName = "oak_planks";
        fuelCount = newPlanks.count;
      }
    }
  }

  // 3. If still not enough fuel, mine coal_ore nearby
  if (!fuelName) {
    bot.chat("Not enough fuel, mining coal ore...");
    // Try to find coal_ore nearby
    let coalOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["coal_ore"].id,
      maxDistance: 32,
      count: 4
    });
    if (coalOreBlocks.length === 0) {
      // Explore until find coal_ore
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      await exploreUntil(bot, dir, 60, () => {
        const found = bot.findBlocks({
          matching: mcData.blocksByName["coal_ore"].id,
          maxDistance: 32,
          count: 4
        });
        return found.length > 0 ? found : null;
      });
      coalOreBlocks = bot.findBlocks({
        matching: mcData.blocksByName["coal_ore"].id,
        maxDistance: 32,
        count: 4
      });
    }
    if (coalOreBlocks.length > 0) {
      bot.chat("Mining coal ore for fuel...");
      await mineBlock(bot, "coal_ore", Math.min(4, coalOreBlocks.length));
      // Recount coal
      const newCoal = bot.inventory.findInventoryItem(coalId);
      if (newCoal && newCoal.count >= 4) {
        fuelName = "coal";
        fuelCount = newCoal.count;
      }
    }
  }

  // 4. If still not enough, try again to craft planks from logs (in case new logs were acquired)
  if (!fuelName) {
    const planks2 = bot.inventory.findInventoryItem(planksId);
    if (planks2 && planks2.count >= 4) {
      fuelName = "oak_planks";
      fuelCount = planks2.count;
    }
  }

  // 5. If still not enough, fail
  if (!fuelName) {
    bot.chat("Still not enough fuel to smelt 4 raw iron.");
    return;
  }

  // 6. Place furnace if needed
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });
  if (!furnaceBlock) {
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing furnace...");
    await placeItem(bot, "furnace", pos);
    furnaceBlock = bot.blockAt(pos);
  }

  // 7. Smelt 4 raw iron
  bot.chat(`Smelting 4 raw iron using ${fuelName}...`);
  await smeltItem(bot, "raw_iron", fuelName, 4);

  // 8. Confirm
  const ironIngotId = mcData.itemsByName["iron_ingot"].id;
  const ironIngot = bot.inventory.findInventoryItem(ironIngotId);
  if (ironIngot && ironIngot.count >= 5) {
    bot.chat("Successfully smelted 4 raw iron into iron ingots!");
  } else {
    bot.chat("Failed to smelt 4 raw iron.");
  }
}