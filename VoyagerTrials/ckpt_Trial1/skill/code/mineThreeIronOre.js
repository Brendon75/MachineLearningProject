async function mineThreeIronOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check how many raw_iron are already in inventory
  const rawIronId = mcData.itemsByName["raw_iron"].id;
  let rawIron = bot.inventory.findInventoryItem(rawIronId);
  let rawIronCount = rawIron ? rawIron.count : 0;
  if (rawIronCount >= 3) {
    bot.chat("Already have at least 3 raw iron in inventory.");
    return;
  }

  // 2. Find iron_ore blocks nearby
  let ironOreBlocks = bot.findBlocks({
    matching: mcData.blocksByName["iron_ore"].id,
    maxDistance: 32,
    count: 3 - rawIronCount
  });

  // 3. If not enough, explore until find more
  while (ironOreBlocks.length < 3 - rawIronCount) {
    bot.chat("Not enough iron ore nearby, exploring to find more...");
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32,
        count: 3 - rawIronCount
      });
      return found.length > 0 ? found : null;
    });
    // Try to find again
    ironOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32,
      count: 3 - rawIronCount
    });
    if (ironOreBlocks.length === 0) {
      bot.chat("Could not find any iron ore after exploring.");
      return;
    }
  }

  // 4. Equip stone pickaxe or better
  const stonePickaxeId = mcData.itemsByName["stone_pickaxe"].id;
  const ironPickaxeId = mcData.itemsByName["iron_pickaxe"]?.id;
  let pickaxe = bot.inventory.findInventoryItem(stonePickaxeId) || (ironPickaxeId ? bot.inventory.findInventoryItem(ironPickaxeId) : null);
  if (!pickaxe) {
    bot.chat("No stone or better pickaxe available to mine iron ore.");
    return;
  }
  await bot.equip(pickaxe, "hand");

  // 5. Mine enough iron_ore blocks to reach 3 raw_iron
  const toMine = 3 - rawIronCount;
  bot.chat(`Mining ${toMine} iron ore...`);
  await mineBlock(bot, "iron_ore", toMine);

  // 6. Confirm raw iron in inventory
  rawIron = bot.inventory.findInventoryItem(rawIronId);
  rawIronCount = rawIron ? rawIron.count : 0;
  if (rawIronCount >= 3) {
    bot.chat("Successfully mined 3 iron ore and obtained raw iron.");
  } else {
    bot.chat("Mined iron ore but did not obtain enough raw iron. Something went wrong.");
  }
}