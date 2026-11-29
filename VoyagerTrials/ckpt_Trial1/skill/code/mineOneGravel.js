async function mineOneGravel(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have gravel
  const gravelId = mcData.itemsByName["gravel"].id;
  const gravelItem = bot.inventory.findInventoryItem(gravelId);
  if (gravelItem && gravelItem.count >= 1) {
    bot.chat("Already have at least 1 gravel in inventory.");
    return;
  }

  // 2. Try to find gravel nearby
  let gravelBlock = bot.findBlock({
    matching: mcData.blocksByName["gravel"].id,
    maxDistance: 32
  });

  // 3. If not found, explore until found
  if (!gravelBlock) {
    bot.chat("No gravel nearby, exploring to find one...");
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["gravel"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    gravelBlock = bot.findBlock({
      matching: mcData.blocksByName["gravel"].id,
      maxDistance: 32
    });
    if (!gravelBlock) {
      bot.chat("Could not find any gravel after exploring.");
      return;
    }
  }

  // 4. Equip a shovel if available, otherwise use hand or pickaxe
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
    bot.chat("Equipped a shovel to mine gravel.");
  } else {
    bot.chat("No shovel found, will mine gravel with hand or pickaxe.");
  }

  // 5. Mine 1 gravel
  bot.chat("Mining 1 gravel...");
  await mineBlock(bot, "gravel", 1);

  // 6. Confirm gravel in inventory
  const gravelAfter = bot.inventory.findInventoryItem(gravelId);
  if (gravelAfter && gravelAfter.count >= 1) {
    bot.chat("Successfully mined gravel.");
  } else {
    bot.chat("Mined gravel but did not obtain it. Something went wrong.");
  }
}