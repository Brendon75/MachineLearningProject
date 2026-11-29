async function mineOneLapisLazuli(bot) {
  const mcData = require('minecraft-data')(bot.version);
  const Vec3 = require('vec3');

  // 1. Check if already have lapis lazuli
  const lapisId = mcData.itemsByName["lapis_lazuli"].id;
  let lapisItem = bot.inventory.findInventoryItem(lapisId);
  if (lapisItem && lapisItem.count >= 1) {
    bot.chat("Already have lapis lazuli in inventory.");
    return;
  }

  // 2. Ensure stone pickaxe or better
  const pickaxeNames = ["diamond_pickaxe", "netherite_pickaxe", "iron_pickaxe", "stone_pickaxe", "golden_pickaxe"];
  let pickaxeName = null;
  for (const name of pickaxeNames) {
    const id = mcData.itemsByName[name]?.id;
    if (id && bot.inventory.findInventoryItem(id)) {
      pickaxeName = name;
      break;
    }
  }
  // If not, craft stone pickaxe
  if (!pickaxeName) {
    bot.chat("No stone pickaxe or better found, crafting one...");
    // Ensure at least 3 cobblestone
    const cobblestoneId = mcData.itemsByName["cobblestone"].id;
    let cobbleItem = bot.inventory.findInventoryItem(cobblestoneId);
    if (!cobbleItem || cobbleItem.count < 3) {
      bot.chat("Not enough cobblestone, mining more...");
      await mineBlock(bot, "stone", 3 - (cobbleItem ? cobbleItem.count : 0));
    }
    // Ensure at least 2 sticks
    const stickId = mcData.itemsByName["stick"].id;
    let stickItem = bot.inventory.findInventoryItem(stickId);
    if (!stickItem || stickItem.count < 2) {
      // Craft sticks from planks if needed
      const plankNames = ["oak_planks", "birch_planks", "spruce_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks", "cherry_planks", "bamboo_planks"];
      let plankType = null;
      for (const plankName of plankNames) {
        const plankId = mcData.itemsByName[plankName]?.id;
        const item = plankId ? bot.inventory.findInventoryItem(plankId) : null;
        if (item && item.count >= 2) {
          plankType = plankName;
          break;
        }
      }
      // If not enough planks, craft from logs
      if (!plankType) {
        const logNames = ["oak_log", "birch_log", "spruce_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log", "cherry_log", "bamboo_block"];
        let logType = null;
        for (const logName of logNames) {
          const logId = mcData.itemsByName[logName]?.id;
          const item = logId ? bot.inventory.findInventoryItem(logId) : null;
          if (item && item.count > 0) {
            logType = logName;
            break;
          }
        }
        if (!logType) {
          bot.chat("No logs available to craft planks for sticks.");
          return;
        }
        bot.chat(`Crafting 1 ${logType} into planks...`);
        await craftItem(bot, logType.replace("_log", "_planks"), 1);
        plankType = logType.replace("_log", "_planks");
      }
      // Place crafting table if not nearby
      let craftingTableBlock = bot.findBlock({
        matching: mcData.blocksByName["crafting_table"].id,
        maxDistance: 4
      });
      if (!craftingTableBlock) {
        const craftingTableId = mcData.itemsByName["crafting_table"].id;
        const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
        if (!craftingTableItem) {
          bot.chat("No crafting table available to place.");
          return;
        }
        const pos = bot.entity.position.offset(1, 0, 0);
        bot.chat("Placing crafting table...");
        await placeItem(bot, "crafting_table", pos);
        craftingTableBlock = bot.blockAt(pos);
      }
      bot.chat("Crafting sticks from planks...");
      await craftItem(bot, "stick", 1);
      stickItem = bot.inventory.findInventoryItem(stickId);
      if (!stickItem || stickItem.count < 2) {
        bot.chat("Failed to craft enough sticks.");
        return;
      }
    }
    // Place crafting table if not nearby (again, in case it was not placed above)
    let craftingTableBlock = bot.findBlock({
      matching: mcData.blocksByName["crafting_table"].id,
      maxDistance: 4
    });
    if (!craftingTableBlock) {
      const craftingTableId = mcData.itemsByName["crafting_table"].id;
      const craftingTableItem = bot.inventory.findInventoryItem(craftingTableId);
      if (!craftingTableItem) {
        bot.chat("No crafting table available to place.");
        return;
      }
      const pos = bot.entity.position.offset(1, 0, 0);
      bot.chat("Placing crafting table...");
      await placeItem(bot, "crafting_table", pos);
      craftingTableBlock = bot.blockAt(pos);
    }
    bot.chat("Crafting stone pickaxe...");
    await craftItem(bot, "stone_pickaxe", 1);
    pickaxeName = "stone_pickaxe";
  }

  // 3. Try to find lapis ore, explore if not found, repeat up to 3 times
  let found = false;
  for (let attempt = 0; attempt < 3; attempt++) {
    let lapisOreBlock = bot.findBlock({
      matching: mcData.blocksByName["lapis_ore"].id,
      maxDistance: 32
    });
    if (!lapisOreBlock) {
      bot.chat("No lapis lazuli ore nearby, exploring underground...");
      // Pick a random underground direction
      const dirs = [new Vec3(1, -1, 1), new Vec3(-1, -1, 1), new Vec3(1, -1, -1), new Vec3(-1, -1, -1), new Vec3(0, -1, 1), new Vec3(0, -1, -1), new Vec3(1, -1, 0), new Vec3(-1, -1, 0)];
      const dir = dirs[Math.floor(Math.random() * dirs.length)];
      await exploreUntil(bot, dir, 60, () => {
        return bot.findBlock({
          matching: mcData.blocksByName["lapis_ore"].id,
          maxDistance: 32
        });
      });
      lapisOreBlock = bot.findBlock({
        matching: mcData.blocksByName["lapis_ore"].id,
        maxDistance: 32
      });
      if (!lapisOreBlock) {
        bot.chat("Could not find lapis lazuli ore after exploring.");
        continue;
      }
    }

    // 4. Equip pickaxe and mine the ore
    const pickaxeItem = bot.inventory.findInventoryItem(mcData.itemsByName[pickaxeName].id);
    if (pickaxeItem) {
      await bot.equip(pickaxeItem, "hand");
    }
    bot.chat("Mining 1 lapis lazuli ore block...");
    await mineBlock(bot, "lapis_ore", 1);

    // 5. Check inventory for lapis lazuli
    lapisItem = bot.inventory.findInventoryItem(lapisId);
    if (lapisItem && lapisItem.count >= 1) {
      bot.chat("Successfully mined lapis lazuli!");
      found = true;
      break;
    } else {
      bot.chat("Did not collect lapis lazuli, will try again if possible.");
    }
  }
  if (!found) {
    bot.chat("Attempted to mine lapis lazuli, but inventory does not show it.");
  }
}