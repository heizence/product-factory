import { StyleSheet, Text, View } from 'react-native';

// 자리표시 화면. /new-project 직후 웹에서 "Unmatched route"가 뜨지 않게 둔다.
// /plan 이 첫 화면 목업으로 바꾼다.
export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>준비 중입니다</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 16 },
});
