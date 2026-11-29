async function mineOneIronOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have raw iron
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  const rawIron = bot.inventory.findInventoryItem(rawIronId);
  if (rawIron && rawIron.count >= 1) {
    bot.chat("Already have at least 1 raw iron in inventory.");
    return;
  }

  // 2. Find iron_ore nearby or explore
  let ironOreBlock = bot.findBlock({
    matching: mcData.blocksByName["iron_ore"].id,
    maxDistance: 32
  });
  if (!ironOreBlock) {
    bot.chat("No iron ore nearby, exploring to find one...");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    ironOreBlock = bot.findBlock({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32
    });
    if (!ironOreBlock) {
      bot.chat("Could not find any iron ore after exploring.");
      return;
    }
  }

  // 3. Equip stone pickaxe or better
  const stonePickaxeId = mcData.itemsByName["stone_pickaxe"].id;
  const ironPickaxeId = mcData.itemsByName["iron_pickaxe"]?.id;
  let pickaxe = bot.inventory.findInventoryItem(stonePickaxeId) || (ironPickaxeId ? bot.inventory.findInventoryItem(ironPickaxeId) : null);
  if (!pickaxe) {
    bot.chat("No stone or better pickaxe available to mine iron ore.");
    return;
  }
  await bot.equip(pickaxe, "hand");

  // 4. Mine 1 iron_ore
  bot.chat("Mining 1 iron ore...");
  await mineBlock(bot, "iron_ore", 1);

  // 5. Confirm raw iron in inventory
  const rawIronAfter = bot.inventory.findInventoryItem(rawIronId);
  if (rawIronAfter && rawIronAfter.count >= 1) {
    bot.chat("Successfully mined iron ore and obtained raw iron.");
  } else {
    bot.chat("Mined iron ore but did not obtain raw iron. Something went wrong.");
  }
}