async function obtainOakLog(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have oak_log
  const oakLogId = mcData.itemsByName["oak_log"].id;
  const oakLogItem = bot.inventory.findInventoryItem(oakLogId);
  if (oakLogItem && oakLogItem.count >= 1) {
    bot.chat("Already have at least 1 oak log.");
    return;
  }

  // 2. Try to find oak_log nearby
  let oakLogBlock = bot.findBlock({
    matching: mcData.blocksByName["oak_log"].id,
    maxDistance: 32
  });

  // 3. If not found, explore in multiple random directions until found or timeout
  let found = !!oakLogBlock;
  let attempts = 0;
  const maxAttempts = 5; // Try up to 5 different directions
  const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
  while (!found && attempts < maxAttempts) {
    bot.chat(`No oak logs nearby, exploring... (attempt ${attempts + 1})`);
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      const block = bot.findBlock({
        matching: mcData.blocksByName["oak_log"].id,
        maxDistance: 32
      });
      return block;
    });
    oakLogBlock = bot.findBlock({
      matching: mcData.blocksByName["oak_log"].id,
      maxDistance: 32
    });
    found = !!oakLogBlock;
    attempts++;
  }
  if (!found) {
    bot.chat("Could not find any oak logs after exploring several directions.");
    return;
  }

  // 4. Mine the oak_log
  bot.chat("Mining 1 oak log...");
  await mineBlock(bot, "oak_log", 1);
  bot.chat("Obtained 1 oak log.");
}