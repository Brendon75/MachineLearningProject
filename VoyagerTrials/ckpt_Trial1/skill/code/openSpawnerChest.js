async function openSpawnerChest(bot) {
  const Vec3 = require("vec3");
  const chestPosition = new Vec3(83, 39, 162);
  bot.chat("Moving to the spawner chest...");
  await checkItemInsideChest(bot, chestPosition);
  bot.chat("Spawner chest opened and closed.");
}