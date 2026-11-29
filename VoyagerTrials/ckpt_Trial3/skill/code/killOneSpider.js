async function killOneSpider(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // 1. Find the nearest spider
  let spider = bot.nearestEntity(entity => entity.name === "spider");
  if (!spider) {
    // Explore in a random direction until a spider is found
    const Vec3 = require("vec3");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    bot.chat("No spider nearby, exploring to find one...");
    await exploreUntil(bot, dir, 60, () => {
      return bot.nearestEntity(entity => entity.name === "spider");
    });
    spider = bot.nearestEntity(entity => entity.name === "spider");
    if (!spider) {
      bot.chat("Could not find a spider after exploring.");
      return;
    }
  }

  // 2. Equip the best available weapon (iron sword)
  const ironSword = bot.inventory.findInventoryItem(mcData.itemsByName["iron_sword"].id);
  if (ironSword) {
    await bot.equip(ironSword, "hand");
  }

  // 3. Approach and attack the spider
  bot.chat("Attacking the spider...");
  await killMob(bot, "spider", 300);

  // 4. Confirm the spider is dead
  const stillSpider = bot.nearestEntity(entity => entity.name === "spider");
  if (!stillSpider) {
    bot.chat("Spider killed!");
  } else {
    bot.chat("Failed to kill the spider.");
  }
}