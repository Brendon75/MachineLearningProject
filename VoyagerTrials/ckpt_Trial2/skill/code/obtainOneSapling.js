async function obtainOneSapling(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // List of all sapling and leaf block names
  const saplingNames = ["oak_sapling", "birch_sapling", "spruce_sapling", "jungle_sapling", "acacia_sapling", "dark_oak_sapling", "mangrove_propagule"];
  const leafNames = ["oak_leaves", "birch_leaves", "spruce_leaves", "jungle_leaves", "acacia_leaves", "dark_oak_leaves", "mangrove_leaves"];

  // 1. Check if already have a sapling
  for (const saplingName of saplingNames) {
    const saplingId = mcData.itemsByName[saplingName]?.id;
    if (saplingId && bot.inventory.findInventoryItem(saplingId)) {
      bot.chat("Already have a sapling.");
      return;
    }
  }

  // Helper to check if we have a sapling after breaking
  function hasSapling() {
    for (const saplingName of saplingNames) {
      const saplingId = mcData.itemsByName[saplingName]?.id;
      if (saplingId && bot.inventory.findInventoryItem(saplingId)) {
        return true;
      }
    }
    return false;
  }

  // 2. Try to find and break leaves until a sapling is obtained
  let attempts = 0;
  const maxAttempts = 20;
  while (!hasSapling() && attempts < maxAttempts) {
    let foundLeafBlock = null;
    let leafNameToBreak = null;

    // Try to find any leaf block nearby
    for (const leafName of leafNames) {
      foundLeafBlock = bot.findBlock({
        matching: mcData.blocksByName[leafName]?.id,
        maxDistance: 32
      });
      if (foundLeafBlock) {
        leafNameToBreak = leafName;
        break;
      }
    }

    // If not found, explore in a random direction until found
    if (!foundLeafBlock) {
      bot.chat("No leaves nearby, exploring...");
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      await exploreUntil(bot, dir, 60, () => {
        for (const leafName of leafNames) {
          const block = bot.findBlock({
            matching: mcData.blocksByName[leafName]?.id,
            maxDistance: 32
          });
          if (block) return block;
        }
        return null;
      });
      // Try to find again
      for (const leafName of leafNames) {
        foundLeafBlock = bot.findBlock({
          matching: mcData.blocksByName[leafName]?.id,
          maxDistance: 32
        });
        if (foundLeafBlock) {
          leafNameToBreak = leafName;
          break;
        }
      }
      if (!foundLeafBlock) {
        bot.chat("Could not find any leaves after exploring.");
        return;
      }
    }

    // Break the found leaf block
    bot.chat(`Breaking 1 ${leafNameToBreak}...`);
    await mineBlock(bot, leafNameToBreak, 1);

    // Wait a short time for drops to be collected
    await bot.waitForTicks(20);

    // Check if sapling is obtained
    if (hasSapling()) {
      bot.chat("Obtained a sapling!");
      return;
    }
    attempts++;
  }
  if (!hasSapling()) {
    bot.chat("Failed to obtain a sapling after multiple attempts.");
  }
}