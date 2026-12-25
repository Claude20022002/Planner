// Rôle : aligner la configuration native des notifications sur le profil EAS.
const permissionPush = 'android.permission.POST_NOTIFICATIONS';

module.exports = ({ config }) => {
  if (process.env.EXPO_PUBLIC_NOTIFICATIONS_PUSH !== '0') return config;

  return {
    ...config,
    android: {
      ...config.android,
      permissions: config.android.permissions.filter((permission) => permission !== 'POST_NOTIFICATIONS'),
      blockedPermissions: [...config.android.blockedPermissions, permissionPush],
    },
    plugins: config.plugins.map((plugin) => {
      if (!Array.isArray(plugin) || plugin[0] !== 'expo-notifications') return plugin;
      return ['expo-notifications', { ...plugin[1], enableRemoteNotifications: false }];
    }),
  };
};
