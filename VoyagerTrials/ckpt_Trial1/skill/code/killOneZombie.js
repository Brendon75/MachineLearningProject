async function killOneZombie(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Find a zombie nearby or explore until found
  let zombie = bot.nearestEntity(entity => entity.name === "zombie" && entity.position.distanceTo(bot.entity.position) < 32);
  if (!zombie) {
    bot.chat("No zombie nearby, exploring to find one...");
    const Vec3 = require("vec3");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.nearestEntity(entity => entity.name === "zombie" && entity.position.distanceTo(bot.entity.position) < 32);
    });
    // Try to find again
    zombie = bot.nearestEntity(entity => entity.name === "zombie" && entity.position.distanceTo(bot.entity.position) < 32);
    if (!zombie) {
      bot.chat("Could not find any zombie after exploring.");
      return;
    }
  }

  // 2. Equip the best weapon available
  const stoneSwordId = mcData.itemsByName["stone_sword"].id;
  const stonePickaxeId = mcData.itemsByName["stone_pickaxe"].id;
  const woodenPickaxeId = mcData.itemsByName["wooden_pickaxe"].id;
  let weapon = bot.inventory.findInventoryItem(stoneSwordId) || bot.inventory.findInventoryItem(stonePickaxeId) || bot.inventory.findInventoryItem(woodenPickaxeId);
  if (weapon) {
    await bot.equip(weapon, "hand");
    bot.chat(`Equipped ${weapon.name} to fight the zombie.`);
  } else {
    bot.chat("No weapon found, will attack with bare hands.");
  }

  // 3. Kill the zombie
  bot.chat("Attacking the zombie...");
  await killMob(bot, "zombie", 300);
  bot.chat("Zombie killed (or attempted).");
}