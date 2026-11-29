async function mineOneSandBlock(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have sand
  const sandId = mcData.itemsByName["sand"].id;
  const sandItem = bot.inventory.findInventoryItem(sandId);
  if (sandItem && sandItem.count >= 1) {
    bot.chat("Already have at least 1 sand.");
    return;
  }

  // 2. Try to find sand block nearby
  let sandBlock = bot.findBlock({
    matching: mcData.blocksByName["sand"].id,
    maxDistance: 32
  });

  // 3. If not found, explore in a random direction until found
  if (!sandBlock) {
    bot.chat("No sand nearby, exploring...");
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["sand"].id,
        maxDistance: 32
      });
    });
    sandBlock = bot.findBlock({
      matching: mcData.blocksByName["sand"].id,
      maxDistance: 32
    });
    if (!sandBlock) {
      bot.chat("Could not find any sand after exploring.");
      return;
    }
  }

  // 4. Mine the sand block
  bot.chat("Mining 1 sand block...");
  await mineBlock(bot, "sand", 1);
  bot.chat("Mined 1 sand block.");
}