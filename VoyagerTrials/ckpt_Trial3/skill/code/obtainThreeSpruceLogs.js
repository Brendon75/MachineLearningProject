async function obtainThreeSpruceLogs(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check how many spruce logs are in inventory
  const spruceLogId = mcData.itemsByName["spruce_log"].id;
  let currentCount = bot.inventory.count(spruceLogId);
  if (currentCount >= 3) {
    bot.chat("Already have at least 3 spruce logs.");
    return;
  }

  // 2. Find nearby spruce_log blocks
  let needed = 3 - currentCount;
  let foundBlocks = bot.findBlocks({
    matching: mcData.blocksByName["spruce_log"].id,
    maxDistance: 32,
    count: needed
  });

  // 3. If not enough nearby, explore until we find enough
  if (foundBlocks.length < needed) {
    bot.chat("Not enough spruce logs nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const blocks = bot.findBlocks({
        matching: mcData.blocksByName["spruce_log"].id,
        maxDistance: 32,
        count: needed
      });
      return blocks.length >= needed ? blocks : null;
    });
    // Try to find again after exploring
    foundBlocks = bot.findBlocks({
      matching: mcData.blocksByName["spruce_log"].id,
      maxDistance: 32,
      count: needed
    });
    if (foundBlocks.length < needed) {
      bot.chat("Could not find enough spruce logs after exploring.");
      return;
    }
  }

  // 4. Mine the required number of spruce_log blocks
  bot.chat(`Mining ${needed} spruce logs...`);
  await mineBlock(bot, "spruce_log", needed);
  bot.chat("Obtained 3 spruce logs.");
}