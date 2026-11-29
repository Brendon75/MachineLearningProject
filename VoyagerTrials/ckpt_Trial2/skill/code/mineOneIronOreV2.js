async function mineOneIronOre(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have raw_iron or iron_ore
  const rawIronId = mcData.itemsByName["raw_iron"]?.id;
  const ironOreId = mcData.itemsByName["iron_ore"]?.id;
  const hasRawIron = bot.inventory.findInventoryItem(rawIronId);
  const hasIronOre = bot.inventory.findInventoryItem(ironOreId);
  if (hasRawIron || hasIronOre) {
    bot.chat("Already have iron in inventory.");
    return;
  }

  // 2. Find a nearby iron_ore block
  let ironOreBlock = bot.findBlock({
    matching: mcData.blocksByName["iron_ore"].id,
    maxDistance: 32
  });

  // 3. If not found, explore until found
  if (!ironOreBlock) {
    bot.chat("No iron ore nearby, exploring...");
    const dirs = [new Vec3(1, -1, 1), new Vec3(-1, -1, 1), new Vec3(1, -1, -1), new Vec3(-1, -1, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["iron_ore"].id,
        maxDistance: 32
      });
    });
    ironOreBlock = bot.findBlock({
      matching: mcData.blocksByName["iron_ore"].id,
      maxDistance: 32
    });
    if (!ironOreBlock) {
      bot.chat("Could not find iron ore after exploring.");
      return;
    }
  }

  // 4. Equip stone pickaxe or better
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
    bot.chat("No stone pickaxe or better available to mine iron ore.");
    return;
  }
  const pickaxeItem = bot.inventory.findInventoryItem(mcData.itemsByName[pickaxeName].id);
  await bot.equip(pickaxeItem, "hand");

  // 5. Mine 1 iron ore
  bot.chat("Mining 1 iron ore...");
  await mineBlock(bot, "iron_ore", 1);

  // 6. Confirm
  const hasRawIronAfter = bot.inventory.findInventoryItem(rawIronId);
  const hasIronOreAfter = bot.inventory.findInventoryItem(ironOreId);
  if (hasRawIronAfter || hasIronOreAfter) {
    bot.chat("Successfully mined iron!");
  } else {
    bot.chat("Attempted to mine iron, but none found in inventory.");
  }
}