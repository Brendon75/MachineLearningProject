async function mineThreeCobblestone(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have 3 cobblestone
  const cobblestoneId = mcData.itemsByName["cobblestone"].id;
  if (bot.inventory.count(cobblestoneId) >= 3) {
    bot.chat("Already have at least 3 cobblestone.");
    return;
  }

  // 2. Check for a pickaxe (wooden or better)
  const pickaxeNames = ["wooden_pickaxe", "stone_pickaxe", "iron_pickaxe", "golden_pickaxe", "diamond_pickaxe", "netherite_pickaxe"];
  let hasPickaxe = false;
  for (const name of pickaxeNames) {
    if (bot.inventory.count(mcData.itemsByName[name]?.id || -1) > 0) {
      hasPickaxe = true;
      break;
    }
  }
  if (!hasPickaxe) {
    bot.chat("No pickaxe available to mine stone.");
    return;
  }

  // 3. Find stone blocks nearby
  let stoneBlocks = bot.findBlocks({
    matching: mcData.blocksByName["stone"].id,
    maxDistance: 32,
    count: 3
  });

  // 4. If not enough stone, explore until found
  if (stoneBlocks.length < 3) {
    bot.chat("Not enough stone nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["stone"].id,
        maxDistance: 32,
        count: 3
      });
      return found.length >= 3 ? found : null;
    });
    // Try to find again after exploring
    stoneBlocks = bot.findBlocks({
      matching: mcData.blocksByName["stone"].id,
      maxDistance: 32,
      count: 3
    });
    if (stoneBlocks.length < 3) {
      bot.chat("Could not find enough stone after exploring.");
      return;
    }
  }

  // 5. Mine 3 stone blocks to get cobblestone
  bot.chat("Mining 3 cobblestone...");
  await mineBlock(bot, "stone", 3);

  // 6. Confirm
  if (bot.inventory.count(cobblestoneId) >= 3) {
    bot.chat("Successfully mined 3 cobblestone.");
  } else {
    bot.chat("Failed to mine 3 cobblestone.");
  }
}