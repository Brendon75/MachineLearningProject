async function obtainPoppy(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if poppy is already in inventory
  const poppyId = mcData.itemsByName["poppy"].id;
  if (bot.inventory.findInventoryItem(poppyId)) {
    bot.chat("Already have a poppy in inventory.");
    return;
  }

  // Helper to get random direction
  function randomDirection() {
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    return dirs[Math.floor(Math.random() * dirs.length)];
  }
  let attempts = 0;
  while (!bot.inventory.findInventoryItem(poppyId) && attempts < 5) {
    // 2. Try to find a poppy block nearby
    let poppyBlock = bot.findBlock({
      matching: mcData.blocksByName["poppy"].id,
      maxDistance: 32
    });

    // 3. If not found, explore until found
    if (!poppyBlock) {
      bot.chat("No poppy nearby, exploring to find one...");
      await exploreUntil(bot, randomDirection(), 60, () => {
        return bot.findBlock({
          matching: mcData.blocksByName["poppy"].id,
          maxDistance: 32
        });
      });
      // Try to find again
      poppyBlock = bot.findBlock({
        matching: mcData.blocksByName["poppy"].id,
        maxDistance: 32
      });
      if (!poppyBlock) {
        bot.chat("Could not find any poppy after exploring.");
        attempts++;
        continue;
      }
    }

    // 4. Mine the poppy block
    bot.chat("Mining poppy...");
    await mineBlock(bot, "poppy", 1);

    // 5. Wait and try to pick up the dropped item entity
    let found = false;
    for (let i = 0; i < 5; i++) {
      // Try for up to 5 seconds
      // Look for dropped poppy item entities nearby
      const itemEntity = bot.nearestEntity(entity => entity.name === "item" && entity.position.distanceTo(bot.entity.position) < 4 && entity.metadata && entity.metadata.some(meta => meta && meta.itemId === poppyId));
      if (itemEntity) {
        bot.chat("Found dropped poppy, moving to pick it up...");
        await bot.pathfinder.goto(new GoalNear(itemEntity.position.x, itemEntity.position.y, itemEntity.position.z, 1));
        await bot.waitForTicks(20); // wait 1 second to pick up
      }
      // Check inventory
      if (bot.inventory.findInventoryItem(poppyId)) {
        found = true;
        break;
      }
      await bot.waitForTicks(20); // wait 1 second before next check
    }

    // 6. Confirm poppy in inventory
    if (found || bot.inventory.findInventoryItem(poppyId)) {
      bot.chat("Successfully obtained a poppy!");
      return;
    } else {
      bot.chat("Mined poppy but did not obtain it. Retrying...");
    }
    attempts++;
  }
  if (!bot.inventory.findInventoryItem(poppyId)) {
    bot.chat("Failed to obtain a poppy after several attempts.");
  }
}