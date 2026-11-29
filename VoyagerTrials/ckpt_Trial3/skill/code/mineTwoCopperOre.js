async function mineTwoCopperOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check for a suitable pickaxe (stone or better)
  const pickaxeNames = ["stone_pickaxe", "iron_pickaxe", "diamond_pickaxe", "netherite_pickaxe", "golden_pickaxe"];
  let hasPickaxe = false;
  for (const name of pickaxeNames) {
    if (bot.inventory.count(mcData.itemsByName[name]?.id || -1) > 0) {
      hasPickaxe = true;
      break;
    }
  }
  if (!hasPickaxe) {
    bot.chat("No suitable pickaxe to mine copper ore.");
    return;
  }

  // 2. Find up to 2 copper_ore blocks nearby
  let copperOreBlocks = bot.findBlocks({
    matching: mcData.blocksByName["copper_ore"].id,
    maxDistance: 32,
    count: 2
  });

  // 3. If not enough, explore in a random direction until found
  if (copperOreBlocks.length < 2) {
    bot.chat("Not enough copper ore nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["copper_ore"].id,
        maxDistance: 32,
        count: 2
      });
      return found.length >= 2 ? found : null;
    });
    copperOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["copper_ore"].id,
      maxDistance: 32,
      count: 2
    });
    if (copperOreBlocks.length < 2) {
      bot.chat("Could not find enough copper ore after exploring.");
      return;
    }
  }

  // 4. Mine 2 copper_ore blocks
  bot.chat("Mining 2 copper ore...");
  await mineBlock(bot, "copper_ore", 2);

  // 5. Confirm
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  const rawCopperCount = bot.inventory.count(rawCopperId);
  bot.chat(`Now have ${rawCopperCount} raw copper in inventory.`);
}