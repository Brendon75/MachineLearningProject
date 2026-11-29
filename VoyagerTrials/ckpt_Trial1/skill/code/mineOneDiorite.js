async function mineOneDiorite(bot) {
  const mcData = require("minecraft-data")(bot.version);

  // Step 1: Check if already have diorite
  const dioriteId = mcData.itemsByName["diorite"].id;
  const dioriteItem = bot.inventory.findInventoryItem(dioriteId);
  if (dioriteItem && dioriteItem.count >= 1) {
    bot.chat("Already have at least 1 diorite in inventory.");
    return;
  }

  // Step 2: Try to find diorite nearby
  let dioriteBlock = bot.findBlock({
    matching: mcData.blocksByName["diorite"].id,
    maxDistance: 32
  });

  // Step 3: If not found, explore until found
  if (!dioriteBlock) {
    bot.chat("No diorite nearby, exploring to find one...");
    const Vec3 = require("vec3");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["diorite"].id,
        maxDistance: 32
      });
    });
    // Try to find again
    dioriteBlock = bot.findBlock({
      matching: mcData.blocksByName["diorite"].id,
      maxDistance: 32
    });
    if (!dioriteBlock) {
      bot.chat("Could not find any diorite after exploring.");
      return;
    }
  }

  // Step 4: Equip a pickaxe
  const stonePickaxeId = mcData.itemsByName["stone_pickaxe"].id;
  const woodenPickaxeId = mcData.itemsByName["wooden_pickaxe"].id;
  let pickaxe = bot.inventory.findInventoryItem(stonePickaxeId) || bot.inventory.findInventoryItem(woodenPickaxeId);
  if (!pickaxe) {
    bot.chat("No pickaxe available to mine diorite.");
    return;
  }
  await bot.equip(pickaxe, "hand");

  // Step 5: Mine 1 diorite
  bot.chat("Mining 1 diorite...");
  await mineBlock(bot, "diorite", 1);

  // Step 6: Confirm diorite in inventory
  const dioriteAfter = bot.inventory.findInventoryItem(dioriteId);
  if (dioriteAfter && dioriteAfter.count >= 1) {
    bot.chat("Successfully mined diorite.");
  } else {
    bot.chat("Mined diorite but did not obtain it. Something went wrong.");
  }
}