'use strict';
// Compatibility facade for existing window, menus, and tests.
const {registerCleanShortcuts,normalizeStarblastTarget}=require('./src/shortcuts');
const {modal}=require('./src/room-modal');
module.exports={install:registerCleanShortcuts,normalizeRoom:normalizeStarblastTarget,modal,registerCleanShortcuts,normalizeStarblastTarget};
