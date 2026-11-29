async function obtainBirchLog(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Step 1: Check if birch_log is already in inventory
  const birchLogId = mcData.itemsByName["birch_log"].id;
  const birchLogItem = bot.inventory.findInventoryItem(birchLogId);
  if (birchLogItem) {
    bot.chat("Already have a birch log in inventory.");
    return;
  }

  // Step 2: Try to find a birch_log block nearby
  let birchLogBlock = bot.findBlock({
    matching: mcData.blocksByName["birch_log"].id,
    maxDistance: 32
  });

  // Step 3: If not found, explore until found
  if (!birchLogBlock) {
    bot.chat("No birch log nearby, exploring to find one...");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["birch_log"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    birchLogBlock = bot.findBlock({
      matching: mcData.blocksByName["birch_log"].id,
      maxDistance: 32
    });
    if (!birchLogBlock) {
      bot.chat("Could not find any birch log after exploring.");
      return;
    }
  }

  // Step 4: Mine the birch_log block
  bot.chat("Mining 1 birch log...");
  await mineBlock(bot, "birch_log", 1);
  bot.chat("Obtained 1 birch log.");
}