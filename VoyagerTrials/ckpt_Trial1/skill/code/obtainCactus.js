async function obtainCactus(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if cactus is already in inventory
  const cactusId = mcData.itemsByName["cactus"].id;
  if (bot.inventory.findInventoryItem(cactusId)) {
    bot.chat("Already have a cactus in inventory.");
    return;
  }

  // Helper to get a random direction
  function randomDirection() {
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    return dirs[Math.floor(Math.random() * dirs.length)];
  }

  // 2. Try to find a cactus block nearby
  let cactusBlock = bot.findBlock({
    matching: mcData.blocksByName["cactus"].id,
    maxDistance: 32
  });

  // 3. If not found, explore until found
  if (!cactusBlock) {
    bot.chat("No cactus nearby, exploring to find one...");
    let found = await exploreUntil(bot, randomDirection(), 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["cactus"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    cactusBlock = bot.findBlock({
      matching: mcData.blocksByName["cactus"].id,
      maxDistance: 32
    });
    if (!cactusBlock) {
      bot.chat("Could not find any cactus after exploring.");
      return;
    }
  }

  // 4. Mine the cactus block
  bot.chat("Mining cactus...");
  await mineBlock(bot, "cactus", 1);

  // 5. Confirm cactus in inventory
  if (bot.inventory.findInventoryItem(cactusId)) {
    bot.chat("Successfully obtained a cactus!");
  } else {
    bot.chat("Mined cactus but did not obtain it. Something went wrong.");
  }
}