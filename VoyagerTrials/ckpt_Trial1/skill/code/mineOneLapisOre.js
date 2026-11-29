async function mineOneLapisOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have lapis_lazuli
  const lapisId = mcData.itemsByName["lapis_lazuli"].id;
  const lapisItem = bot.inventory.findInventoryItem(lapisId);
  if (lapisItem && lapisItem.count >= 1) {
    bot.chat("Already have at least 1 lapis lazuli in inventory.");
    return;
  }

  // 2. Find lapis_ore nearby or explore
  let lapisOreBlock = bot.findBlock({
    matching: mcData.blocksByName["lapis_ore"].id,
    maxDistance: 32
  });
  if (!lapisOreBlock) {
    bot.chat("No lapis ore nearby, exploring to find one...");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["lapis_ore"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    lapisOreBlock = bot.findBlock({
      matching: mcData.blocksByName["lapis_ore"].id,
      maxDistance: 32
    });
    if (!lapisOreBlock) {
      bot.chat("Could not find any lapis ore after exploring.");
      return;
    }
  }

  // 3. Equip stone pickaxe
  const stonePickaxeId = mcData.itemsByName["stone_pickaxe"].id;
  const stonePickaxe = bot.inventory.findInventoryItem(stonePickaxeId);
  if (!stonePickaxe) {
    bot.chat("No stone pickaxe available to mine lapis ore.");
    return;
  }
  await bot.equip(stonePickaxe, "hand");

  // 4. Mine 1 lapis_ore
  bot.chat("Mining 1 lapis ore...");
  await mineBlock(bot, "lapis_ore", 1);

  // 5. Confirm lapis_lazuli in inventory
  const lapisAfter = bot.inventory.findInventoryItem(lapisId);
  if (lapisAfter && lapisAfter.count >= 1) {
    bot.chat("Successfully mined lapis ore and obtained lapis lazuli.");
  } else {
    bot.chat("Mined lapis ore but did not obtain lapis lazuli. Something went wrong.");
  }
}