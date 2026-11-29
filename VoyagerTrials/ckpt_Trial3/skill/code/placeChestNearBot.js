async function placeChestNearBot(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if chest is in inventory
  const chestId = mcData.itemsByName["chest"].id;
  if (bot.inventory.count(chestId) === 0) {
    bot.chat("No chest in inventory to place.");
    return;
  }

  // 2. Find a suitable position to place the chest
  const directions = [new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1), new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
  let placePos = null;
  let baseBlock = null;
  for (const dir of directions) {
    const candidate = bot.entity.position.offset(dir.x, dir.y, dir.z).floored();
    const blockBelow = bot.blockAt(candidate.offset(0, -1, 0));
    const blockAtPos = bot.blockAt(candidate);
    // Place only if block below is solid and block at position is air or water
    if (blockBelow && blockBelow.boundingBox === "block" && blockAtPos && (blockAtPos.name === "air" || blockAtPos.name.includes("water"))) {
      placePos = candidate;
      baseBlock = blockBelow;
      break;
    }
  }

  // If no suitable position found, try to place on sand, dirt, gravel, etc. under water
  if (!placePos) {
    for (const dir of directions) {
      const candidate = bot.entity.position.offset(dir.x, dir.y, dir.z).floored();
      const blockBelow = bot.blockAt(candidate.offset(0, -1, 0));
      const blockAtPos = bot.blockAt(candidate);
      if (blockBelow && ["sand", "dirt", "gravel", "clay"].includes(blockBelow.name) && blockAtPos && (blockAtPos.name === "air" || blockAtPos.name.includes("water"))) {
        placePos = candidate;
        baseBlock = blockBelow;
        break;
      }
    }
  }
  if (!placePos) {
    bot.chat("No suitable position found to place the chest.");
    return;
  }

  // 3. Place the chest
  bot.chat(`Placing chest at ${placePos.toString()}`);
  await placeItem(bot, "chest", placePos);

  // 4. Confirm placement
  const chestBlock = bot.findBlock({
    matching: mcData.blocksByName["chest"].id,
    maxDistance: 4
  });
  if (chestBlock) {
    bot.chat("Chest placed successfully!");
  } else {
    bot.chat("Failed to place chest.");
  }
}