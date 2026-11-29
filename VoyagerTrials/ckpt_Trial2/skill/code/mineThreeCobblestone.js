async function mineThreeCobblestone(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have 3 cobblestone
  const cobblestoneId = mcData.itemsByName["cobblestone"].id;
  const cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
  if (cobbleItem && cobbleItem.count >= 3) {
    bot.chat("Already have at least 3 cobblestone.");
    return;
  }

  // 2. Check if have a pickaxe
  const pickaxeNames = ["wooden_pickaxe", "stone_pickaxe", "iron_pickaxe", "golden_pickaxe", "diamond_pickaxe", "netherite_pickaxe"];
  let hasPickaxe = false;
  for (const name of pickaxeNames) {
    const id = mcData.itemsByName[name]?.id;
    if (id && bot.inventory.findInventoryItem(id)) {
      hasPickaxe = true;
      break;
    }
  }
  if (!hasPickaxe) {
    bot.chat("No pickaxe available to mine stone.");
    return;
  }

  // 3. Try to find stone blocks nearby
  let stoneBlocks = bot.findBlocks({
    matching: block => block.name === "stone",
    maxDistance: 32,
    count: 3
  });

  // 4. If not enough stone found, explore until find at least 3 stone blocks
  if (stoneBlocks.length < 3) {
    bot.chat("Not enough stone nearby, exploring...");
    // Pick a random direction
    const dirs = [new Vec3(1, -1, 1), new Vec3(-1, -1, 1), new Vec3(1, -1, -1), new Vec3(-1, -1, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: block => block.name === "stone",
        maxDistance: 32,
        count: 3
      });
      return found.length >= 3 ? found : null;
    });
    // Try to find again
    stoneBlocks = bot.findBlocks({
      matching: block => block.name === "stone",
      maxDistance: 32,
      count: 3
    });
    if (stoneBlocks.length < 3) {
      bot.chat("Could not find enough stone after exploring.");
      return;
    }
  }

  // 5. Mine 3 stone blocks to get cobblestone
  bot.chat("Mining 3 stone blocks for cobblestone...");
  await mineBlock(bot, "stone", 3);

  // 6. Confirm
  const cobbleItemAfter = bot.inventory.findInventoryItem(cobblestoneId);
  if (cobbleItemAfter && cobbleItemAfter.count >= 3) {
    bot.chat("Successfully mined 3 cobblestone!");
  } else {
    bot.chat("Attempted to mine 3 cobblestone, but inventory does not show 3 cobblestone.");
  }
}