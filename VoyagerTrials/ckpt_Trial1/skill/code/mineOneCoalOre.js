async function mineOneCoalOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Step 1: Check if coal is already in inventory
  const coalId = mcData.itemsByName["coal"].id;
  const coalItem = bot.inventory.findInventoryItem(coalId);
  if (coalItem && coalItem.count >= 1) {
    bot.chat("Already have at least 1 coal in inventory.");
    return;
  }

  // Step 2: Try to find coal_ore nearby
  let coalOreBlock = bot.findBlock({
    matching: mcData.blocksByName["coal_ore"].id,
    maxDistance: 32
  });

  // Step 3: If not found, explore until found
  if (!coalOreBlock) {
    bot.chat("No coal ore nearby, exploring to find one...");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["coal_ore"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    coalOreBlock = bot.findBlock({
      matching: mcData.blocksByName["coal_ore"].id,
      maxDistance: 32
    });
    if (!coalOreBlock) {
      bot.chat("Could not find any coal ore after exploring.");
      return;
    }
  }

  // Step 4: Mine 1 coal ore
  bot.chat("Mining 1 coal ore...");
  await mineBlock(bot, "coal_ore", 1);
  bot.chat("Mined 1 coal ore.");
}