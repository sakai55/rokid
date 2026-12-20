<script def>
{
  "title": "按键探针B button",
  "navigationBarTitleText": "按键探针B button"
}
</script>

<script setup>
import { handlers } from '../../log.js';
// B 页：button+bindtap（同 exit-radar）+ 开世界感知。
export default handlers({ tag: 'B-button+world', world: true });
</script>

<page>
  <view class="page">
    <text class="band">{{tag}} {{ver}} · 滑动/单击/双击各做一次</text>
    <view class="row">
      <button class="btn" bindtap="tap0" bindfocus="focus0" bindblur="blur0">项0</button>
      <button class="btn" bindtap="tap1" bindfocus="focus1" bindblur="blur1">项1</button>
      <button class="btn" bindtap="tap2" bindfocus="focus2" bindblur="blur2">项2</button>
    </view>
    <text class="log">{{log}}</text>
    <text class="foot">LAST {{last}} · #{{count}}</text>
  </view>
</page>

<style>
.page{width:480px;height:352px;background-color:#000000;box-sizing:border-box;padding:10px 14px;}
.band{color:#7dff9e;font-size:15px;font-weight:bold;}
.row{display:flex;flex-direction:row;margin-top:8px;}
.btn{flex:1;margin-right:6px;background-color:rgba(13,51,23,0.88);color:#7dff9e;border:1px solid rgba(64,255,94,0.55);border-radius:14px;font-size:13px;padding:8px 0;text-align:center;}
.log{color:#40ff5e;font-size:12px;font-family:monospace;margin-top:10px;line-height:17px;white-space:pre-wrap;}
.foot{color:rgba(64,255,94,0.6);font-size:10px;font-family:monospace;margin-top:6px;}
</style>
