const { getDefaultConfig } = require('expo/metro-config');
const config = getDefaultConfig(__dirname);
config.resolver.blockList = /[/\\]\.checks[/\\]/;
module.exports = config;
