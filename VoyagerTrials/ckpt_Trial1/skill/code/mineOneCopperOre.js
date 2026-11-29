async function mineOneCopperOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have raw copper
  const rawCopperId = mcData.itemsByName["raw_copper"].id;
  const rawCopper = bot.inventory.findInventoryItem(rawCopperId);
  if (rawCopper && rawCopper.count >= 1) {
    bot.chat("Already have at least 1 raw copper in inventory.");
    return;
  }

  // 2. Find copper_ore nearby or explore
  let copperOreBlock = bot.findBlock({
    matching: mcData.blocksByName["copper_ore"].id,
    maxDistance: 32
  });
  if (!copperOreBlock) {
    bot.chat("No copper ore nearby, exploring to find one...");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["copper_ore"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    copperOreBlock = bot.findBlock({
      matching: mcData.blocksByName["copper_ore"].id,
      maxDistance: 32
    });
    if (!copperOreBlock) {
      bot.chat("Could not find any copper ore after exploring.");
      return;
    }
  }

  // 3. Equip stone pickaxe or better
  const stonePickaxeId = mcData.itemsByName["stone_pickaxe"].id;
  const ironPickaxeId = mcData.itemsByName["iron_pickaxe"]?.id;
  let pickaxe = bot.inventory.findInventoryItem(stonePickaxeId) || (ironPickaxeId ? bot.inventory.findInventoryItem(ironPickaxeId) : null);
  if (!pickaxe) {
    bot.chat("No stone or better pickaxe available to mine copper ore.");
    return;
  }
  await bot.equip(pickaxe, "hand");

  // 4. Mine 1 copper_ore
  bot.chat("Mining 1 copper ore...");
  await mineBlock(bot, "copper_ore", 1);

  // 5. Confirm raw copper in inventory
  const rawCopperAfter = bot.inventory.findInventoryItem(rawCopperId);
  if (rawCopperAfter && rawCopperAfter.count >= 1) {
    bot.chat("Successfully mined copper ore and obtained raw copper.");
  } else {
    bot.chat("Mined copper ore but did not obtain raw copper. Something went wrong.");
  }
}