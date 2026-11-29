async function mineThreeCoalOre(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Check current coal count
  const coalId = mcData.itemsByName["coal"].id;
  const coalBefore = bot.inventory.count(coalId);

  // 2. Check for pickaxe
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

  // 3. Find at least 3 coal_ore blocks nearby
  let coalOreBlocks = bot.findBlocks({
    matching: mcData.blocksByName["coal_ore"].id,
    maxDistance: 32,
    count: 3
  });

  // 4. If not enough, explore (should not be needed here)
  if (coalOreBlocks.length < 3) {
    bot.chat("Not enough coal ore nearby, exploring...");
    const Vec3 = require("vec3");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["coal_ore"].id,
        maxDistance: 32,
        count: 3
      });
      return found.length >= 3 ? found : null;
    });
    coalOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["coal_ore"].id,
      maxDistance: 32,
      count: 3
    });
    if (coalOreBlocks.length < 3) {
      bot.chat("Could not find enough coal ore after exploring.");
      return;
    }
  }

  // 5. Mine 3 coal ore blocks
  bot.chat("Mining 3 coal ore blocks...");
  await mineBlock(bot, "coal_ore", 3);

  // 6. Confirm
  const coalAfter = bot.inventory.count(coalId);
  bot.chat(`Finished mining. Coal before: ${coalBefore}, coal now: ${coalAfter}`);
}