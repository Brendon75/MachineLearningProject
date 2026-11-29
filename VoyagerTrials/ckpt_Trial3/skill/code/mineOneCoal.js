async function mineOneCoal(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have coal
  const coalId = mcData.itemsByName["coal"].id;
  if (bot.inventory.count(coalId) >= 1) {
    bot.chat("Already have at least 1 coal.");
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
    bot.chat("No pickaxe available to mine coal ore.");
    return;
  }

  // 3. Find coal_ore block nearby
  let coalOreBlock = bot.findBlock({
    matching: mcData.blocksByName["coal_ore"].id,
    maxDistance: 32
  });

  // 4. If not found, explore until found
  if (!coalOreBlock) {
    bot.chat("No coal ore nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const block = bot.findBlock({
        matching: mcData.blocksByName["coal_ore"].id,
        maxDistance: 32
      });
      return block;
    });
    // Try to find again after exploring
    coalOreBlock = bot.findBlock({
      matching: mcData.blocksByName["coal_ore"].id,
      maxDistance: 32
    });
    if (!coalOreBlock) {
      bot.chat("Could not find coal ore after exploring.");
      return;
    }
  }

  // 5. Mine 1 coal_ore block
  bot.chat("Mining 1 coal ore...");
  await mineBlock(bot, "coal_ore", 1);

  // 6. Confirm
  if (bot.inventory.count(coalId) >= 1) {
    bot.chat("Successfully mined 1 coal.");
  } else {
    bot.chat("Failed to mine 1 coal.");
  }
}