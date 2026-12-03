export const HEX_R = 2.02;
export const HEX_SPACING = 2.34;

/**
 * 台灣食品股上・中・下游 18 座 3D 六角浮島資料庫
 * 空間地理配置（西 ➔ 東）：
 *   q = -2      ：上游大宗原料（黃小玉進口、黃豆壓榨、油脂麵粉）
 *   q = -1 ~ 0  ：中游加工（飼料養殖一條龍、烘焙油脂、飲料包材、果汁原料）
 *   q = 1       ：下游品牌（綜合食品、休閒零食、營養保健、飲料乳品、生技）
 *   q = 2       ：零售通路與餐飲（7-ELEVEN 統一超、全聯／連鎖餐飲）
 */
export const ISLANDS = [
  // ======================== 1. 上游原料（q ≈ -2） ========================
  {
    id: 'grain_port',
    num: '01',
    ticker: 'CBOT 期貨',
    name: '黃小玉大宗原料港',
    subtitle: 'SOYBEAN · WHEAT · CORN IMPORT',
    district: '上游源頭・國際期貨與海運',
    category: '上游原料',
    landmark: 'port_silo',
    q: -2,
    r: 0,
    accentColor: '#d99a2b',
    deckColor: '#efe4cc',
    metrics: '影響關鍵：CBOT 黃小玉報價 ＋ 美元兌台幣匯率',
    transit: '利多情境：黃小玉下跌或新台幣升值 ➔ 下游進口採購成本驟降、毛利率擴張',
    summary: '台灣農工糧食高度仰賴進口，「黃小玉」（黃豆、小麥、玉米）是整個食品產業鏈的成本總開關。國際天候、南美產量、海運費與台幣匯率直接牽動中下游毛利循環。',
    items: [
      { title: '黃豆 (Soybean)', tag: '油脂＋豆粕', desc: '約 18% 壓榨為沙拉油、80% 製成高蛋白豆粕供應畜牧飼料。' },
      { title: '小麥 (Wheat)', tag: '麵粉源頭', desc: '磨製高/中/低筋麵粉，供應麵包烘焙、泡麵、餅乾與水餃麵食。' },
      { title: '玉米 (Corn)', tag: '飼料主糧', desc: '佔豬隻與白肉雞飼料配方 50% 以上，牽動肉價與畜牧廠獲利。' }
    ]
  },
  {
    id: 'ttiet',
    num: '02',
    ticker: '1232.TW',
    name: '大統益',
    subtitle: 'TTET UNION CORP · 1232',
    district: '上游壓榨・全台最大黃豆油廠',
    category: '上游原料',
    landmark: 'oil_refinery',
    q: -2,
    r: 1,
    accentColor: '#d48b28',
    deckColor: '#efe7d2',
    metrics: '毛利率 ~13%｜ROE >22%｜高配息定存防禦股',
    transit: '股權結構：統一(38%)、泰華油脂(20%)、大成(9%) 共同合資，出貨穩定護城河極深',
    summary: '台灣最大黃豆壓榨與精煉沙拉油龍頭（美食家沙拉油），單廠日壓榨產能稱霸全台，具備極高產能利用率與規模成本優勢，是食品股中著名的長青高息定存股。',
    items: [
      { title: '美食家商用沙拉油', tag: '市佔第一', desc: '全台餐飲、夜市與食品加工廠第一指名桶裝精煉植物油品牌。' },
      { title: '高蛋白黃豆粉／豆粕', tag: '飼料上游', desc: '榨油副產物全數直供大股東統一、大成等飼料廠，去化無虞。' },
      { title: '高現金配息與高 ROE', tag: '防禦標竿', desc: '資本支出低、現金流充沛，長年配息率高且獲利受景氣波動極小。' }
    ]
  },
  {
    id: 'lhic',
    num: '03',
    ticker: '1229.TW',
    name: '聯華投控',
    subtitle: 'LIEN HWA INDUSTRIAL · 1229',
    district: '上游麵粉・全台麵粉龍頭',
    category: '上游原料',
    landmark: 'flour_mill',
    q: -1,
    r: -1,
    accentColor: '#c98836',
    deckColor: '#f0e7d8',
    metrics: '毛利率 ~19%｜控股架構（麵粉＋工業氣體＋神通資科）',
    transit: '護城河：水手牌／駱駝牌麵粉稱霸烘焙界，並靠聯華氣體 (半導體特氣) 打造雙引擎',
    summary: '台灣最具歷史的麵粉龍頭（水手牌、駱駝牌），轉型投資控股後同時掌握食品麵粉、工業氣體（供應半導體廠）與神通資訊系統，兼具民生剛需與科技成長性。',
    items: [
      { title: '水手牌／駱駝牌麵粉', tag: '烘焙首選', desc: '台灣烘焙名店、連鎖麵包與食品大廠核心專用粉，市佔領先。' },
      { title: '聯華氣體（轉投資）', tag: '金雞母', desc: '與林德集團合資，穩健貢獻龐大工業與電子特氣業外收益。' },
      { title: '富岡自動化磨粉廠', tag: '規模優勢', desc: '高度自動化小麥儲倉與品管，精準調節進口小麥採購庫存。' }
    ]
  },
  {
    id: 'fwusow',
    num: '04',
    ticker: '1219.TW',
    name: '福壽實業',
    subtitle: 'FWUSOW INDUSTRY · 1219',
    district: '上游大宗・百年油脂飼料與寵物糧',
    category: '上游原料',
    landmark: 'farm_barn',
    q: -2,
    r: 2,
    accentColor: '#7a9e48',
    deckColor: '#e6ebd8',
    metrics: '毛利率 ~11%｜糧農循環經濟＋寵物食品高毛利成長',
    transit: '特色佈局：從大宗油脂／水產畜產飼料延伸至「喜樂寵宴」寵物食品與有機肥',
    summary: '逾百年歷史的糧農循環標竿企業，涵蓋黃豆芝麻油脂、家禽水產飼料、肉品電宰與洽富氣冷雞，近年積極切入高毛利寵物食品與生技農業資材。',
    items: [
      { title: '洽富氣冷雞（品牌肉品）', tag: '差異化升級', desc: '斥資引進歐規氣冷式電宰技術，鎖住雞肉鮮甜並切入量販超市。' },
      { title: '喜樂寵宴／博士巧思', tag: '毛孩經濟', desc: '搶攻少子化高毛利寵物乾糧與鮮食市場，優化傳統飼料毛利結構。' },
      { title: '百年芝麻油與有機資材', tag: '循環農業', desc: '將農業副產物轉化為有機肥料，貫徹 ESG 永續糧農鏈。' }
    ]
  },

  // ======================== 2. 中游加工（q ≈ -1 ~ 0） ========================
  {
    id: 'greatwall',
    num: '05',
    ticker: '1210.TW',
    name: '大成集團',
    subtitle: 'GREAT WALL ENTERPRISE · 1210',
    district: '中游一條龍・飼料肉品霸主',
    category: '中游加工',
    landmark: 'agri_complex',
    q: -1,
    r: 0,
    accentColor: '#db6a41',
    deckColor: '#f1e4d6',
    metrics: '毛利率 ~14%｜全台白肉雞市佔第一（>25%）',
    transit: '垂直一條龍：飼料 ➔ 契作養殖 ➔ 電宰 ➔ 加工食品（雞塊/水餃）➔ 商場餐飲',
    summary: '台灣農畜牧與食品加工龍頭，建構完整的「飼料→育種→養殖→電宰→加工→品牌蛋/餐飲」一條龍體系，並跨足中國與東南亞飼料水產市場，抗原料波動能力極強。',
    items: [
      { title: '馬稠後大型食品加工廠', tag: '高毛利引擎', desc: '生產酥炸雞排、冷凍熟食、植物肉 (NEO Foods)，直供連鎖速食與超商。' },
      { title: '昭成蛋品（可生食級雞蛋）', tag: '品牌升級', desc: '攜手日本昭和產業導入高標準洗選蛋，擺脫大宗蛋價劇烈波動。' },
      { title: '中越水產與畜牧飼料', tag: '海外成長', desc: '深耕台灣、中國、越南飼料市場，規模採購黃小玉具顯著成本優勢。' }
    ]
  },
  {
    id: 'charoen',
    num: '06',
    ticker: '1215.TW',
    name: '台灣卜蜂',
    subtitle: 'CHAROEN POKPHAND · 1215',
    district: '中游加工・肉品與即食調理大廠',
    category: '中游加工',
    landmark: 'cold_plant',
    q: -1,
    r: 1,
    accentColor: '#cf5e3a',
    deckColor: '#f0e2d6',
    metrics: '毛利率 ~16%｜ROE ~20%｜高股息食品績優生',
    transit: '獲利核心：雲林 AI 自動化飼料廠＋高毛利即食雞胸肉／雞塊／蛋品加工',
    summary: '隸屬泰國正大集團，台灣最會賺錢的肉品與加工食品資優生。持續提高「即食調理食品（健身雞胸肉、雞塊、豬排）」佔比，讓獲利結構從景氣循環升級為穩健消費成長。',
    items: [
      { title: '即食舒肥雞胸肉與炸雞', tag: '健身與超商爆品', desc: '切入健身高蛋白與外食族剛需，高附加價值推升整體毛利率。' },
      { title: 'AI 無人自動化飼料廠', tag: '降本增效', desc: '雲林科技廠大幅節省人力與能耗，拉開與傳統飼料同業的獲利差距。' },
      { title: '桃園北區大型分切廠', tag: '冷鏈擴張', desc: '強化生鮮豬肉與雞肉分切直配，深化量販與超商鮮食供應鏈。' }
    ]
  },
  {
    id: 'namchow',
    num: '07',
    ticker: '1702.TW',
    name: '南僑投控',
    subtitle: 'NAMCHOW HOLDINGS · 1702',
    district: '中游烘焙・油脂、冷凍麵糰與冰品',
    category: '中游加工',
    landmark: 'bakery_castle',
    q: 0,
    r: -1,
    accentColor: '#d97c38',
    deckColor: '#f3e7d5',
    metrics: '毛利率 ~29%｜兩岸烘焙油脂龍頭＋皇家可口（杜老爺）',
    transit: '產品橫跨：B2B 烘焙專用油脂、冷凍麵糰、急凍熟麵、杜老爺冰淇淋與點水樓餐飲',
    summary: '以肥皂起家卻稱霸兩岸「烘焙油脂」市場的隱藏冠軍！子公司南僑食品於上海 A 股上市，台灣則握有杜老爺冰淇淋、讚岐急凍熟麵與泰國米果出口歐美三大引擎。',
    items: [
      { title: '兩岸烘焙專用油脂', tag: 'B2B 護城河', desc: '供應連鎖麵包店、飯店與餅乾廠客製化奶油與起酥油，客戶黏著度高。' },
      { title: '皇家可口（杜老爺冰品）', tag: '夏季高毛利', desc: '台灣冰品市佔霸主，並為各大超商霜淇淋與知名品牌聯名代工。' },
      { title: '泰國南僑嬰兒米果', tag: '外銷成長', desc: '泰國廠擴建產線直攻歐美健康零食與米餅市場，分散單一區域風險。' }
    ]
  },
  {
    id: 'honchuan',
    num: '08',
    ticker: '9939.TW',
    name: '宏全國際',
    subtitle: 'TAIWAN HON CHUAN · 9939',
    district: '中游包材・亞洲飲料包材代工霸主',
    category: '中游加工',
    landmark: 'bottling_tower',
    q: 0,
    r: 0,
    accentColor: '#3a9ea5',
    deckColor: '#dfecec',
    metrics: '毛利率 ~22%｜In-House 駐廠模式鎖定大廠長約',
    transit: '神級商模：直接把產線蓋在統一、可口可樂、黑松廠內，省運費且客戶幾乎無法換廠',
    summary: '台灣飲料包材無可撼動的王者！生產 PET 瓶胚、防漏塑蓋、收縮標籤並提供無菌飲料充填代工，橫跨台灣、中國、東南亞與非洲，是氣溫升高與手搖/瓶裝飲料成長最大贏家。',
    items: [
      { title: 'In-House 駐廠合作模式', tag: '超強護城河', desc: '直接在飲料品牌商廠區內建置瓶胚與充填線，簽訂 5~10 年長期保底合約。' },
      { title: '東南亞與印尼高成長基地', tag: '海外雙引擎', desc: '印尼、泰國、越南人口紅利加上終年高溫，飲料包材需求連年雙位數成長。' },
      { title: '無菌冷充填代工線', tag: '高階製程', desc: '保留茶飲與乳飲原味且不需防腐劑，搶攻高單價無糖茶飲代工浪潮。' }
    ]
  },
  {
    id: 'tehmags',
    num: '09',
    ticker: '1264.TW',
    name: '德麥食品',
    subtitle: 'TEHMAG FOODS · 1264',
    district: '中游原料通路・烘焙材料界好市多',
    category: '中游加工',
    landmark: 'bakery_hub',
    q: 0,
    r: 1,
    accentColor: '#b96d40',
    deckColor: '#f1e5d8',
    metrics: '毛利率 ~33%｜ROE >25%｜烘焙原物料高息資優生',
    transit: '獨特優勢：代理全球頂級奶油（法國萊思克）、麵粉（日本製粉）並提供配方技術教學',
    summary: '台灣烘焙原物料通路霸主，服務全台逾萬家麵包店、咖啡廳、飯店與手搖飲店。不只是買賣進口原料，更派駐專業烘焙技師協助客戶開發爆款甜點，毛利與 ROE 傲視食品股。',
    items: [
      { title: '頂級進口奶油與乳製品代理', tag: '獨家品牌力', desc: '手握法國萊思克 AOP 發酵奶油、愛樂薇鮮奶油等一線烘焙指定品牌。' },
      { title: '烘焙技術服務團隊', tag: '高黏著壁壘', desc: '提供客戶新品食譜與製程培訓，把單純原料買賣升級為高毛利顧問服務。' },
      { title: '台灣＋中國＋馬來西亞三地佈局', tag: '穩定複利', desc: '資產輕、現金流強，EPS 長年穩居食品股前段班並大方配息。' }
    ]
  },
  {
    id: 'sunjuice',
    num: '10',
    ticker: '1256.TW',
    name: '鮮活果汁-KY',
    subtitle: 'SUNJUICE HOLDINGS · 1256',
    district: '中游飲品原料・新茶飲果粒霸主',
    category: '中游加工',
    landmark: 'juice_plant',
    q: -1,
    r: 2,
    accentColor: '#e07a38',
    deckColor: '#f5e6d3',
    metrics: '毛利率 ~28%｜新茶飲手搖供應鏈核心原料廠',
    transit: '主力供應：濃縮果汁、晶球爆爆珠、果粒果醬，直供兩岸連鎖手搖飲與餐飲品牌',
    summary: '深耕連鎖新茶飲產業鏈的關鍵中游供應商，專精客製化果汁、果粒、糖漿與口感添加物（晶球、寒天），具備快速研發季節爆款飲品配方的能力。',
    items: [
      { title: '客製化鮮果醬與濃縮果汁', tag: '爆款推手', desc: '配合連鎖茶飲品牌每季推陳出新（楊枝甘露、葡萄芝士等），快速量產。' },
      { title: '晶球／爆爆珠口感添加物', tag: '高毛利品項', desc: '自動化產線製造多元咬感配料，毛利率顯著高於一般基礎糖漿。' },
      { title: '昆山／天津／廣東三大基地', tag: '冷鏈覆蓋', desc: '就近服務各大連鎖手搖飲總倉，縮短冷鏈配送距離與鮮度損耗。' }
    ]
  },

  // ======================== 3. 下游品牌（q ≈ 1） ========================
  {
    id: 'uni_president',
    num: '11',
    ticker: '1216.TW',
    name: '統一企業',
    subtitle: 'UNI-PRESIDENT ENTERPRISES · 1216',
    district: '下游帝國・台灣食品業巨無霸',
    category: '下游品牌',
    landmark: 'uni_hq',
    q: 1,
    r: 0,
    accentColor: '#e05336',
    deckColor: '#f5e4da',
    metrics: '毛利率 ~33%｜市值破 4,500 億｜上中下游全生態霸主',
    transit: '帝國版圖：上游大統益 ➔ 統一食品飲料 ➔ 統一中控 ➔ 統一超(7-11) ＋ 台灣家樂福',
    summary: '台灣食品業唯一橫跨「原物料、食品飲料、包材、物流到實體量販超商」的全產業鏈巨頭！旗下統一麵、麥香、純喫茶、瑞穗鮮乳市佔稱霸，加上併購台灣家樂福，構築無可匹敵的內需護城河。',
    items: [
      { title: '國民級品牌矩陣（泡麵／茶飲／乳品）', tag: '超強定價權', desc: '統一麵、來一客、麥香、茶裏王、瑞穗鮮乳具備極高市佔與穩定現金流。' },
      { title: '統一中控（中國飲料與速食）', tag: '中國成長引擎', desc: '湯達人、阿薩姆奶茶、冰紅茶在中國大陸年營收突破千億台幣。' },
      { title: '零售與物流版圖整合', tag: '垂直霸權', desc: '控股統一超 (45%) 並併購台灣家樂福，掌握全台灣最核心貨架資源。' }
    ]
  },
  {
    id: 'lianhwa_food',
    num: '12',
    ticker: '1231.TW',
    name: '聯華食品',
    subtitle: 'LIAN HWA FOODS · 1231',
    district: '下游零食與鮮食・超商鮮食代工王',
    category: '下游品牌',
    landmark: 'snack_factory',
    q: 1,
    r: -1,
    accentColor: '#e2683b',
    deckColor: '#f3e5d7',
    metrics: '毛利率 ~23%｜鮮食佔營收逾 50%｜長線穩健成長股',
    transit: '雙引擎驅動：可樂果/卡迪那/萬歲牌國民零食 ＋ 7-ELEVEN 鮮食最大核心代工廠',
    summary: '從經典休閒零食（可樂果、卡迪那、元本山海苔、萬歲牌堅果）成功進化為台灣「超商鮮食代工霸主」！隨著外食族依賴超商御飯糰、便當與沙拉，聯華食受惠鮮食長線剛需並持續擴廠。',
    items: [
      { title: '7-ELEVEN 鮮食核心代工', tag: '高頻剛性消費', desc: '涵蓋御飯糰、三明治、微波便當與義大利麵，隨超商展店與鮮食提價穩步擴張。' },
      { title: '萬歲牌堅果與健康零食', tag: '高毛利升級', desc: '卡位養生堅果市場，台灣包裝堅果市佔率居絕對領先地位。' },
      { title: '觀音與中港自動化新廠', tag: '產能擴張', desc: '導入高規格食安與自動化鮮食產線，支撐未來多年營收成長動能。' }
    ]
  },
  {
    id: 'sf_food',
    num: '13',
    ticker: '1227.TW',
    name: '佳格食品',
    subtitle: 'STANDARD FOODS · 1227',
    district: '下游營養保健・桂格與天地合補',
    category: '下游品牌',
    landmark: 'oat_tower',
    q: 1,
    r: 1,
    accentColor: '#4c945c',
    deckColor: '#e4eee2',
    metrics: '毛利率 ~24%｜台灣穀物營養與成人保健龍頭',
    transit: '品牌護城河：桂格燕麥／完膳營養素、得意的一天葵花油、天地合補雞精／四物飲',
    summary: '台灣家庭廚房與銀髮營養的領導品牌！憑藉「桂格」在燕麥片與成人營養液（完膳）的絕對市佔，直接受惠台灣邁入超高齡社會的長照與健康營養剛性支出。',
    items: [
      { title: '桂格燕麥片與穀物飲', tag: '市佔霸主', desc: '台灣即食燕麥與穀物奶第一品牌，消費者健康意識抬頭下的長期贏家。' },
      { title: '桂格完膳（成人營養品）', tag: '銀髮長照剛需', desc: '切入高齡化與術後營養補充藍海，高單價與高回購率支撐毛利。' },
      { title: '得意的一天食用油（兩岸）', tag: '家庭通路王者', desc: '小包裝品牌葵花油、橄欖油具品牌溢價，原料下跌時毛利彈性大。' }
    ]
  },
  {
    id: 'heysong',
    num: '14',
    ticker: '1234.TW',
    name: '黑松股份',
    subtitle: 'HEYSONG CORP · 1234',
    district: '下游飲料與酒品・百年國民汽水',
    category: '下游品牌',
    landmark: 'soda_bottle',
    q: 0,
    r: 2,
    accentColor: '#3f8c56',
    deckColor: '#e1ede2',
    metrics: '毛利率 ~27%｜飲料本業＋金門高粱酒代理＋微風資產',
    transit: '三大支柱：黑松沙士/茶花/FIN 補給飲料、58 度金門高粱總經銷、台北微風廣場土地收租',
    summary: '橫跨百年的台灣國民飲料品牌！除了黑松沙士、FIN、韋恩咖啡與茶花綠茶，更獨家掌握 58 度金門高粱酒台灣總經銷代理權，並坐擁台北市精華區土地租金收益，財務體質極度穩健。',
    items: [
      { title: '58 度金門高粱酒總經銷', tag: '穩定營收柱', desc: '高粱酒代理佔營收近四成，高單價且具備節慶送禮剛性需求。' },
      { title: '黑松沙士／FIN／茶花綠茶', tag: '夏季高毛利', desc: '品牌深植人心，積極推出無糖茶與機能保健品搶攻年輕客群。' },
      { title: '微風廣場土地資產收租', tag: '資產防禦', desc: '手握精華地段長期租約與低負債結構，提供紮實股息下檔保護。' }
    ]
  },
  {
    id: 'weichuan',
    num: '15',
    ticker: '1201.TW',
    name: '味全食品',
    subtitle: 'WEI CHUAN FOODS · 1201',
    district: '下游乳品飲料・林鳳營與每日 C',
    category: '下游品牌',
    landmark: 'milk_carton',
    q: 2,
    r: -1,
    accentColor: '#c94c4c',
    deckColor: '#f5e4e2',
    metrics: '毛利率 ~29%｜台灣冷藏鮮乳＋中國冷藏果汁雙線並進',
    transit: '核心強項：冷鏈物流配送體系（林鳳營鮮乳、貝納頌咖啡、每日 C 果汁）',
    summary: '台灣老牌綜合食品廠，核心競爭力在於深厚的「低溫冷藏食品」技術與兩岸冷鏈通路。除了台灣林鳳營鮮乳與調味品，中國大陸的每日 C 果汁與優酪乳更是主要獲利來源。',
    items: [
      { title: '林鳳營鮮乳與牧場契作', tag: '冷藏乳品', desc: '整合台灣酪農冷鏈收乳與自動化殺菌充填，穩居冷藏鮮乳主力品牌。' },
      { title: '中國每日 C 100% 果汁', tag: '高毛利冷鏈', desc: '中國一二線城市冷藏純果汁領導品牌，冷鏈門檻阻隔低價競爭者。' },
      { title: '貝納頌咖啡與萬丹乳飲', tag: '即飲商機', desc: '佈局超商冷藏咖啡與高蛋白乳品，拉升產品組合毛利率。' }
    ]
  },
  {
    id: 'biotech_food',
    num: '16',
    ticker: '1707 / 8436 / 7780',
    name: '保健生技食品群',
    subtitle: 'GRAPE KING · TCI · DAIREN',
    district: '下游高毛利・機能保健與益生菌',
    category: '下游品牌',
    landmark: 'biotech_dome',
    q: 1,
    r: 2,
    accentColor: '#5c8f68',
    deckColor: '#e2f0e6',
    metrics: '毛利率 45% ~ 80%｜食品產業鏈毛利最高皇冠',
    transit: '指標群像：葡萄王(1707 益生菌/葡眾)、大江(8436 全球保健 CDMO)、大研生醫(7780 魚油)',
    summary: '代表食品股向「預防醫學與大健康」升級的最高毛利板塊！擺脫傳統大宗原料微利競爭，透過專利菌株發酵、液態膠原飲品代工與 DTC 電商品牌，創造 50%~80% 的驚人毛利率。',
    items: [
      { title: '葡萄王 (1707) 益生菌與樟芝', tag: '毛利 ~80%', desc: '擁有自研菌株發酵庫、康貝兒益生菌與直銷金雞母葡眾，現金流充沛。' },
      { title: '大江生醫 (8436) 全球保健 CDMO', tag: '外銷歐美', desc: '為全球逾 60 國保健品牌代工膠原蛋白飲與機能果凍，歐美比重攀升。' },
      { title: '大研生醫 (7780) / 綠茵 (6846)', tag: '電商與專利原料', desc: '主打高濃度德國魚油 DTC 訂閱制，以及台灣自主研發保健機能原料。' }
    ]
  },

  // ======================== 4. 零售通路與餐飲（q = 2） ========================
  {
    id: 'president_chain',
    num: '17',
    ticker: '2912.TW',
    name: '統一超商 7-11',
    subtitle: 'PRESIDENT CHAIN STORE · 2912',
    district: '終端通路霸主・全台逾 7,000 店',
    category: '零售通路',
    landmark: 'seven_eleven',
    q: 2,
    r: 0,
    accentColor: '#2d8f8b',
    deckColor: '#dff0ee',
    metrics: '毛利率 ~34%｜全台超商市佔 >50%｜食品鏈最終變現終點',
    transit: '通路霸權：台灣 7-ELEVEN ＋ 菲律賓 7-11 ＋ 星巴克 ＋ 康是美 ＋ 黑貓宅急便',
    summary: '全台灣食品供應鏈最強大的「終端變現引擎」！透過逾 7,000 家 24 小時門市、CITY CAFE 現煮咖啡、聯華食鮮食與 OPENPOINT 會員生態，將上游所有食品廠的產品轉化為日進斗金的現金流。',
    items: [
      { title: 'CITY CAFE 與自有鮮食', tag: '高毛利核心', desc: '現煮咖啡年銷逾 3 億杯，搭配高毛利聯名鮮食拉高單店日均營收 (PSD)。' },
      { title: '菲律賓 7-ELEVEN 高速展店', tag: '海外成長', desc: '深耕菲律賓逾 4,000 店，享東南亞年輕人口紅利與外食成長紅利。' },
      { title: '黑貓宅急便與冷鏈物流網', tag: '最後一哩路', desc: '全台最綿密的低溫與常溫物流網絡，支撐全集團鮮食與電商配送。' }
    ]
  },
  {
    id: 'retail_dining',
    num: '18',
    ticker: '2727 / 2729 / 1268',
    name: '量販超市與餐飲通路',
    subtitle: 'PX MART · WOWPRIME · TTFB',
    district: '終端餐飲・超市量販與連鎖餐廳',
    category: '零售通路',
    landmark: 'dining_plaza',
    q: 2,
    r: 1,
    accentColor: '#3f84bd',
    deckColor: '#e2ecf5',
    metrics: '餐飲毛利率 45% ~ 55%｜內需消費景氣溫度計',
    transit: '終端群像：全聯福利中心（併大潤發）、王品(2727)、瓦城(2729)、漢來美食(1268)、八方雲集(2753)',
    summary: '食品產業鏈最貼近餐桌的終端出海口！量販超市掌握家庭生鮮與乾貨採買，而連鎖餐飲集團透過中央廚房標準化，直接向大成、卜蜂、大統益、德麥大量採購，將食材轉化為高毛利餐飲體驗。',
    items: [
      { title: '王品 (2727) / 瓦城 (2729)', tag: '連鎖餐飲霸主', desc: '透過多品牌矩陣與規模採購壓低食材成本，營收隨內需聚餐與展店創高。' },
      { title: '八方雲集 (2753) / 漢來美食 (1268)', tag: '中央廚房＋出海', desc: '八方雲集標準化鍋貼水餃成功進軍美國高單價市場；漢來稱霸高端自助餐。' },
      { title: '全聯 × 家樂福量販通路', tag: '家庭採買核心', desc: '掌握生鮮肉品、食用油、乳品與烘焙貨架，決定品牌食品商的終端能見度。' }
    ]
  },

  // ======================== 5. 觀光旅遊業（東岸延伸 q = 2 ~ 3） ========================
  {
    id: 'lion_travel',
    num: '19',
    ticker: '2731.TW',
    name: '雄獅旅遊',
    subtitle: 'LION TRAVEL SERVICE · 2731',
    district: '觀光旅遊・台灣旅行社龍頭',
    category: '觀光旅遊',
    landmark: 'travel_station',
    q: 3,
    r: -1,
    accentColor: '#8b5cf6',
    deckColor: '#ece6f8',
    metrics: '毛利率 ~15%｜台灣市佔第一旅行社｜鐵道＋郵輪＋出境遊',
    transit: '成長引擎：日本／歐洲長程高毛利團、鳴日號／藍皮解憂號鐵道觀光與歌詩達郵輪包船',
    summary: '台灣規模最大、數位化最深的生活旅遊集團！疫情後不僅稱霸出境團體旅遊（日本、歐洲線毛利高），更拿下台鐵「鳴日號、海風號、山嵐號」觀光列車經營權，把旅遊與在地餐飲深度結合。',
    items: [
      { title: '日本與歐洲高單價長程線', tag: '獲利主力', desc: '受惠日圓相對弱勢與國人長程深度遊剛需，客單價較疫前顯著提升。' },
      { title: '台灣軌道經濟（鳴日號／海風號）', tag: '獨家食旅體驗', desc: '攜手五星飯店打造「移動式米其林餐廳」，串聯鐵道與各地特色美食。' },
      { title: '國際郵輪母港包船', tag: '規模經濟', desc: '引進大型國際郵輪停靠基隆與高雄港，一次消化數千名高消費旅客。' }
    ]
  },
  {
    id: 'silks_hotel',
    num: '20',
    ticker: '2707.TW',
    name: '晶華國際酒店',
    subtitle: 'SILKS HOTEL GROUP · 2707',
    district: '觀光旅遊・五星級飯店股王',
    category: '觀光旅遊',
    landmark: 'luxury_hotel',
    q: 3,
    r: 0,
    accentColor: '#9b6bc9',
    deckColor: '#efe7f7',
    metrics: '毛利率 ~35%｜ROE >30%｜飯店＋餐飲＋麗晶精品三引擎',
    transit: '營收結構：餐飲佔比逾 55%（栢麗廳自助餐/年菜）、客房住房與地下室麗晶精品商場收租',
    summary: '台灣五星級飯店獲利王！旗下橫跨台北晶華、晶英酒店 (Silks Place)、捷絲旅 (Just Sleep) 與北投晶泉丰旅。高達一半以上營收來自餐飲與館外年菜，加上麗晶精品高毛利租金，體質最為穩健。',
    items: [
      { title: '栢麗廳自助餐與晶華美食到你家', tag: '餐飲印鈔機', desc: '全台人氣第一自助餐，並成功跨足冷凍年菜、牛肉麵與飯店伴手禮電商。' },
      { title: '麗晶精品（國際一線名牌）', tag: '高毛利收租', desc: '匯聚頂級珠寶與奢華品牌，創造超高坪效租金並吸引高資產商務客住房。' },
      { title: '晶英與晶泉丰旅度假版圖', tag: '輕資產擴張', desc: '以品牌授權與委託經營插旗台南、礁溪、太魯閣與北投溫泉一級戰區。' }
    ]
  },
  {
    id: 'resort_hotels',
    num: '21',
    ticker: '2748 / 2739 / 5704',
    name: '雲品・寒舍・老爺飯店群',
    subtitle: 'FDC · MY HUMBLE HOUSE · ROYAL',
    district: '觀光旅遊・溫泉度假與星級宴會',
    category: '觀光旅遊',
    landmark: 'resort_villa',
    q: 3,
    r: 1,
    accentColor: '#c95c78',
    deckColor: '#f7e6ec',
    metrics: '毛利率 ~32%~38%｜高端國旅度假＋委託經營宴會紅利',
    transit: '代表群像：雲品(2748 日月潭雲品/君品Collection)、寒舍(2739 喜來登/艾美)、老爺知(5704)',
    summary: '掌握台灣頂級溫泉度假與台北商務宴會市場的星級飯店聚落！雲品透過「君品 Collection」輕資產委託經營搶佔全台高端婚宴與古蹟餐飲；寒舍則受惠國際商務客回流推升平均房價 (ADR)。',
    items: [
      { title: '雲品國際 (2748) 君品 Collection', tag: '輕資產高 ROE', desc: '不砸重金買地蓋樓，靠頂級餐飲與婚宴管理團隊輸出，毛利與資本效率高。' },
      { title: '寒舍餐旅 (2739) 台北信義商務聚落', tag: '高房價受惠', desc: '台北喜來登、寒舍艾美與礁溪寒沐坐落核心區位，受惠展覽與商務客大增。' },
      { title: '知本老爺 (5704) / 夏都 (2722)', tag: '度假剛需', desc: '聚焦台東溫泉與墾丁沙灘獨家景觀，主打親子全包式「一泊二食」體驗。' }
    ]
  },
  {
    id: 'airlines_tw',
    num: '22',
    ticker: '2618 / 2610 / 6757',
    name: '航空雙雄與台灣虎航',
    subtitle: 'EVA AIR · CHINA AIRLINES · TIGERAIR',
    district: '觀光旅遊・國際航網與空廚餐食',
    category: '觀光旅遊',
    landmark: 'airport_tower',
    q: 2,
    r: 2,
    accentColor: '#4f6fd8',
    deckColor: '#e5ebfa',
    metrics: '台灣虎航毛利率 >30%｜客運旅遊剛需＋AI 伺服器航空貨運雙引擎',
    transit: '指標群像：長榮航(2618)、華航(2610)、台灣虎航(6757 日韓低成本航空王者)',
    summary: '全球觀光旅遊最上游的「空中運能動脈」！台灣虎航憑藉高密度的日本二三線城市航點成為高配息獲利黑馬；長榮航與華航則同時收割北美轉機高票價與 AI 伺服器急單空運費，油價回落更直接放大獲利。',
    items: [
      { title: '台灣虎航 (6757) 日韓航線王者', tag: '高毛利黑馬', desc: '全台唯一低成本航空，日本航點逾 20 個，載客率長年突破 85% 且高股息。' },
      { title: '長榮航 (2618) / 華航 (2610)', tag: '客貨雙引擎', desc: '掌握北美長程高利潤商務艙與台灣半導體／AI 伺服器急件空運，現金流強勁。' },
      { title: '長榮空廚／華膳空廚聯動', tag: '食旅跨界', desc: '每日供應數萬份機上餐食並跨足超商聯名鮮食與冷凍調理包，直連食品供應鏈。' }
    ]
  },
  {
    id: 'travel_agencies',
    num: '23',
    ticker: '2743 / 2745 / 5706',
    name: '山富・五福・鳳凰旅行社',
    subtitle: 'RICHMOND · LIFETOUR · PHOENIX',
    district: '觀光旅遊・日韓包機與郵輪專家',
    category: '觀光旅遊',
    landmark: 'cruise_pier',
    q: 3,
    r: 2,
    accentColor: '#7c5cbf',
    deckColor: '#ece7f7',
    metrics: '輕資產高週轉｜受惠寒暑假、企業獎勵旅遊與多港郵輪包船',
    transit: '三大特色：山富(2743 高雄/台中包機與歌詩達)、五福(2745 日本線強勁)、鳳凰(5706 歐洲長程與郵輪)',
    summary: '台灣出境觀光最具業績爆發力的上市櫃旅行社群！受惠台灣護照高免簽便利性與企業大型獎勵旅遊 (MICE) 強勁需求，透過包機切位與郵輪代理創造輕資產高 EPS 彈性。',
    items: [
      { title: '山富 (2743) 郵輪＋地方包機', tag: '高成長彈性', desc: '深耕中南部出發包機與國際郵輪航次，結合 AI 數位報價系統提升營運效率。' },
      { title: '五福 (2745) 日本線與東南亞強項', tag: '日旅專家', desc: '掌握龐大日本機位與飯店房源配額，受惠台人赴日旅遊人次連創新高。' },
      { title: '鳳凰 (5706) 歐洲長程與高配息', tag: '穩健長青', desc: '老牌歐美河輪與長程精緻團專家，財務保守穩健且長年維持高殖利率。' }
    ]
  },
  {
    id: 'theme_park',
    num: '24',
    ticker: '2705 / 5701 / 2712',
    name: '主題樂園與觀光伴手禮',
    subtitle: 'LEOFOO · JANFUSUN · FARGORY',
    district: '觀光旅遊・樂園體驗與觀光工廠',
    category: '觀光旅遊',
    landmark: 'ferris_park',
    q: 1,
    r: 3,
    accentColor: '#d45a7a',
    deckColor: '#f8e6ec',
    metrics: '親子體驗經濟＋食品觀光工廠＋機場伴手禮零售商機',
    transit: '代表群像：六福(2705 六福村/關西六福莊)、劍湖山(5701)、遠雄來(2712)、昇恆昌與食品觀光工廠',
    summary: '串聯「玩樂體驗」與「伴手禮食品消費」的歡樂端點！包含大型野生動物主題樂園、摩天輪度假村，以及各大食品股（聯華食、南僑、大成、郭元益）結合 DIY 體驗打造的觀光工廠伴手禮經濟。',
    items: [
      { title: '六福村與關西六福莊 (2705)', tag: '亞洲唯一生態旅宿', desc: '開窗看長頸鹿的稀缺親子體驗，搭配六福萬怡飯店與南港餐飲布局轉虧為盈。' },
      { title: '劍湖山 (5701) / 遠雄海洋公園 (2712)', tag: '經典地標樂園', desc: '指標摩天輪與東部海景樂園，結合跨年煙火與暑假旺季帶動周邊旅宿餐飲。' },
      { title: '食品觀光工廠與免稅伴手禮', tag: '食旅變現', desc: '透過免費試吃與 DIY 體驗直接向國內外旅客銷售鳳梨酥、堅果與保健禮盒。' }
    ]
  }
];

/**
 * 15 條跨島「上游 ➔ 中游 ➔ 下游 ➔ 通路」食品供應鏈動線
 */
export const FLOWS = [
  {
    id: 'F01',
    from: 'grain_port',
    to: 'ttiet',
    role: '穀物貨運師',
    resource: '進口黃豆',
    color: '#d99a2b',
    title: '國際黃豆壓榨主線',
    description: '自美南與巴西散裝輪進口黃豆，直進大統益全自動壓榨廠，轉化為全台餐飲界必備的沙拉油與高蛋白豆粕。'
  },
  {
    id: 'F02',
    from: 'grain_port',
    to: 'greatwall',
    role: '大宗採購官',
    resource: '飼料玉米',
    color: '#db6a41',
    title: '黃小玉 ➔ 飼料養殖核心線',
    description: '國際玉米與穀物直送大成飼料廠，當 CBOT 報價回落或台幣升值時，直接釋放大成飼料與肉品毛利空間。'
  },
  {
    id: 'F03',
    from: 'grain_port',
    to: 'lhic',
    role: '小麥檢驗員',
    resource: '硬紅春麥',
    color: '#c98836',
    title: '北美小麥磨粉專線',
    description: '嚴選美國與澳洲小麥送抵聯華富岡磨粉廠，研磨為全台烘焙名店指定的水手牌與駱駝牌專用麵粉。'
  },
  {
    id: 'F04',
    from: 'ttiet',
    to: 'charoen',
    role: '豆粕配送料車',
    resource: '高蛋白豆粕',
    color: '#cf5e3a',
    title: '豆粕回供農畜牧循環線',
    description: '大統益榨完沙拉油後的副產物高蛋白豆粕，無縫直供卜蜂與大成調配高效率白肉雞與豬隻飼料。'
  },
  {
    id: 'F05',
    from: 'ttiet',
    to: 'uni_president',
    role: '精煉油品車',
    resource: '精煉沙拉油',
    color: '#e05336',
    title: '大統益 ➔ 統一集團油品線',
    description: '統一企業為大統益最大股東，精煉植物油直供統一速食麵油炸與食品加工，發揮集團垂直整合效益。'
  },
  {
    id: 'F06',
    from: 'lhic',
    to: 'namchow',
    role: '麵粉直送員',
    resource: '高筋麵粉',
    color: '#d97c38',
    title: '麵粉 × 烘焙油脂黃金線',
    description: '聯華頂級麵粉結合南僑客製化烘焙油脂，成為全台冷凍麵糰、急凍熟麵與連鎖烘焙坊的幕後雙柱。'
  },
  {
    id: 'F07',
    from: 'namchow',
    to: 'tehmags',
    role: '烘焙技師',
    resource: '烘焙油脂與奶油',
    color: '#b96d40',
    title: '烘焙中游原料配銷網絡',
    description: '南僑烘焙油脂與德麥代理的進口乳品協同供應全台上萬家烘焙名店、星級飯店與甜點咖啡廳。'
  },
  {
    id: 'F08',
    from: 'honchuan',
    to: 'uni_president',
    role: 'In-House 工程師',
    resource: 'PET 瓶胚瓶蓋',
    color: '#3a9ea5',
    title: '宏全駐廠 ➔ 統一飲料包材線',
    description: '宏全直接於統一廠區內建置瓶胚與無菌冷充填線，麥香、茶裏王與純喫茶熱銷直接推升宏全產能利用率。'
  },
  {
    id: 'F09',
    from: 'honchuan',
    to: 'heysong',
    role: '包材品管員',
    resource: '防漏瓶蓋標籤',
    color: '#3f8c56',
    title: '飲料包材 ➔ 黑松汽水線',
    description: '高耐壓碳酸飲料瓶胚、防漏塑蓋與收縮膜標籤直送黑松廠，應對夏季酷暑飲料拉貨高峰。'
  },
  {
    id: 'F10',
    from: 'greatwall',
    to: 'retail_dining',
    role: '冷鏈肉品車',
    resource: '電宰白肉雞',
    color: '#e07a38',
    title: '大成一條龍 ➔ 連鎖餐飲直供',
    description: '從飼料養殖到電宰分切加工，大成與卜蜂將高品質白肉雞、豬排與雞塊直接送進王品、速食與量販超市。'
  },
  {
    id: 'F11',
    from: 'lianhwa_food',
    to: 'president_chain',
    role: '鮮食冷鏈專員',
    resource: '御飯糰與便當',
    color: '#e2683b',
    title: '聯華食 ➔ 7-11 每日鮮食動脈',
    description: '聯華食每日清晨以 4°C／18°C 專車將數十萬份御飯糰、便當與三明治直配全台 7-ELEVEN 門市，是獲利最穩健的長線動能。'
  },
  {
    id: 'F12',
    from: 'uni_president',
    to: 'president_chain',
    role: '黑貓物流師',
    resource: '茶飲泡麵整箱',
    color: '#2d8f8b',
    title: '統一集團終端貨架一條龍',
    description: '統一企業將泡麵、茶飲、烘焙麵包透過集團物流直鋪全台逾 7,000 家 7-ELEVEN 與家樂福，實現最高通路掌控力。'
  },
  {
    id: 'F13',
    from: 'weichuan',
    to: 'president_chain',
    role: '鮮乳冷藏車',
    resource: '林鳳營鮮乳',
    color: '#c94c4c',
    title: '低溫乳品 4°C 冷鏈快線',
    description: '味全林鳳營鮮乳、貝納頌咖啡與果汁透過精密低溫物流網每日新鮮上架超商與超市冷藏櫃。'
  },
  {
    id: 'F14',
    from: 'sf_food',
    to: 'retail_dining',
    role: '營養推廣師',
    resource: '桂格燕麥與油',
    color: '#4c945c',
    title: '營養穀物與銀髮保健配銷線',
    description: '佳格旗下桂格燕麥、完膳成人營養與得意的一天葵花油鋪貨全聯與量販超市，搶佔家庭與高齡長照預算。'
  },
  {
    id: 'F15',
    from: 'biotech_food',
    to: 'president_chain',
    role: '保健研發師',
    resource: '益生菌與魚油',
    color: '#5c8f68',
    title: '高毛利保健食品直通架位',
    description: '葡萄王、大研生醫與大江代工的機能飲品與益生菌進軍藥妝與超商健康專區，將食品毛利率拉升至 50%~80%。'
  },
  {
    id: 'F16',
    from: 'tehmags',
    to: 'silks_hotel',
    role: '五星採購主廚',
    resource: '頂級奶油與食材',
    color: '#9b6bc9',
    title: '頂級烘焙原料 ➔ 晶華自助餐線',
    description: '德麥代理的法國頂級奶油與大成精選肉品直供晶華栢麗廳與星級飯店廚房，將高階食材轉化為高客單餐飲體驗。'
  },
  {
    id: 'F17',
    from: 'lianhwa_food',
    to: 'airlines_tw',
    role: '空廚配餐師',
    resource: '機上餐盒與點心',
    color: '#4f6fd8',
    title: '鮮食零食 ➔ 航空空廚補給線',
    description: '聯華食堅果米果、南僑急凍熟麵與長榮／華膳空廚緊密合作，隨國際航班增班帶動機上餐飲與貴賓室點心需求。'
  },
  {
    id: 'F18',
    from: 'president_chain',
    to: 'lion_travel',
    role: '鐵道領隊',
    resource: '觀光列車輕食票券',
    color: '#8b5cf6',
    title: '7-11 通路 × 雄獅鐵道旅遊線',
    description: 'ibon 旅遊票券取票、車站門市咖啡補給與雄獅鳴日號／海風號觀光列車跨界串聯，打通國旅吃喝玩樂動線。'
  },
  {
    id: 'F19',
    from: 'airlines_tw',
    to: 'travel_agencies',
    role: '包機調度員',
    resource: '日韓機位與郵輪',
    color: '#7c5cbf',
    title: '航空運能 ➔ 旅行社包機出團線',
    description: '長榮航、華航與台灣虎航提供高密度日韓歐美機位，支撐雄獅、山富、五福與鳳凰旅行社旺季組團與郵輪包船。'
  },
  {
    id: 'F20',
    from: 'retail_dining',
    to: 'resort_hotels',
    role: '宴會企劃師',
    resource: '聯名餐飲與婚宴',
    color: '#c95c78',
    title: '餐飲品牌 ➔ 溫泉飯店宴會線',
    description: '高階餐飲集團與雲品 Collection、寒舍攜手合作館外宴會與一泊二食特色餐飲，放大觀光旅宿平均消費額。'
  },
  {
    id: 'F21',
    from: 'biotech_food',
    to: 'theme_park',
    role: '觀光導覽員',
    resource: '伴手禮與體驗盒',
    color: '#d45a7a',
    title: '保健食品 × 主題樂園伴手禮線',
    description: '食品觀光工廠、機場免稅店與六福村等主題樂園結合親子 DIY 與伴手禮零售，創造旅遊人潮的二次消費變現。'
  }
];

export const DAY_PRESETS = {
  dawn: {
    label: '清晨',
    zenith: '#6488b8',
    horizon: '#f7c59f',
    ground: '#e9c7b0',
    sunPos: [30, 12, 16],
    sunColor: '#ffbe82',
    sunIntensity: 1.45,
    hemiSky: '#ffd9b8',
    hemiGround: '#7e6d68',
    hemiIntensity: 0.95,
    waterColor: '#5c9aa8',
    nightFactor: 0.15
  },
  day: {
    label: '白天',
    zenith: '#7ab9d9',
    horizon: '#f7efe3',
    ground: '#e7d9cd',
    sunPos: [20, 28, 16],
    sunColor: '#fff5e4',
    sunIntensity: 2.15,
    hemiSky: '#fffaf0',
    hemiGround: '#8b7b70',
    hemiIntensity: 1.15,
    waterColor: '#5db1b6',
    nightFactor: 0.0
  },
  dusk: {
    label: '黃昏',
    zenith: '#464d7a',
    horizon: '#ee8b68',
    ground: '#9d6a64',
    sunPos: [-28, 10, 14],
    sunColor: '#ff8e5c',
    sunIntensity: 1.55,
    hemiSky: '#ff9d78',
    hemiGround: '#51414e',
    hemiIntensity: 0.85,
    waterColor: '#48798e',
    nightFactor: 0.45
  },
  night: {
    label: '夜晚',
    zenith: '#11192e',
    horizon: '#263455',
    ground: '#161c2c',
    sunPos: [-14, 20, -16],
    sunColor: '#9ab6ff',
    sunIntensity: 0.72,
    hemiSky: '#435a8a',
    hemiGround: '#1b2030',
    hemiIntensity: 0.58,
    waterColor: '#214559',
    nightFactor: 1.0
  }
};
