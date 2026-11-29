async function obtainFlower(bot) {
  const mcData = require("minecraft-data")(bot.version);
  const Vec3 = require("vec3");

  // 1. List of all flower block names in Minecraft
  const flowerNames = ["dandelion", "poppy", "blue_orchid", "allium", "azure_bluet", "red_tulip", "orange_tulip", "white_tulip", "pink_tulip", "oxeye_daisy", "cornflower", "lily_of_the_valley", "sunflower", "lilac", "rose_bush", "peony"];

  // 2. Check if any flower is already in inventory
  for (const name of flowerNames) {
    const item = mcData.itemsByName[name];
    if (item && bot.inventory.findInventoryItem(item.id)) {
      bot.chat(`Already have a flower (${name}) in inventory.`);
      return;
    }
  }

  // 3. Try to find a flower block nearby
  let flowerBlock = bot.findBlock({
    matching: block => flowerNames.includes(block.name),
    maxDistance: 32
  });

  // 4. If not found, explore until found
  if (!flowerBlock) {
    bot.chat("No flower nearby, exploring to find one...");
    const dirs = [new Vec3(1, 0, 1), new Vec3(-1, 0, 1), new Vec3(1, 0, -1), new Vec3(-1, 0, -1)];
    const dir = dirs[Math.floor(Math.random() * dirs.length)];
    await exploreUntil(bot, dir, 60, () => {
      return bot.findBlock({
        matching: block => flowerNames.includes(block.name),
        maxDistance: 32
      });
    });
    // Try to find again
    flowerBlock = bot.findBlock({
      matching: block => flowerNames.includes(block.name),
      maxDistance: 32
    });
    if (!flowerBlock) {
      bot.chat("Could not find any flower after exploring.");
      return;
    }
  }

  // 5. Mine the flower block
  bot.chat(`Mining flower: ${flowerBlock.name}...`);
  await mineBlock(bot, flowerBlock.name, 1);

  // 6. Confirm flower in inventory
  const flowerId = mcData.itemsByName[flowerBlock.name].id;
  if (bot.inventory.findInventoryItem(flowerId)) {
    bot.chat(`Successfully obtained a flower: ${flowerBlock.name}.`);
  } else {
    bot.chat("Mined flower but did not obtain it. Something went wrong.");
  }
}