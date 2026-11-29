async function killOneRabbit(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Find a rabbit nearby or explore until found
  let rabbit = bot.nearestEntity(entity => entity.name === "rabbit" && entity.position.distanceTo(bot.entity.position) < 32);
  if (!rabbit) {
    bot.chat("No rabbit nearby, exploring to find one...");
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.nearestEntity(entity => entity.name === "rabbit" && entity.position.distanceTo(bot.entity.position) < 32);
    });
    rabbit = bot.nearestEntity(entity => entity.name === "rabbit" && entity.position.distanceTo(bot.entity.position) < 32);
    if (!rabbit) {
      bot.chat("Could not find any rabbit after exploring.");
      return;
    }
  }

  // 2. Equip the best weapon available (stone sword preferred)
  const stoneSwordId = mcData.itemsByName["stone_sword"]?.id;
  const ironPickaxeId = mcData.itemsByName["iron_pickaxe"]?.id;
  let weapon = null;
  if (stoneSwordId) weapon = bot.inventory.findInventoryItem(stoneSwordId);
  if (!weapon && ironPickaxeId) weapon = bot.inventory.findInventoryItem(ironPickaxeId);
  if (weapon) {
    await bot.equip(weapon, "hand");
    bot.chat(`Equipped ${weapon.name} to hunt the rabbit.`);
  } else {
    bot.chat("No weapon found, will attack with bare hands.");
  }

  // 3. Kill the rabbit
  bot.chat("Attacking the rabbit...");
  await killMob(bot, "rabbit", 120);

  // 4. Announce success
  bot.chat("Killed a rabbit! Task complete.");
}