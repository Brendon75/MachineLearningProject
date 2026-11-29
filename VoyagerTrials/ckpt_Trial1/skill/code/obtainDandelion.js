async function obtainDandelion(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have a dandelion
  const dandelionId = mcData.itemsByName["dandelion"].id;
  if (bot.inventory.findInventoryItem(dandelionId)) {
    bot.chat("Already have a dandelion in inventory.");
    return;
  }

  // 2. Try to find a dandelion block nearby
  let dandelionBlock = bot.findBlock({
    matching: mcData.blocksByName["dandelion"].id,
    maxDistance: 32
  });

  // 3. If not found, explore until found
  if (!dandelionBlock) {
    bot.chat("No dandelion nearby, exploring to find one...");
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["dandelion"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    dandelionBlock = bot.findBlock({
      matching: mcData.blocksByName["dandelion"].id,
      maxDistance: 32
    });
    if (!dandelionBlock) {
      bot.chat("Could not find any dandelion after exploring.");
      return;
    }
  }

  // 4. Mine the dandelion block
  bot.chat("Mining dandelion...");
  await mineBlock(bot, "dandelion", 1);

  // 5. Wait and try to pick up the dropped item entity
  let found = false;
  for (let i = 0; i < 5; i++) {
    // Try for up to 5 seconds
    // Look for dropped dandelion item entities nearby
    const itemEntity = bot.nearestEntity(entity => entity.name === "item" && entity.position.distanceTo(bot.entity.position) < 4 && entity.metadata && entity.metadata.some(meta => meta && meta.itemId === dandelionId));
    if (itemEntity) {
      bot.chat("Found dropped dandelion, moving to pick it up...");
      await bot.pathfinder.goto(new GoalNear(itemEntity.position.x, itemEntity.position.y, itemEntity.position.z, 1));
      await bot.waitForTicks(20); // wait 1 second to pick up
    }
    // Check inventory
    if (bot.inventory.findInventoryItem(dandelionId)) {
      found = true;
      break;
    }
    await bot.waitForTicks(20); // wait 1 second before next check
  }

  // 6. Confirm dandelion in inventory
  if (found) {
    bot.chat("Successfully obtained a dandelion!");
  } else {
    bot.chat("Mined dandelion but did not obtain it. Something went wrong.");
  }
}