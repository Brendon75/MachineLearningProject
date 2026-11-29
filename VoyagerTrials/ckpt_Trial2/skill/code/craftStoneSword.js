async function craftStoneSword(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have a stone sword
  const stoneSwordId = mcData.itemsByName["stone_sword"].id;
  if (bot.inventory.findInventoryItem(stoneSwordId)) {
    bot.chat("Already have a stone sword.");
    return;
  }

  // 2. Check for required materials
  const cobblestoneId = mcData.itemsByName["cobblestone"].id;
  const stickId = mcData.itemsByName["stick"].id;
  let cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
  let stickItem = bot.inventory.findInventoryItem(stickId);

  // Get cobblestone if needed
  if (!cobbleItem || cobbleItem.count < 2) {
    bot.chat("Mining cobblestone for stone sword...");
    await mineBlock(bot, "stone", 2 - (cobbleItem ? cobbleItem.count : 0));
    cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
    if (!cobbleItem || cobbleItem.count < 2) {
      bot.chat("Failed to obtain enough cobblestone.");
      return;
    }
  }

  // Get stick if needed
  if (!stickItem || stickItem.count < 1) {
    // Try to craft sticks from planks
    const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks"];
    let plankType = null;
    for (const plankName of plankNames) {
      const plankId = mcData.itemsByName[plankName]?.id;
      const item = plankId ? bot.inventory.findInventoryItem(plankId) : null;
      if (item && item.count > 0) {
        plankType = plankName;
        break;
      }
    }
    if (!plankType) {
      // Try to craft planks from logs
      const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log", "cherry_log", "bamboo_block"];
      let logType = null;
      for (const logName of logNames) {
        const logId = mcData.itemsByName[logName]?.id;
        const item = logId ? bot.inventory.findInventoryItem(logId) : null;
        if (item && item.count > 0) {
          logType = logName;
          break;
        }
      }
      if (!logType) {
        bot.chat("No logs or planks available to craft sticks.");
        return;
      }
      bot.chat(`Crafting 1 ${logType} into planks...`);
      await craftItem(bot, logType.replace("_log", "_planks"), 1);
      plankType = logType.replace("_log", "_planks");
    }
    bot.chat("Crafting sticks from planks...");
    await craftItem(bot, "stick", 1);
    stickItem = bot.inventory.findInventoryItem(stickId);
    if (!stickItem || stickItem.count < 1) {
      bot.chat("Failed to craft sticks.");
      return;
    }
  }

  // 3. Place crafting table if not nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    const craftingTableId = mcData.itemsByName["crafting_table"].id;
    const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
    if (!craftingTableItem) {
      // Try to craft a crafting table if possible
      const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks"];
      let totalPlanks = 0;
      for (const plankName of plankNames) {
        const plankId = mcData.itemsByName[plankName]?.id;
        const item = plankId ? bot.inventory.findInventoryItem(plankId) : null;
        if (item) totalPlanks += item.count;
      }
      if (totalPlanks < 4) {
        bot.chat("Not enough planks to craft a crafting table.");
        return;
      }
      bot.chat("Crafting crafting table...");
      await craftItem(bot, "crafting_table", 1);
    }

    // Try to place crafting table on a solid block nearby
    bot.chat("Placing crafting table...");
    const offsets = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    let placed = false;
    for (const offset of offsets) {
      const pos = bot.entity.position.offset(offset.x, offset.y, offset.z).floored();
      const below = pos.offset(0, -1, 0);
      const blockBelow = bot.blockAt(below);
      if (!blockBelow) continue;
      // Only place on solid blocks (not air, not water, not lava)
      if (blockBelow.boundingBox === "block" && blockBelow.name !== "air" && !blockBelow.name.includes("water") && !blockBelow.name.includes("lava")) {
        try {
          await placeItem(bot, "crafting_table", pos);
          placed = true;
          break;
        } catch (e) {
          // Try next position
          continue;
        }
      }
    }
    if (!placed) {
      bot.chat("Failed to place crafting table on a solid block nearby.");
      return;
    }
    // Update craftingTableBlock after placement
    craftingTableBlock = bot.findBlock({
      matching: mcData.blocksByName["crafting_table"].id,
      maxDistance: 4
    });
    if (!craftingTableBlock) {
      bot.chat("Could not find placed crafting table.");
      return;
    }
  }

  // 4. Craft the stone sword
  bot.chat("Crafting stone sword...");
  await craftItem(bot, "stone_sword", 1);

  // 5. Confirm
  if (bot.inventory.findInventoryItem(stoneSwordId)) {
    bot.chat("Crafted 1 stone sword.");
  } else {
    bot.chat("Failed to craft stone sword.");
  }
}