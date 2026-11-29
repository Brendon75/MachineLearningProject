async function cookOneRawRabbit(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check for raw rabbit in inventory
  const rawRabbitId = mcData.itemsByName["rabbit"].id;
  let rawRabbit = bot.inventory.findInventoryItem(rawRabbitId);
  if (!rawRabbit || rawRabbit.count < 1) {
    bot.chat("No raw rabbit in inventory. Exploring to find rabbits...");
    // 2. Explore until a rabbit is found and killed
    let foundRabbit = false;
    for (let attempt = 0; attempt < 8 && !foundRabbit; attempt++) {
      // Explore in a random surface direction
      const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      let rabbitEntity = await exploreUntil(bot, dir, 60, () => {
        return bot.nearestEntity(e => e.name === "rabbit" && e.position.distanceTo(bot.entity.position) < 32);
      });
      if (!rabbitEntity) {
        bot.chat("No rabbit found in this direction, trying another...");
        continue;
      }
      bot.chat("Rabbit found! Moving to rabbit...");
      // Move to the rabbit before attacking
      await bot.pathfinder.goto(new GoalNear(rabbitEntity.position.x, rabbitEntity.position.y, rabbitEntity.position.z, 2));
      // Double-check the rabbit is still there
      rabbitEntity = bot.nearestEntity(e => e.name === "rabbit" && e.position.distanceTo(bot.entity.position) < 8);
      if (!rabbitEntity) {
        bot.chat("Rabbit disappeared before I could reach it. Trying again...");
        continue;
      }
      bot.chat("Attempting to kill rabbit...");
      await killMob(bot, "rabbit", 120);
      // Wait a moment for drops to be collected
      await bot.waitForTicks(20);
      rawRabbit = bot.inventory.findInventoryItem(rawRabbitId);
      if (rawRabbit && rawRabbit.count >= 1) {
        foundRabbit = true;
        break;
      }
      bot.chat("Killed a rabbit but did not get raw rabbit. Trying again...");
    }
    if (!rawRabbit || rawRabbit.count < 1) {
      bot.chat("Failed to obtain raw rabbit after multiple attempts.");
      return;
    }
  }

  // 3. Check for furnace placed nearby
  let furnaceBlock = bot.findBlock({
    matching: mcData.blocksByName["furnace"].id,
    maxDistance: 4
  });

  // 4. If not, place a furnace from inventory or craft one
  let furnaceItem = bot.inventory.findInventoryItem(mcData.itemsByName["furnace"].id);
  if (!furnaceBlock) {
    if (!furnaceItem) {
      // Craft furnace if enough cobblestone
      const cobblestoneId = mcData.itemsByName["cobblestone"].id;
      const cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
      if (!cobbleItem || cobbleItem.count < 8) {
        bot.chat("Not enough cobblestone to craft a furnace.");
        return;
      }
      // Place crafting table if not already placed nearby
      let craftingTableBlock = bot.findBlock({
        matching: mcData.blocksByName["crafting_table"].id,
        maxDistance: 4
      });
      if (!craftingTableBlock) {
        const pos = bot.entity.position.offset(1, 0, 0);
        bot.chat("Placing crafting table...");
        await placeItem(bot, "crafting_table", pos);
      }
      bot.chat("Crafting furnace...");
      await craftItem(bot, "furnace", 1);
      furnaceItem = bot.inventory.findInventoryItem(mcData.itemsByName["furnace"].id);
      if (!furnaceItem) {
        bot.chat("Failed to craft furnace.");
        return;
      }
    }
    // Place the furnace
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing furnace...");
    await placeItem(bot, "furnace", pos);
    furnaceBlock = bot.blockAt(pos);
  }

  // 5. Check for fuel (acacia_wood, coal, charcoal, planks, logs, stick)
  const fuelOptions = ["coal", "charcoal", "acacia_wood", "oak_planks", "birch_planks", "oak_log", "birch_log", "stick"];
  let fuelName = null;
  for (const name of fuelOptions) {
    if (bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id)) {
      fuelName = name;
      break;
    }
  }
  if (!fuelName) {
    bot.chat("No suitable fuel found in inventory.");
    return;
  }

  // 6. Smelt 1 raw rabbit
  bot.chat(`Cooking 1 raw rabbit using ${fuelName} as fuel...`);
  await smeltItem(bot, "rabbit", fuelName, 1);

  // 7. Confirm cooked rabbit in inventory
  const cookedRabbitId = mcData.itemsByName["cooked_rabbit"].id;
  const cookedRabbit = bot.inventory.findInventoryItem(cookedRabbitId);
  if (cookedRabbit && cookedRabbit.count > 0) {
    bot.chat("Successfully cooked 1 raw rabbit.");
  } else {
    bot.chat("Failed to cook rabbit.");
  }
}