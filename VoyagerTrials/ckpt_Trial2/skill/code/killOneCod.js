async function killOneCod(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Find the nearest cod within 32 blocks, or explore until found
  let cod = bot.nearestEntity(entity => entity.name === "cod" && entity.position.distanceTo(bot.entity.position) < 32);
  if (!cod) {
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    bot.chat("No cod nearby, exploring...");
    await exploreUntil(bot, dir, 60, () => {
      return bot.nearestEntity(entity => entity.name === "cod" && entity.position.distanceTo(bot.entity.position) < 32);
    });
    cod = bot.nearestEntity(entity => entity.name === "cod" && entity.position.distanceTo(bot.entity.position) < 32);
    if (!cod) {
      bot.chat("Could not find a cod after exploring.");
      return;
    }
  }

  // 2. Equip the best available weapon
  const ironPickaxe = bot.inventory.findInventoryItem(mcData.itemsByName["iron_pickaxe"].id);
  const stonePickaxe = bot.inventory.findInventoryItem(mcData.itemsByName["stone_pickaxe"].id);
  const woodenPickaxe = bot.inventory.findInventoryItem(mcData.itemsByName["wooden_pickaxe"].id);
  if (ironPickaxe) {
    await bot.equip(ironPickaxe, "hand");
    bot.chat("Equipped iron pickaxe.");
  } else if (stonePickaxe) {
    await bot.equip(stonePickaxe, "hand");
    bot.chat("Equipped stone pickaxe.");
  } else if (woodenPickaxe) {
    await bot.equip(woodenPickaxe, "hand");
    bot.chat("Equipped wooden pickaxe.");
  } else {
    bot.chat("No pickaxe found, will attack with bare hands.");
  }

  // 3. Kill the cod
  bot.chat("Attacking the cod...");
  await killMob(bot, "cod", 120);
  bot.chat("Cod killed!");
}