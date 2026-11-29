async function obtainOneRedSand(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have red sand
  const redSandId = mcData.itemsByName["red_sand"].id;
  const redSandItem = bot.inventory.findInventoryItem(redSandId);
  if (redSandItem && redSandItem.count >= 1) {
    bot.chat("Already have at least 1 red sand in inventory.");
    return;
  }

  // 2. Try to get red sand from known chests
  const chestList = [new Vec3(83, 39, 162), new Vec3(83, 70, 155), new Vec3(102, 78, 156), new Vec3(497, 63, 397)];
  for (const chestPos of chestList) {
    try {
      // Use helper function to get red sand from chest
      await getItemFromChest(bot, chestPos, {
        "red_sand": 1
      });
      // Check if we got it
      const redSandItem2 = bot.inventory.findInventoryItem(redSandId);
      if (redSandItem2 && redSandItem2.count >= 1) {
        bot.chat(`Obtained red sand from chest at ${chestPos.toString()}.`);
        return;
      }
    } catch (e) {
      // Ignore errors (e.g., chest not loaded or doesn't contain red sand)
    }
  }

  // 3. Try to find red sand nearby
  let redSandBlock = bot.findBlock({
    matching: mcData.blocksByName["red_sand"].id,
    maxDistance: 32
  });

  // 4. If not found, explore until found
  if (!redSandBlock) {
    bot.chat("No red sand nearby, exploring to find one...");
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["red_sand"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    redSandBlock = bot.findBlock({
      matching: mcData.blocksByName["red_sand"].id,
      maxDistance: 32
    });
    if (!redSandBlock) {
      bot.chat("Could not find any red sand after exploring.");
      return;
    }
  }

  // 5. Equip a shovel if available, otherwise use hand or pickaxe
  const shovelTypes = ["wooden_shovel", "stone_shovel", "iron_shovel", "diamond_shovel", "golden_shovel", "netherite_shovel"];
  let shovel = null;
  for (const type of shovelTypes) {
    const item = bot.inventory.findInventoryItem(mcData.itemsByName[type]?.id);
    if (item) {
      shovel = item;
      break;
    }
  }
  if (shovel) {
    await bot.equip(shovel, "hand");
    bot.chat("Equipped a shovel to mine red sand.");
  } else if (bot.inventory.findInventoryItem(mcData.itemsByName["iron_pickaxe"].id)) {
    await bot.equip(bot.inventory.findInventoryItem(mcData.itemsByName["iron_pickaxe"].id), "hand");
    bot.chat("No shovel found, using iron pickaxe to mine red sand.");
  } else {
    bot.chat("No shovel or pickaxe found, will mine red sand with hand.");
  }

  // 6. Mine 1 red sand
  bot.chat("Mining 1 red sand...");
  await mineBlock(bot, "red_sand", 1);

  // 7. Confirm red sand in inventory
  const redSandAfter = bot.inventory.findInventoryItem(redSandId);
  if (redSandAfter && redSandAfter.count >= 1) {
    bot.chat("Successfully mined red sand.");
  } else {
    bot.chat("Mined red sand but did not obtain it. Something went wrong.");
  }
}