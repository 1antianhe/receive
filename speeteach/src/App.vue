<script setup lang="ts">
import { onLaunch, onShow, onHide } from "@dcloudio/uni-app";
onLaunch(() => {
  console.log("App Launch");
});
onShow(() => {
  console.log("App Show");
});
onHide(() => {
  console.log("App Hide");
});
uni.authorize({
  scope: 'scope.record',
  success() {
    console.log('已获得录音权限')
  }
})
</script>

<style>
page{
  background-color: #f5f5f5;
}
#__vconsole {
  display: none;
}
</style>
