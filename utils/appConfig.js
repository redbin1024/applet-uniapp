/**
 * 跳转小程序配置
 */
const toshopConfig = {
  develop: {
    appid: 'wx69ea94f1b7b242c8',
    envVersion: 'develop',
  },
  trial: {
    appid: 'wx69ea94f1b7b242c8',
    envVersion: 'trial',
  },
  release: {
    appid: '',
    envVersion: 'release',
  },
};

/**
 * 客户端配置
 */
const clientConfig = {
  clientId: '428a8310cd442757ae699df5d894f051',
  grantType: 'xcx',
  tenantId: '194338',
};

/**
 * 测试环境配置（开发版、体验版使用）
 */
const testConfig = {
  // baseUrl: 'https://test-api.xiaodingdang1.com/',
  // BaseUrl: 'https://test-api.xiaodingdang1.com/',
  // base_Url: 'https://test-api.xiaodingdang1.com/',
  baseUrl: 'https://admin-api.xiaodingdang1.com/',    
  BaseUrl: 'https://admin-api.xiaodingdang1.com/',
  base_Url: 'https://admin-api.xiaodingdang1.com',
  env: 'test',
};

/**
 * 生产环境配置（正式版使用）
 */
const proConfig = {
  baseUrl: 'https://admin-api.xiaodingdang1.com/',
  BaseUrl: 'https://admin-api.xiaodingdang1.com/',
  base_Url: 'https://admin-api.xiaodingdang1.com',
  env: 'production',
};

/**
 * 获取当前小程序环境版本
 * @returns {string} 'develop' | 'trial' | 'release'
 */
function getEnvVersion() {
  try {
    const accountInfo = wx.getAccountInfoSync();
    // envVersion: develop-开发版, trial-体验版, release-正式版
    return accountInfo.miniProgram.envVersion || 'release';
  } catch (e) {
    console.warn('获取小程序环境版本失败，默认使用正式版配置', e);
    return 'release';
  }
}

/**
 * 根据环境版本获取对应配置
 * @returns {Object} 环境配置对象
 */
function getAppConfig() {
  const envVersion = getEnvVersion();
  console.log('当前小程序环境版本:', envVersion);

  // 开发版和体验版使用测试环境，正式版使用生产环境
  const envEnum = {
    develop: testConfig,
    trial: testConfig,
    release: proConfig,
  };

  return {
    ...envEnum[envVersion],
    envVersion,
    toshopConfig: toshopConfig[envVersion] || toshopConfig.release,
  };
}

// 获取当前环境配置
const currentConfig = getAppConfig();

// 兼容旧的导出方式
const test = {
  ...testConfig,
  toshopConfig: toshopConfig.trial,
};

const pro = {
  ...proConfig,
  toshopConfig: toshopConfig.release,
};

module.exports = {
  test,
  pro,
  clientConfig,
  // 新增：自动适配的配置
  currentConfig,
  getEnvVersion,
  getAppConfig,
};
