async function placeChestNearBot(bot) {
  const Vec3 = require("vec3");
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check if chest is in inventory
  const chestItem = bot.inventory.findInventoryItem(mcData.itemsByName["chest"].id);
  if (!chestItem) {
    bot.chat("No chest in inventory to place.");
    return;
  }

  // Helper to check if a block is solid enough to place on
  function isSolid(block) {
    if (!block) return false;
    // Accept any block that is not air, water, lava, or foliage
    return block.boundingBox === "block" && block.name !== "air" && !block.name.includes("leaves") && !block.name.includes("water") && !block.name.includes("lava");
  }

  // 2. Try to find a valid adjacent position to place the chest (1-block radius)
  const directions = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, -1), new Vec3(1, 0, -1), new Vec3(-1, 0, 1), new Vec3(0, 1, 0), new Vec3(0, -1, 0)];
  let placePos = null;
  for (const dir of directions) {
    const pos = bot.entity.position.offset(dir.x, dir.y, dir.z).floored();
    const blockAtPos = bot.blockAt(pos);
    const blockBelow = bot.blockAt(pos.offset(0, -1, 0));
    if (blockAtPos && blockAtPos.name === "air" && isSolid(blockBelow)) {
      placePos = pos;
      break;
    }
  }

  // 3. If no valid position, try to clear a non-air block next to the bot
  if (!placePos) {
    for (const dir of directions) {
      const pos = bot.entity.position.offset(dir.x, dir.y, dir.z).floored();
      const blockAtPos = bot.blockAt(pos);
      const blockBelow = bot.blockAt(pos.offset(0, -1, 0));
      if (blockAtPos && blockAtPos.name !== "air" && blockAtPos.breakable && isSolid(blockBelow)) {
        bot.chat(`Clearing block at ${pos.toString()} to make space for chest...`);
        await mineBlock(bot, blockAtPos.name, 1);
        placePos = pos;
        break;
      }
    }
  }

  // 4. If still no valid position, try to place a base block and then place chest on top
  if (!placePos) {
    // Find a block in inventory to use as a base
    const baseBlocks = ["cobblestone", "sandstone", "dirt", "granite", "andesite", "dripstone_block"];
    let baseBlockName = null;
    for (const name of baseBlocks) {
      const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
      if (item) {
        baseBlockName = name;
        break;
      }
    }
    if (baseBlockName) {
      for (const dir of directions) {
        const pos = bot.entity.position.offset(dir.x, dir.y, dir.z).floored();
        const blockAtPos = bot.blockAt(pos);
        const blockBelow = bot.blockAt(pos.offset(0, -1, 0));
        if (blockAtPos && blockAtPos.name === "air" && blockBelow && blockBelow.name === "air") {
          // Place base block at blockBelow
          bot.chat(`Placing ${baseBlockName} at ${blockBelow.position.toString()} as base for chest...`);
          await placeItem(bot, baseBlockName, blockBelow.position);
          placePos = pos;
          break;
        }
      }
    }
  }

  // 5. If still not found, expand search to 2-block radius
  if (!placePos) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = -2; dz <= 2; dz++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (dx === 0 && dz === 0 && dy === 0) continue;
          const pos = bot.entity.position.offset(dx, dy, dz).floored();
          const blockAtPos = bot.blockAt(pos);
          const blockBelow = bot.blockAt(pos.offset(0, -1, 0));
          if (blockAtPos && blockAtPos.name === "air" && isSolid(blockBelow)) {
            placePos = pos;
            break;
          }
        }
        if (placePos) break;
      }
      if (placePos) break;
    }
  }
  if (!placePos) {
    bot.chat("No valid position found to place the chest nearby, even after clearing or placing a base block.");
    return;
  }

  // 6. Place the chest
  bot.chat(`Placing chest at ${placePos.toString()}`);
  await placeItem(bot, "chest", placePos);
  bot.chat("Chest placed successfully.");
}