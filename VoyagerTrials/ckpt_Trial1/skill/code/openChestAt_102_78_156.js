async function openChestAt_102_78_156(bot) {
  const Vec3 = require("vec3");
  const chestPosition = new Vec3(102, 78, 156);
  bot.chat("Moving to the chest at (102, 78, 156)...");
  await checkItemInsideChest(bot, chestPosition);
  bot.chat("Chest at (102, 78, 156) opened and closed.");
}