async function craftFourTorches(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have coal or charcoal
  let coalId = mcData.itemsByName["coal"].id;
  let charcoalId = mcData.itemsByName["charcoal"].id;
  let coalItem = bot.inventory.findInventoryItem(coalId);
  let charcoalItem = bot.inventory.findInventoryItem(charcoalId);

  // 2. If not, mine coal_ore
  if (!coalItem && !charcoalItem) {
    bot.chat("No coal or charcoal found in inventory. Searching for coal ore...");
    let coalOreBlock = bot.findBlock({
      matching: mcData.blocksByName["coal_ore"].id,
      maxDistance: 32
    });
    if (!coalOreBlock) {
      // Explore in a random direction to find coal ore
      const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
      const dir = directions[Math.floor(Math.random() * directions.length)];
      coalOreBlock = await exploreUntil(bot, dir, 60, () => {
        return bot.findBlock({
          matching: mcData.blocksByName["coal_ore"].id,
          maxDistance: 32
        });
      });
      if (!coalOreBlock) {
        bot.chat("Could not find coal ore nearby.");
        return;
      }
    }
    bot.chat("Mining coal ore...");
    await mineBlock(bot, "coal_ore", 1);
    coalItem = bot.inventory.findInventoryItem(coalId);
    charcoalItem = bot.inventory.findInventoryItem(charcoalId);
    if (!coalItem && !charcoalItem) {
      bot.chat("Failed to obtain coal or charcoal.");
      return;
    }
  }

  // 3. Ensure at least 1 stick
  const stickId = mcData.itemsByName["stick"].id;
  let stickItem = bot.inventory.findInventoryItem(stickId);
  if (!stickItem || stickItem.count < 1) {
    // Try to craft sticks from planks
    const plankTypes = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"];
    let plankName = null;
    for (const name of plankTypes) {
      if (bot.inventory.findInventoryItem(mcData.itemsByName[name]?.id, null)) {
        plankName = name;
        break;
      }
    }
    if (plankName) {
      bot.chat("Crafting sticks...");
      await craftItem(bot, "stick", 1);
    } else {
      bot.chat("No planks to craft sticks.");
      return;
    }
  }

  // 4. Place crafting table if not already placed nearby
  let craftingTableBlock = bot.findBlock({
    matching: mcData.blocksByName["crafting_table"].id,
    maxDistance: 4
  });
  if (!craftingTableBlock) {
    // Place crafting table next to bot
    const pos = bot.entity.position.offset(1, 0, 0);
    bot.chat("Placing crafting table...");
    await placeItem(bot, "crafting_table", pos);
    craftingTableBlock = bot.blockAt(pos);
  }

  // 5. Craft 4 torches
  bot.chat("Crafting 4 torches...");
  await craftItem(bot, "torch", 1); // 1 recipe = 4 torches

  // 6. Confirm
  const torchId = mcData.itemsByName["torch"].id;
  const torchItem = bot.inventory.findInventoryItem(torchId);
  if (torchItem && torchItem.count >= 4) {
    bot.chat("Successfully crafted 4 torches!");
  } else {
    bot.chat("Failed to craft torches.");
  }
}