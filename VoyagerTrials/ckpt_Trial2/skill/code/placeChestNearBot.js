async function placeChestNearBot(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if chest is already nearby
  const chestBlockId = mcData.blocksByName["chest"].id;
  const nearbyChest = bot.findBlock({
    matching: chestBlockId,
    maxDistance: 4
  });
  if (nearbyChest) {
    bot.chat("Chest already placed nearby.");
    return;
  }

  // 2. Check if chest is in inventory
  const chestItem = bot.inventory.findInventoryItem(mcData.itemsByName["chest"].id);
  if (!chestItem) {
    bot.chat("No chest in inventory to place.");
    return;
  }

  // Helper: Find a suitable position to place the chest
  function findPlacePos(range) {
    const botPos = bot.entity.position.floored();
    for (let dx = -range; dx <= range; dx++) {
      for (let dz = -range; dz <= range; dz++) {
        for (let dy = -1; dy <= 0; dy++) {
          // try same level and one below
          const pos = botPos.offset(dx, dy, dz);
          const below = pos.offset(0, -1, 0);
          const blockBelow = bot.blockAt(below);
          const blockAtPos = bot.blockAt(pos);
          const blockAbove = bot.blockAt(pos.offset(0, 1, 0));
          // Must have solid block below, air at pos, air above
          if (blockBelow && blockBelow.boundingBox === "block" && blockBelow.name !== "air" && blockAtPos && blockAtPos.name === "air" && blockAbove && blockAbove.name === "air") {
            // Don't place on bot's own position
            if (!pos.equals(botPos.floored())) {
              return pos;
            }
          }
        }
      }
    }
    return null;
  }

  // 3. Try to find a place in 3x3, then 5x5 area
  let placePos = findPlacePos(1);
  if (!placePos) placePos = findPlacePos(2);

  // 4. If still not found, move and retry
  if (!placePos) {
    bot.chat("No suitable position found nearby, moving to find space...");
    const directions = [new Vec3(2, 0, 0), new Vec3(-2, 0, 0), new Vec3(0, 0, 2), new Vec3(0, 0, -2)];
    for (const dir of directions) {
      const target = bot.entity.position.plus(dir);
      await bot.pathfinder.goto(new GoalNear(target.x, target.y, target.z, 1));
      placePos = findPlacePos(1);
      if (placePos) break;
    }
    if (!placePos) {
      bot.chat("Still no suitable position to place the chest.");
      return;
    }
  }

  // 5. Place the chest
  bot.chat(`Placing chest at ${placePos.toString()}...`);
  await placeItem(bot, "chest", placePos);

  // 6. Confirm
  const confirmChest = bot.findBlock({
    matching: chestBlockId,
    maxDistance: 4
  });
  if (confirmChest) {
    bot.chat("Chest placed successfully.");
  } else {
    bot.chat("Tried to place chest, but could not confirm placement.");
  }
}