async function mineOneCoalOre(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check for a coal_ore block nearby
  let coalOreBlock = bot.findBlock({
    matching: mcData.blocksByName["coal_ore"].id,
    maxDistance: 32
  });

  // 2. If not found, explore until found
  if (!coalOreBlock) {
    bot.chat("No coal ore nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      const block = bot.findBlock({
        matching: mcData.blocksByName["coal_ore"].id,
        maxDistance: 32
      });
      return block;
    });
    coalOreBlock = bot.findBlock({
      matching: mcData.blocksByName["coal_ore"].id,
      maxDistance: 32
    });
    if (!coalOreBlock) {
      bot.chat("Could not find coal ore after exploring.");
      return;
    }
  }

  // 3. Equip a suitable pickaxe
  const pickaxeNames = ["iron_pickaxe", "stone_pickaxe"];
  let pickaxeItem = null;
  for (const name of pickaxeNames) {
    const item = bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id);
    if (item) {
      pickaxeItem = item;
      break;
    }
  }
  if (!pickaxeItem) {
    bot.chat("No pickaxe available to mine coal ore.");
    return;
  }
  await bot.equip(pickaxeItem, "hand");

  // 4. Mine 1 coal_ore block
  bot.chat("Mining 1 coal ore...");
  await mineBlock(bot, "coal_ore", 1);

  // 5. Confirm
  const coalId = mcData.itemsByName["coal"].id;
  const coalCount = bot.inventory.count(coalId);
  bot.chat(`Coal in inventory after mining: ${coalCount}`);
}