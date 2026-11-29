async function mineOneGranite(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check current granite count
  const graniteId = mcData.itemsByName["granite"].id;
  const graniteCountBefore = bot.inventory.count(graniteId);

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
    bot.chat("No pickaxe available to mine granite.");
    return;
  }

  // 3. Find granite block nearby
  let graniteBlock = bot.findBlock({
    matching: mcData.blocksByName["granite"].id,
    maxDistance: 32
  });

  // 4. If not found, explore until found
  if (!graniteBlock) {
    bot.chat("No granite nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["granite"].id,
        maxDistance: 32
      });
    });
    graniteBlock = bot.findBlock({
      matching: mcData.blocksByName["granite"].id,
      maxDistance: 32
    });
    if (!graniteBlock) {
      bot.chat("Could not find granite after exploring.");
      return;
    }
  }

  // 5. Mine 1 granite block
  bot.chat("Mining 1 granite...");
  await mineBlock(bot, "granite", 1);

  // 6. Confirm
  const graniteCountAfter = bot.inventory.count(graniteId);
  if (graniteCountAfter > graniteCountBefore) {
    bot.chat("Successfully mined 1 granite.");
  } else {
    bot.chat("Failed to mine granite.");
  }
}