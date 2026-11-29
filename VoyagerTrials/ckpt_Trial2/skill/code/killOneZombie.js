async function killOneZombie(bot) {
  const mcData = require('minecraft-data')(bot.version);

  // 1. Find the nearest zombie within 32 blocks, or explore until found
  let zombie = bot.nearestEntity(entity => entity.name === "zombie" && entity.position.distanceTo(bot.entity.position) < 32);
  if (!zombie) {
    const Vec3 = require('vec3');
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    bot.chat("No zombie nearby, exploring...");
    await exploreUntil(bot, dir, 60, () => {
      return bot.nearestEntity(entity => entity.name === "zombie" && entity.position.distanceTo(bot.entity.position) < 32);
    });
    zombie = bot.nearestEntity(entity => entity.name === "zombie" && entity.position.distanceTo(bot.entity.position) < 32);
    if (!zombie) {
      bot.chat("Could not find a zombie after exploring.");
      return;
    }
  }

  // 2. If health is low, eat an apple if available
  if (bot.health < 12) {
    const apple = bot.inventory.findInventoryItem(mcData.itemsByName["apple"].id);
    if (apple) {
      bot.chat("Health is low, eating an apple before fighting...");
      await bot.equip(apple, "hand");
      await bot.consume();
    }
  }

  // 3. Equip the best available weapon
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

  // 4. Attack the zombie
  bot.chat("Attacking the zombie...");
  await killMob(bot, "zombie", 300);

  // 5. Confirm the zombie is dead
  const zombieStillThere = bot.nearestEntity(entity => entity.name === "zombie" && entity.position.distanceTo(bot.entity.position) < 32);
  if (!zombieStillThere) {
    bot.chat("Zombie killed successfully!");
  } else {
    bot.chat("Failed to kill the zombie.");
  }
}