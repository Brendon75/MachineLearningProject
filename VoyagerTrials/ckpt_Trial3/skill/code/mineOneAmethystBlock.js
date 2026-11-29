async function mineOneAmethystBlock(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. Check if already have an amethyst block
  const amethystBlockId = mcData.itemsByName["amethyst_block"].id;
  if (bot.inventory.count(amethystBlockId) >= 1) {
    bot.chat("Already have at least 1 amethyst block.");
    return;
  }

  // 2. Check for iron pickaxe or better
  const pickaxeNames = ["iron_pickaxe", "diamond_pickaxe", "netherite_pickaxe"];
  let pickaxeName = null;
  for (const name of pickaxeNames) {
    if (bot.inventory.count(mcData.itemsByName[name]?.id || -1) > 0) {
      pickaxeName = name;
      break;
    }
  }

  // 3. If no iron pickaxe, craft one
  if (!pickaxeName) {
    // Check for sticks
    const stickId = mcData.itemsByName["stick"].id;
    let stickCount = bot.inventory.count(stickId);
    if (stickCount < 2) {
      // Try to craft sticks from planks or logs
      const plankNames = ["spruce_planks", "oak_planks", "birch_planks", "jungle_planks", "acacia_planks", "dark_oak_planks", "mangrove_planks"];
      let plankType = null;
      for (const plank of plankNames) {
        if (bot.inventory.count(mcData.itemsByName[plank]?.id || -1) >= 2) {
          plankType = plank;
          break;
        }
      }
      // If not enough planks, craft from logs
      if (!plankType) {
        const logNames = ["spruce_log", "oak_log", "birch_log", "jungle_log", "acacia_log", "dark_oak_log", "mangrove_log"];
        let logType = null;
        for (const log of logNames) {
          if (bot.inventory.count(mcData.itemsByName[log]?.id || -1) > 0) {
            logType = log;
            break;
          }
        }
        if (logType) {
          plankType = logType.replace("_log", "_planks");
          bot.chat(`Crafting planks from ${logType}...`);
          await craftItem(bot, plankType, 1);
        }
      }
      if (plankType) {
        bot.chat("Crafting sticks...");
        await craftItem(bot, "stick", 1); // 1 recipe = 4 sticks
      } else {
        bot.chat("No planks or logs to craft sticks.");
        return;
      }
    }

    // Place crafting table if not already placed nearby
    let craftingTableBlock = bot.findBlock({
      matching: mcData.blocksByName.crafting_table.id,
      maxDistance: 4
    });
    if (!craftingTableBlock) {
      const placePos = bot.entity.position.offset(1, 0, 0);
      bot.chat("Placing crafting table...");
      await placeItem(bot, "crafting_table", placePos);
      craftingTableBlock = bot.blockAt(placePos);
    }

    // Craft iron pickaxe
    bot.chat("Crafting iron pickaxe...");
    await craftItem(bot, "iron_pickaxe", 1);
    pickaxeName = "iron_pickaxe";
  }

  // 4. Find a nearby amethyst block
  let amethystBlock = bot.findBlock({
    matching: mcData.blocksByName["amethyst_block"].id,
    maxDistance: 32
  });
  if (!amethystBlock) {
    bot.chat("No amethyst block nearby, exploring...");
    const directions = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1), new Vec3(0, -1, 0)];
    const dir = directions[Math.floor(Math.random() * directions.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: mcData.blocksByName["amethyst_block"].id,
        maxDistance: 32
      });
    });
    amethystBlock = bot.findBlock({
      matching: mcData.blocksByName["amethyst_block"].id,
      maxDistance: 32
    });
    if (!amethystBlock) {
      bot.chat("Could not find amethyst block after exploring.");
      return;
    }
  }

  // 5. Mine 1 amethyst block
  bot.chat("Mining 1 amethyst block...");
  await mineBlock(bot, "amethyst_block", 1);

  // 6. Confirm
  if (bot.inventory.count(amethystBlockId) >= 1) {
    bot.chat("Successfully mined 1 amethyst block.");
  } else {
    bot.chat("Failed to mine amethyst block.");
  }
}