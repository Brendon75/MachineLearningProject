async function checkChestAt323_70_63(bot) {
  const Vec3 = require('vec3');
  bot.chat("Heading to chest at (323, 70, 63) to check its contents...");
  await checkItemInsideChest(bot, new Vec3(323, 70, 63));
  bot.chat("Checked the items inside the chest at (323, 70, 63).");
}