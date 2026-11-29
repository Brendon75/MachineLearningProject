async function killOneSpider(bot) {
  const mcData = require('minecraft-data')(bot.version);

  // 1. Find the nearest spider within 32 blocks
  let spider = bot.nearestEntity(entity => entity.name === "spider" && entity.position.distanceTo(bot.entity.position) < 32);
  if (!spider) {
    // If not found, explore in a random direction until found
    const Vec3 = require('vec3');
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    bot.chat("No spider nearby, exploring...");
    await exploreUntil(bot, dir, 60, () => {
      return bot.nearestEntity(entity => entity.name === "spider" && entity.position.distanceTo(bot.entity.position) < 32);
    });
    spider = bot.nearestEntity(entity => entity.name === "spider" && entity.position.distanceTo(bot.entity.position) < 32);
    if (!spider) {
      bot.chat("Could not find a spider after exploring.");
      return;
    }
  }

  // 2. Equip the best available weapon (iron_pickaxe > stone_pickaxe > wooden_pickaxe > hand)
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

  // 3. Attack the spider
  bot.chat("Attacking the spider...");
  await killMob(bot, "spider", 300);

  // 4. Confirm the spider is dead
  const spiderStillThere = bot.nearestEntity(entity => entity.name === "spider" && entity.position.distanceTo(bot.entity.position) < 32);
  if (!spiderStillThere) {
    bot.chat("Spider killed successfully!");
  } else {
    bot.chat("Failed to kill the spider.");
  }
}