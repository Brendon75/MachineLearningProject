async function obtainApple(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if apple is already in inventory
  const appleId = mcData.itemsByName["apple"].id;
  if (bot.inventory.findInventoryItem(appleId)) {
    bot.chat("Already have an apple in inventory.");
    return;
  }

  // Helper to get random direction
  function randomDirection() {
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    return dirs[Math.floor(Math.random() * dirs.length)];
  }

  // 2. Main loop: keep trying until apple is found
  let attempts = 0;
  while (!bot.inventory.findInventoryItem(appleId) && attempts < 100) {
    // 2a. Find oak_leaves nearby
    let leavesBlocks = bot.findBlocks({
      matching: mcData.blocksByName["oak_leaves"].id,
      maxDistance: 32,
      count: 10
    });

    // 2b. If not found, explore
    if (leavesBlocks.length === 0) {
      bot.chat("No oak leaves nearby, exploring...");
      await exploreUntil(bot, randomDirection(), 60, () => {
        const found = bot.findBlocks({
          matching: mcData.blocksByName["oak_leaves"].id,
          maxDistance: 32,
          count: 1
        });
        return found.length > 0 ? true : null;
      });
      leavesBlocks = bot.findBlocks({
        matching: mcData.blocksByName["oak_leaves"].id,
        maxDistance: 32,
        count: 10
      });
      if (leavesBlocks.length === 0) {
        bot.chat("Still no oak leaves found after exploring.");
        attempts++;
        continue;
      }
    }

    // 2c. Break up to 10 oak_leaves blocks
    for (const pos of leavesBlocks) {
      if (bot.inventory.findInventoryItem(appleId)) break;
      const block = bot.blockAt(pos);
      if (!block) continue;
      bot.chat(`Breaking oak leaves at ${block.position.toString()}`);
      await bot.pathfinder.goto(new GoalGetToBlock(block.position.x, block.position.y, block.position.z));
      await bot.dig(block);
      // Wait a bit for drops to appear and be picked up
      for (let i = 0; i < 5; i++) {
        if (bot.inventory.findInventoryItem(appleId)) break;
        await bot.waitForTicks(10);
      }
    }
    attempts++;
  }

  // 3. Final check
  if (bot.inventory.findInventoryItem(appleId)) {
    bot.chat("Obtained an apple!");
  } else {
    bot.chat("Failed to obtain an apple after many attempts.");
  }
}