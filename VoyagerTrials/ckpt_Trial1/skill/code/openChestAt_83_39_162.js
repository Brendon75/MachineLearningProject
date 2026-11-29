async function openChestAt_83_39_162(bot) {
  const Vec3 = require("vec3");
  const chestPosition = new Vec3(83, 39, 162);
  bot.chat("Moving to the chest at (83, 39, 162)...");
  await checkItemInsideChest(bot, chestPosition);
  bot.chat("Chest at (83, 39, 162) opened and closed.");
}