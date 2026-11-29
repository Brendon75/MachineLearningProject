async function cookOneCod(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have cooked cod
  const cookedCodId = mcData.itemsByName["cooked_cod"].id;
  if (bot.inventory.findInventoryItem(cookedCodId)) {
    bot.chat("Already have cooked cod.");
    return;
  }

  // 2. Check for raw cod
  const rawCodId = mcData.itemsByName["cod"].id;
  const rawCod = bot.inventory.findInventoryItem(rawCodId);
  if (!rawCod || rawCod.count < 1) {
    bot.chat("No raw cod to cook.");
    return;
  }

  // 3. Ensure a furnace is placed nearby
  const furnaceBlockId = mcData.blocksByName["furnace"].id;
  let furnaceBlock = bot.findBlock({
    matching: furnaceBlockId,
    maxDistance: 4
  });

  // Helper: Try to place furnace at a valid nearby position
  async function tryPlaceFurnaceNearby() {
    const furnaceItem = bot.inventory.findInventoryItem(mcData.itemsByName["furnace"].id);
    if (!furnaceItem) {
      bot.chat("No furnace available to place.");
      return false;
    }
    // Try several offsets in random order
    const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    for (let i = offsets.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [offsets[i], offsets[j]] = [offsets[j], offsets[i]];
    }
    for (const offset of offsets) {
      const pos = bot.entity.position.offset(offset.x, offset.y, offset.z).floored();
      const below = bot.blockAt(pos.offset(0, -1, 0));
      const at = bot.blockAt(pos);
      if (below && below.name !== "air" && below.boundingBox === "block" && below.name !== "water" && at && at.name === "air") {
        try {
          await placeItem(bot, "furnace", pos);
          bot.chat(`Placed furnace at ${pos}`);
          return true;
        } catch (e) {
          // Try next position
        }
      }
    }
    return false;
  }
  if (!furnaceBlock) {
    bot.chat("No furnace nearby, trying to place one...");
    let placed = await tryPlaceFurnaceNearby();
    if (!placed) {
      // Try to place a cobblestone block to make a surface, then place furnace on top
      const cobblestoneId = mcData.itemsByName["cobblestone"].id;
      const cobble = bot.inventory.findInventoryItem(cobblestoneId);
      if (cobble && cobble.count > 0) {
        const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
        for (let i = offsets.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [offsets[i], offsets[j]] = [offsets[j], offsets[i]];
        }
        for (const offset of offsets) {
          const pos = bot.entity.position.offset(offset.x, offset.y, offset.z).floored();
          const below = bot.blockAt(pos.offset(0, -1, 0));
          const at = bot.blockAt(pos);
          if (below && below.name !== "air" && below.boundingBox === "block" && below.name !== "water" && at && at.name === "air") {
            try {
              await placeItem(bot, "cobblestone", pos);
              bot.chat(`Placed cobblestone at ${pos}`);
              await placeItem(bot, "furnace", pos.offset(0, 1, 0));
              bot.chat(`Placed furnace at ${pos.offset(0, 1, 0)}`);
              placed = true;
              break;
            } catch (e) {
              // Try next position
            }
          }
        }
      }
    }
    // After placement attempts, check again for furnace
    furnaceBlock = bot.findBlock({
      matching: furnaceBlockId,
      maxDistance: 4
    });
    if (!furnaceBlock) {
      bot.chat("Failed to place furnace nearby. Try moving to a flatter area.");
      return;
    }
  }

  // 4. Check for fuel (coal, then planks, then craft planks from logs if needed)
  let fuelName = null;
  const coalId = mcData.itemsByName["coal"].id;
  const planksId = mcData.itemsByName["oak_planks"].id;
  const coal = bot.inventory.findInventoryItem(coalId);
  const planks = bot.inventory.findInventoryItem(planksId);
  if (coal && coal.count >= 1) {
    fuelName = "coal";
  } else if (planks && planks.count >= 1) {
    fuelName = "oak_planks";
  } else {
    // Try to craft planks from logs
    const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log", "cherry_log", "bamboo_block"];
    let logType = null;
    for (const logName of logNames) {
      const logId = mcData.itemsByName[logName]?.id;
      const logItem = logId ? bot.inventory.findInventoryItem(logId) : null;
      if (logItem && logItem.count > 0) {
        logType = logName;
        break;
      }
    }
    if (logType) {
      bot.chat(`Crafting 1 ${logType} into planks for fuel...`);
      await craftItem(bot, logType.replace("_log", "_planks"), 1);
      const newPlanks = bot.inventory.findInventoryItem(planksId);
      if (newPlanks && newPlanks.count >= 1) {
        fuelName = "oak_planks";
      }
    }
  }
  if (!fuelName) {
    bot.chat("No fuel available for cooking.");
    return;
  }

  // 5. Smelt 1 cod using available fuel
  bot.chat("Cooking 1 cod...");
  await smeltItem(bot, "cod", fuelName, 1);

  // 6. Confirm
  if (bot.inventory.findInventoryItem(cookedCodId)) {
    bot.chat("Successfully cooked 1 cod!");
  } else {
    bot.chat("Failed to cook cod.");
  }
}