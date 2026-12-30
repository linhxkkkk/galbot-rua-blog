/* ==========================================================================
   Galbot-RUA Technical Blog Interactive Media Data (EN / 中文)
   Grounded in main.tex · Uncut Variable-Speed Rollouts + Task Prompts
   ========================================================================== */

window.BLOG_DATA = {
  realTasks: [
    {
      id: "g3_breakfast",
      layout: "g3",
      tabLabel: { en: "Galbot G3 · Making Breakfast", zh: "Galbot G3 · 做早餐 (8 阶段)" },
      platform: {
        en: "GALBOT G3 · WHEELED HUMANOID",
        zh: "GALBOT G3 · 轮式双臂人形"
      },
      title: { en: "Making Breakfast (8 Stages)", zh: "八阶段长程做早餐 (Making Breakfast)" },
      prompt: {
        en: "\"Prepare breakfast: toast both slices of bread from the rack, pour a glass of orange juice from the pitcher, and plate both toasted slices.\"",
        zh: "“准备一份早餐：将烤架上的两片吐司依次放入烤面包机加热，拿起水壶倒一杯橙汁，最后将两片烤好的吐司装盘。”"
      },
      desc: {
        en: "From calibrated multi-view RGB alone (< 2 mm ChArUco reprojection error, zero depth sensors, zero policy training), Galbot G3 inserts two deformable bread slices into narrow slots, presses the lever, switches to the right arm to pour juice into a narrow glass, and plates both slices.",
        zh: "仅凭标定多视角纯 RGB 相机（重投影误差 < 2 mm，无深度传感器、零策略微调），Galbot G3 左臂夹取两片薄软吐司插入窄槽并按下加热拨杆，随后换右臂握壶将橙汁平稳倒入窄口杯，最后取出两片吐司盛盘。"
      },
      videos: {
        main: "media/real_uncut/g3_breakfast_main.mp4?v=20261229af"
      },
      fallbackVideos: {
        main: "media/real/g3_breakfast_main.mp4?v=20261229a"
      },
      stages: [
        { frac: 0.0346, num: "01", en: "Grasp toast slice 1 from rack (left arm)", zh: "左臂从烤架夹取第 1 片吐司" },
        { frac: 0.1921, num: "02", en: "Insert slice 1 into narrow toaster slot", zh: "对准烤面包机窄槽插入第 1 片" },
        { frac: 0.4172, num: "03", en: "Pick & insert toast slice 2", zh: "夹取并插入第 2 片吐司" },
        { frac: 0.6569, num: "04", en: "Press toaster heating lever", zh: "按压烤面包机加热拨杆" },
        { frac: 0.7774, num: "05", en: "Grasp juice pitcher handle (right arm)", zh: "右臂定位并握持橙汁壶把手" },
        { frac: 0.8344, num: "06", en: "Controlled pour into narrow glass", zh: "受控倾倒橙汁入杯并归位水壶" },
        { frac: 0.9134, num: "07", en: "Retrieve & plate toast slice 1 (left arm)", zh: "左臂取出第 1 片烤吐司盛盘" },
        { frac: 0.9649, num: "08", en: "Stack slice 2 onto plate · finish()", zh: "叠放第 2 片吐司并完成退出终检" }
      ]
    },
    {
      id: "g3_rice",
      layout: "g3",
      tabLabel: { en: "Galbot G3 · Cooking Rice", zh: "Galbot G3 · 煮米饭 (透明器皿)" },
      platform: {
        en: "GALBOT G3 · WHEELED HUMANOID",
        zh: "GALBOT G3 · 轮式双臂人形"
      },
      title: { en: "Cooking Rice (Translucent Vessels)", zh: "透明器皿量米煮饭 (Cooking Rice)" },
      prompt: {
        en: "\"Open the rice cooker lid, scoop one measuring cup of raw rice from the glass bowl into the inner pot, return the cup, and latch the lid.\"",
        zh: "“按开电饭煲盖，用透明玻璃碗里的量杯舀一平杯生米倒入内胆，放回量杯并合盖锁紧。”"
      },
      desc: {
        en: "Commercial RGB-D sensors often drop out on transparent glassware. Using multi-view RGB ray triangulation in the persistent Python workspace, G3 locates the translucent cup inside the glass bowl, pops the spring latch, scoops raw rice into the dark inner pot, and latches the lid shut.",
        zh: "普通 RGB-D 深度相机在透明玻璃碗和半透明量杯上容易出现深度空洞。依靠持久化 Python 工作区里的多视角 RGB 射线三角化，右臂按开弹簧盖扣，左臂定位碗内量杯完成舀米、翻腕倒米和归位合盖。"
      },
      videos: {
        main: "media/real_uncut/g3_rice_main.mp4?v=20261229af"
      },
      fallbackVideos: {
        main: "media/real/g3_rice_main.mp4?v=20261229a"
      },
      stages: [
        { frac: 0.0392, num: "01", en: "Press latch & pop spring-loaded lid (right arm)", zh: "右臂按压卡扣弹开电饭煲盖" },
        { frac: 0.2296, num: "02", en: "Triangulate translucent cup & scoop raw rice", zh: "纯 RGB 三角化定位半透明量杯舀取生米" },
        { frac: 0.7090, num: "03", en: "Pour raw rice into black inner pot", zh: "翻腕将生米倒入电饭煲黑色内胆" },
        { frac: 0.9113, num: "04", en: "Return cup & latch cooker lid shut", zh: "归位量杯并由右臂合盖锁扣到位" }
      ]
    },
    {
      id: "arx_plug",
      layout: "arx",
      tabLabel: { en: "ARX-X5 · plug_in_charger", zh: "ARX-X5 · 插充电器 (主动腕视)" },
      platform: {
        en: "DUAL-ARM ARX-X5 · REAL-WORLD TRANSFER",
        zh: "ARX-X5 双臂工作站 · 真机零样本迁移"
      },
      title: { en: "plug_in_charger (Active Wrist Servoing)", zh: "plug_in_charger（涌现式左腕主动近景伺服）" },
      prompt: {
        en: "\"Pick up the white charger adapter and plug its two prongs firmly into an open socket on the power strip.\"",
        zh: "“拾取桌面上的白色充电头，将双插脚对准插线板空位并垂直按压插紧。”"
      },
      desc: {
        en: "With no task-specific skills, the planner grasps the charger with the right arm and parks the idle left wrist beside the power strip as an active close-up camera. That gives a clear view of the two prongs under overhead occlusion so the right arm can align and press the adapter flush.",
        zh: "在没有预设任务技能的情况下，规划器让右臂抓取充电头，并自主把空闲的左腕移到插线板旁充当近景相机。这样就能绕开顶视遮挡，看清毫米级双插脚位置并垂直插紧。"
      },
      videos: {
        high: "media/real_uncut/arx_plug_high.mp4?v=20261230g",
        left: "media/real_uncut/arx_plug_left.mp4?v=20261230g",
        right: "media/real_uncut/arx_plug_right.mp4?v=20261230g"
      },
      fallbackVideos: {
        high: "media/real/arx_plug_high.mp4",
        left: "media/real/arx_plug_left.mp4",
        right: "media/real/arx_plug_right.mp4"
      },
      stages: [
        { frac: 0.0606, num: "01", en: "Dual-wrist scan & right-arm charger grasp", zh: "双腕扫描工作区，右臂抓取充电头" },
        { frac: 0.4613, num: "02", en: "Park idle left wrist beside power strip", zh: "调度空闲左腕驻停插线板旁建立近景视角" },
        { frac: 0.8794, num: "03", en: "Align prongs via left-wrist close-up feedback", zh: "基于左腕近景图像对齐毫米级双插脚" },
        { frac: 0.9487, num: "04", en: "Seat adapter flush & verify exit", zh: "垂直按压平齐入座并完成退出终检" }
      ]
    },
    {
      id: "arx_key",
      layout: "arx",
      tabLabel: { en: "ARX-X5 · insert_key", zh: "ARX-X5 · 双臂换手插钥匙" },
      platform: {
        en: "DUAL-ARM ARX-X5 · REAL-WORLD TRANSFER",
        zh: "ARX-X5 双臂工作站 · 真机零样本迁移"
      },
      title: { en: "insert_key (Mid-Air Bimanual Handover)", zh: "insert_key（无脚本空中双臂换手插锁）" },
      prompt: {
        en: "\"Pick up the flat key on the table and insert it vertically into the keyhole on top of the circular lock.\"",
        zh: "“拾取平放在桌面上的钥匙，将其竖直插入圆形锁座顶部的锁孔中。”"
      },
      desc: {
        en: "Wrist joint limits prevent a single arm from rotating a flat tabletop key 90° into a vertical keyhole. Local IK checks guide the planner to write an unscripted mid-air handover: lifting with the right gripper, re-grasping vertically with the left, and inserting the key into the lock.",
        zh: "受单臂腕部限位限制，平放的钥匙无法单手直接翻转 90° 对准竖直锁孔。本地 IK 检查引导规划器自主写出空中换手逻辑：右臂拾取抬升，左臂竖直重抓接力，再推入锁孔。"
      },
      videos: {
        high: "media/real_uncut/arx_key_high.mp4?v=20261230g",
        left: "media/real_uncut/arx_key_left.mp4?v=20261230g",
        right: "media/real_uncut/arx_key_right.mp4?v=20261230g"
      },
      fallbackVideos: {
        high: "media/real/arx_key_high.mp4",
        left: "media/real/arx_key_left.mp4",
        right: "media/real/arx_key_right.mp4"
      },
      stages: [
        { frac: 0.1196, num: "01", en: "Localize circular lock & flat tabletop key", zh: "三维定位圆形锁座与桌面平放钥匙" },
        { frac: 0.2721, num: "02", en: "Right gripper picks & lifts flat key", zh: "右臂夹爪拾取钥匙并抬升至交接区" },
        { frac: 0.4772, num: "03", en: "Mid-air handover re-orients blade vertically", zh: "空中右传左双臂换手，完成刀刃竖直重整" },
        { frac: 0.9040, num: "04", en: "Left gripper seats key into keyhole", zh: "左臂对准圆形锁孔完成垂直插装" }
      ]
    },
    {
      id: "arx_egg",
      layout: "arx",
      tabLabel: { en: "ARX-X5 · fill_egg_holder", zh: "ARX-X5 · 易碎鸡蛋装托 (4/4)" },
      platform: {
        en: "DUAL-ARM ARX-X5 · REAL-WORLD TRANSFER",
        zh: "ARX-X5 双臂工作站 · 真机零样本迁移"
      },
      title: { en: "fill_egg_holder (4/4 Fragile Eggs)", zh: "fill_egg_holder（4/4 枚易碎鸡蛋连续装托）" },
      prompt: {
        en: "\"Transfer all four fragile eggs from the woven basket into the four slots of the egg holder without cracking or dropping any.\"",
        zh: "“将藤编篮内的 4 枚真实鸡蛋逐一平稳放入蛋托的四个槽位中，全程保持完好无损。”"
      },
      desc: {
        en: "Tracking occupied tray slots across turns in persistent Python variables, the agent sequentially picks all four fragile eggs from the basket, re-orients each upright in transit, and seats 4/4 intact without cracking or dropping.",
        zh: "利用持久化 Python 变量跨轮次维护已占蛋托槽位列表，智能体依次从藤编篮柔顺夹取 4 枚易碎鸡蛋，途中翻腕调姿，将 4/4 枚鸡蛋完好落位入托。"
      },
      videos: {
        high: "media/real_uncut/arx_egg_high.mp4?v=20261230g",
        left: "media/real_uncut/arx_egg_left.mp4?v=20261230g",
        right: "media/real_uncut/arx_egg_right.mp4?v=20261230g"
      },
      fallbackVideos: {
        high: "media/real/arx_egg_high.mp4",
        left: "media/real/arx_egg_left.mp4",
        right: "media/real/arx_egg_right.mp4"
      },
      stages: [
        { frac: 0.0429, num: "01", en: "Localize 4 eggs in basket & tray slots", zh: "定位藤编篮内 4 枚鸡蛋与蛋托空槽" },
        { frac: 0.3291, num: "02", en: "Compliant grasp & upright transit (eggs 1–2)", zh: "柔顺夹持与竖直调姿装入前 2 枚鸡蛋" },
        { frac: 0.6502, num: "03", en: "Persistent slot tracking across turns (egg 3)", zh: "跨轮次持久化追踪已占槽位装入第 3 枚" },
        { frac: 0.8925, num: "04", en: "Place 4th egg · all 4/4 seated intact", zh: "第 4 枚鸡蛋平稳入托（4/4 完好落位）" }
      ]
    }
  ],

  simVideos: [
    { file: "sim_precision_insert_key_ep0.mp4", labelEn: "insert_key · Tight-Fit", labelZh: "insert_key · 紧配插锁" },
    { file: "sim_active_plug_in_charger_ep0.mp4", labelEn: "plug_in_charger · Active Wrist", labelZh: "plug_in_charger · 主动腕视" },
    { file: "sim_precision_deposit_coin_ep0.mp4", labelEn: "deposit_coin · Sub-cm Slot", labelZh: "deposit_coin · 亚厘米投币" },
    { file: "sim_precision_insert_tubes.mp4", labelEn: "insert_tubes · Dual-Tube", labelZh: "insert_tubes · 双试管插装" },
    { file: "sim_bimanual_fold_clothes.mp4", labelEn: "fold_clothes · Deformable", labelZh: "fold_clothes · 柔体折衣" },
    { file: "sim_active_pour_balls_ep0.mp4", labelEn: "pour_balls_into_vase · Pour", labelZh: "pour_balls_into_vase · 受控倾倒" }
  ]
};
