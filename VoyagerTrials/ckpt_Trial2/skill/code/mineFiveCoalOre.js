async function mineFiveCoalOre(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check how much coal is in inventory
  const coalId = mcData.itemsByName["coal"].id;
  let coalItem = bot.inventory.findInventoryItem(coalId);
  let coalCount = coalItem ? coalItem.count : 0;
  if (coalCount >= 5) {
    bot.chat("Already have at least 5 coal.");
    return;
  }

  // 2. Check for a pickaxe (wooden or better)
  const pickaxeNames = ["wooden_pickaxe", "stone_pickaxe", "iron_pickaxe", "golden_pickaxe", "diamond_pickaxe", "netherite_pickaxe"];
  let hasPickaxe = false;
  for (const name of pickaxeNames) {
    const id = mcData.itemsByName[name]?.id;
    if (id && bot.inventory.findInventoryItem(id)) {
      hasPickaxe = true;
      break;
    }
  }
  if (!hasPickaxe) {
    bot.chat("No pickaxe available to mine coal ore.");
    return;
  }

  // 3. Find coal_ore blocks nearby
  let needed = 5 - coalCount;
  let coalOreBlocks = bot.findBlocks({
    matching: block => block.name === "coal_ore",
    maxDistance: 32,
    count: needed
  });

  // 4. If not enough, explore until enough are found
  if (coalOreBlocks.length < needed) {
    bot.chat("Not enough coal ore nearby, exploring...");
    // Pick a random direction
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      const found = bot.findBlocks({
        matching: block => block.name === "coal_ore",
        maxDistance: 32,
        count: needed
      });
      return found.length >= needed ? found : null;
    });
    // Try to find again
    coalOreBlocks = bot.findBlocks({
      matching: block => block.name === "coal_ore",
      maxDistance: 32,
      count: needed
    });
    if (coalOreBlocks.length < needed) {
      bot.chat("Could not find enough coal ore after exploring.");
      return;
    }
  }

  // 5. Mine the required number of coal ore blocks
  bot.chat(`Mining ${needed} coal ore blocks...`);
  await mineBlock(bot, "coal_ore", needed);

  // 6. Confirm and chat result
  coalItem = bot.inventory.findInventoryItem(coalId);
  coalCount = coalItem ? coalItem.count : 0;
  if (coalCount >= 5) {
    bot.chat("Successfully mined at least 5 coal!");
  } else {
    bot.chat("Attempted to mine coal, but inventory does not show 5 coal.");
  }
}