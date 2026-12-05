import type { ConfigContext, ExpoConfig } from 'expo/config';
import { version } from './package.json';

// app.json(아이콘, 스플래시 등 create-expo-app 기본값)을 그대로 두고, 여기서 프로세스에 필요한 값만 덮어쓴다.
// 식별자는 /new-project 가 사람에게 확인받아 채운다.
const BUNDLE_ID = '{com.owner.slug}';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: config.name ?? '{제품 이름}',
  slug: config.slug ?? '{slug}',
  version, // SemVer. /release 가 package.json 과 함께 올린다
  ios: { ...config.ios, bundleIdentifier: BUNDLE_ID },
  android: { ...config.android, package: BUNDLE_ID },
  // Cloudflare Pages 정적 호스팅을 쓰므로 server 가 아니라 static 으로 내보낸다
  web: { ...config.web, output: 'static' },
});
