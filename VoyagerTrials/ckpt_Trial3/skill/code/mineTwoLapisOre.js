async function mineTwoLapisOre(bot) {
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
    bot.chat("No suitable pickaxe to mine lapis ore.");
    return;
  }

  // 2. Find up to 2 lapis_ore blocks nearby
  let lapisOreBlocks = bot.findBlocks({
    matching: mcData.blocksByName["lapis_ore"].id,
    maxDistance: 32,
    count: 2
  });

  // 3. If not enough, explore in a random direction until found
  if (lapisOreBlocks.length < 2) {
    bot.chat("Not enough lapis ore nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: mcData.blocksByName["lapis_ore"].id,
        maxDistance: 32,
        count: 2
      });
      return found.length >= 2 ? found : null;
    });
    lapisOreBlocks = bot.findBlocks({
      matching: mcData.blocksByName["lapis_ore"].id,
      maxDistance: 32,
      count: 2
    });
    if (lapisOreBlocks.length < 2) {
      bot.chat("Could not find enough lapis ore after exploring.");
      return;
    }
  }

  // 4. Mine 2 lapis_ore blocks
  bot.chat("Mining 2 lapis lazuli ore...");
  await mineBlock(bot, "lapis_ore", 2);

  // 5. Confirm
  const lapisId = mcData.itemsByName["lapis_lazuli"].id;
  const lapisCount = bot.inventory.count(lapisId);
  bot.chat(`Now have ${lapisCount} lapis lazuli in inventory.`);
}