async function mineOneGranite(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Step 1: Check if already have granite
  const graniteId = mcData.itemsByName["granite"].id;
  const graniteItem = bot.inventory.findInventoryItem(graniteId);
  if (graniteItem && graniteItem.count >= 1) {
    bot.chat("Already have at least 1 granite in inventory.");
    return;
  }

  // Step 2: Try to find granite nearby
  let graniteBlock = bot.findBlock({
    matching: mcData.blocksByName["granite"].id,
    maxDistance: 32
  });

  // Step 3: If not found, explore until found
  if (!graniteBlock) {
    bot.chat("No granite nearby, exploring to find one...");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["granite"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    graniteBlock = bot.findBlock({
      matching: mcData.blocksByName["granite"].id,
      maxDistance: 32
    });
    if (!graniteBlock) {
      bot.chat("Could not find any granite after exploring.");
      return;
    }
  }

  // Step 4: Mine 1 granite
  bot.chat("Mining 1 granite...");
  await mineBlock(bot, "granite", 1);
  bot.chat("Mined 1 granite.");
}