async function mineOneDiorite(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have diorite
  const dioriteId = mcData.itemsByName["diorite"].id;
  const dioriteItem = bot.inventory.findInventoryItem(dioriteId);
  if (dioriteItem && dioriteItem.count >= 1) {
    bot.chat("Already have at least 1 diorite.");
    return;
  }

  // 2. Equip stone pickaxe or better
  const pickaxeNames = ["stone_pickaxe", "iron_pickaxe", "diamond_pickaxe", "netherite_pickaxe", "golden_pickaxe"];
  let pickaxeName = null;
  for (const name of pickaxeNames) {
    const id = mcData.itemsByName[name]?.id;
    if (id && bot.inventory.findInventoryItem(id)) {
      pickaxeName = name;
      break;
    }
  }
  if (!pickaxeName) {
    bot.chat("No pickaxe available to mine diorite.");
    return;
  }
  const pickaxeItem = bot.inventory.findInventoryItem(mcData.itemsByName[pickaxeName].id);
  await bot.equip(pickaxeItem, "hand");

  // 3. Try to find diorite block nearby
  let dioriteBlock = bot.findBlock({
    matching: mcData.blocksByName["diorite"].id,
    maxDistance: 32
  });

  // 4. If not found, explore until found
  if (!dioriteBlock) {
    bot.chat("No diorite nearby, exploring...");
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(1, 0, 0), new Vec3(-1, 0, 0), new Vec3(0, 0, 1), new Vec3(0, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["diorite"].id,
        maxDistance: 32
      });
    });
    dioriteBlock = bot.findBlock({
      matching: mcData.blocksByName["diorite"].id,
      maxDistance: 32
    });
    if (!dioriteBlock) {
      bot.chat("Could not find any diorite after exploring.");
      return;
    }
  }

  // 5. Mine 1 diorite block
  bot.chat("Mining 1 diorite block...");
  await mineBlock(bot, "diorite", 1);

  // 6. Confirm
  const dioriteItemAfter = bot.inventory.findInventoryItem(dioriteId);
  if (dioriteItemAfter && dioriteItemAfter.count >= 1) {
    bot.chat("Successfully mined 1 diorite!");
  } else {
    bot.chat("Attempted to mine diorite, but inventory does not show it.");
  }
}