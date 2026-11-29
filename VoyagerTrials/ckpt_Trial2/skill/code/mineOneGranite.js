async function mineOneGranite(bot) {
  const mcData = require('minecraft-data')(bot.version);

  // 1. Check if already have granite
  const graniteId = mcData.itemsByName["granite"].id;
  const graniteItem = bot.inventory.findInventoryItem(graniteId);
  if (graniteItem && graniteItem.count >= 1) {
    bot.chat("Already have at least 1 granite.");
    return;
  }

  // 2. Equip the best available pickaxe
  const pickaxeNames = ["iron_pickaxe", "stone_pickaxe", "wooden_pickaxe"];
  let pickaxeName = null;
  for (const name of pickaxeNames) {
    const id = mcData.itemsByName[name]?.id;
    if (id && bot.inventory.findInventoryItem(id)) {
      pickaxeName = name;
      break;
    }
  }
  if (!pickaxeName) {
    bot.chat("No pickaxe available to mine granite.");
    return;
  }
  const pickaxeItem = bot.inventory.findInventoryItem(mcData.itemsByName[pickaxeName].id);
  await bot.equip(pickaxeItem, "hand");

  // 3. Find a granite block nearby
  let graniteBlock = bot.findBlock({
    matching: mcData.blocksByName["granite"].id,
    maxDistance: 32
  });

  // 4. If not found, explore until found (should not be needed here, but for completeness)
  if (!graniteBlock) {
    const Vec3 = require('vec3');
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    bot.chat("No granite nearby, exploring...");
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["granite"].id,
        maxDistance: 32
      });
    });
    graniteBlock = bot.findBlock({
      matching: mcData.blocksByName["granite"].id,
      maxDistance: 32
    });
    if (!graniteBlock) {
      bot.chat("Could not find any granite after exploring.");
      return;
    }
  }

  // 5. Mine 1 granite block
  bot.chat("Mining 1 granite block...");
  await mineBlock(bot, "granite", 1);

  // 6. Confirm
  const graniteItemAfter = bot.inventory.findInventoryItem(graniteId);
  if (graniteItemAfter && graniteItemAfter.count >= 1) {
    bot.chat("Successfully mined 1 granite!");
  } else {
    bot.chat("Attempted to mine granite, but inventory does not show it.");
  }
}