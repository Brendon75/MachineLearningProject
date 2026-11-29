async function mineOneAndesite(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // Step 1: Check if already have andesite
  const andesiteId = mcData.itemsByName["andesite"].id;
  const andesiteItem = bot.inventory.findInventoryItem(andesiteId);
  if (andesiteItem && andesiteItem.count >= 1) {
    bot.chat("Already have at least 1 andesite in inventory.");
    return;
  }

  // Step 2: Try to find andesite nearby
  let andesiteBlock = bot.findBlock({
    matching: mcData.blocksByName["andesite"].id,
    maxDistance: 32
  });

  // Step 3: If not found, explore until found
  if (!andesiteBlock) {
    bot.chat("No andesite nearby, exploring to find one...");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["andesite"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    andesiteBlock = bot.findBlock({
      matching: mcData.blocksByName["andesite"].id,
      maxDistance: 32
    });
    if (!andesiteBlock) {
      bot.chat("Could not find any andesite after exploring.");
      return;
    }
  }

  // Step 4: Equip a pickaxe
  const stonePickaxeId = mcData.itemsByName["stone_pickaxe"].id;
  const woodenPickaxeId = mcData.itemsByName["wooden_pickaxe"].id;
  let pickaxe = bot.inventory.findInventoryItem(stonePickaxeId) || bot.inventory.findInventoryItem(woodenPickaxeId);
  if (!pickaxe) {
    bot.chat("No pickaxe available to mine andesite.");
    return;
  }
  await bot.equip(pickaxe, "hand");

  // Step 5: Mine 1 andesite
  bot.chat("Mining 1 andesite...");
  await mineBlock(bot, "andesite", 1);

  // Step 6: Confirm andesite in inventory
  const andesiteAfter = bot.inventory.findInventoryItem(andesiteId);
  if (andesiteAfter && andesiteAfter.count >= 1) {
    bot.chat("Successfully mined andesite.");
  } else {
    bot.chat("Mined andesite but did not obtain it. Something went wrong.");
  }
}