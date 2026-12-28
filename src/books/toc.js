/* 三本书的目录（按纸质书目录整理，p 为书内印刷页码，加载时加上偏移量得到 PDF 页码） */
window.BOOK_TOC = {
  book1: {
    offset: 4,
    note: '页码对应原书印刷页码，已自动换算到 PDF 页',
    chapters: [
      { t: '人物与家庭 · People and Relationships', p: 2, r: '2–5', children: [
        { t: 'People and Relationships 人物及其关系', p: 2 },
        { t: 'The Family 家庭', p: 3 },
        { t: 'The Human Body 人体', p: 4, r: '4–5' }
      ]},
      { t: '食物与餐饮 · Food', p: 6, r: '6–18', children: [
        { t: 'Vegetables 蔬菜', p: 6, r: '6–7' },
        { t: 'Fruits 水果、生果', p: 8, r: '8–9' },
        { t: 'Meat, Poultry, and Seafood 肉类、家禽及海产', p: 10, r: '10–11' },
        { t: 'Containers and Quantities 容器、器皿及份量', p: 12, r: '12–13' },
        { t: 'The Supermarket 超级市场', p: 14, r: '14–15' },
        { t: 'Family Restaurant and Cocktail Lounge 家庭式餐厅', p: 17 },
        { t: 'Restaurant Verbs 餐厅／酒楼用词（动词）', p: 17 },
        { t: 'Common Prepared Foods 家常食物', p: 18 }
      ]},
      { t: '服装与外貌 · Clothing', p: 19, r: '19–25', children: [
        { t: 'Outdoor Clothes 户外服装', p: 19 },
        { t: 'Everyday Clothes 日常服装', p: 20, r: '20–21' },
        { t: 'Underwear and Sleepwear 内衣及睡衣', p: 22 },
        { t: 'Jewellery and Cosmetics 珠宝及化妆品', p: 23 },
        { t: 'Describing Clothes 形容服装', p: 24 },
        { t: 'Caring for Clothes (Doing Laundry) 处理衣物', p: 25 }
      ]},
      { t: '天气与季节 · Weather', p: 26, r: '26–27', children: [
        { t: 'Describing the Weather 形容天气', p: 26 },
        { t: 'Seasonal Verbs 季节用词（动词）', p: 27 }
      ]},
      { t: '居住与房屋 · Housing', p: 28, r: '28–42', children: [
        { t: 'Places to Live 居住地方', p: 28 },
        { t: 'Houses 房屋', p: 29 },
        { t: 'The Living Room 客厅', p: 30 },
        { t: 'The Dining Room 饭厅', p: 31 },
        { t: 'The Kitchen 厨房', p: 32 },
        { t: 'Kitchen Verbs 厨房用词（动词）', p: 33 },
        { t: 'The Bedroom 睡房', p: 34 },
        { t: "The Baby's Room 婴儿房", p: 35 },
        { t: 'The Bathroom 浴室', p: 36 },
        { t: 'Utility Room 储藏家庭用具及供应品的房间', p: 37 },
        { t: 'A Workshop 工作间', p: 38, r: '38–39' },
        { t: 'Home Repair and Housing Problems 房屋修理和住房问题', p: 40, r: '40–41' },
        { t: 'Housework and Repair Verbs 家务及修理用词（动词）', p: 42 }
      ]},
      { t: '医疗与安全 · Health and Safety', p: 43, r: '43–47', children: [
        { t: 'Medical and Dental Care 医疗及牙齿保健', p: 43 },
        { t: 'Ailments and Injuries 疾病及损伤', p: 44 },
        { t: 'Treatments and Remedies 治疗及补救', p: 45 },
        { t: 'Rescue and Emergency Medical Care 拯救及紧急医疗护理', p: 46 },
        { t: 'Crime and Punishment 犯罪及惩罚', p: 47 }
      ]},
      { t: '城市与交通 · The City and Travel', p: 48, r: '48–58', children: [
        { t: 'The City 城市', p: 48, r: '48–49' },
        { t: 'Canada Post 加拿大邮政', p: 50 },
        { t: 'The Public Library 公立图书馆', p: 51 },
        { t: 'Modes of Transportation 交通方式、运输方式', p: 52 },
        { t: 'Highway Travel 高速公路行车', p: 53 },
        { t: 'Cars 汽车', p: 54, r: '54–55' },
        { t: 'Public Transportation 公共交通', p: 56, r: '56–57' },
        { t: 'Air Travel 航空旅行', p: 58 }
      ]},
      { t: '学校与自然 · School and Nature', p: 59, r: '59–77', children: [
        { t: 'A Classroom 班房', p: 59 },
        { t: 'School Verbs 学校用词（动词）', p: 60 },
        { t: 'Math 数学', p: 61 },
        { t: 'Plants and Trees 植物及树木', p: 62, r: '62–63' },
        { t: 'Simple Animals 低等动物', p: 64 },
        { t: 'Insects 昆虫', p: 65 },
        { t: 'Birds 雀鸟、鸟类', p: 66 },
        { t: 'Fish and Reptiles 鱼类及爬虫类', p: 67 },
        { t: 'Mammals I 哺乳类一', p: 68, r: '68–69' },
        { t: 'Mammals II 哺乳类二', p: 70, r: '70–71' },
        { t: 'Map of the World 世界地图', p: 72, r: '72–73' },
        { t: 'Map of Canada 加拿大地图', p: 74 },
        { t: 'Emblems of Canada and Canadian Currency 加拿大标记和加币', p: 75 },
        { t: 'Provincial Symbols 省份标记', p: 76, r: '76–77' }
      ]},
      { t: '政府、职业与社区 · Society', p: 78, r: '78–87', children: [
        { t: 'Government in Canada 加拿大政府', p: 78 },
        { t: 'The Universe 宇宙', p: 79 },
        { t: 'Energy 能源', p: 80 },
        { t: 'Farming and Ranching 农作及畜牧', p: 81 },
        { t: 'Construction 建筑', p: 82 },
        { t: 'An Office 写字楼、办公室', p: 83 },
        { t: 'Occupations I 职业一', p: 84 },
        { t: 'Occupations II 职业二', p: 85 },
        { t: 'Occupations III 职业三', p: 86 },
        { t: 'Neighborhood Parks 邻里公园', p: 87 }
      ]},
      { t: '运动与娱乐 · Sports and Arts', p: 88, r: '88–101', children: [
        { t: 'Outdoor Activities 户外活动', p: 88, r: '88–89' },
        { t: 'At the Beach 在海滨', p: 90, r: '90–91' },
        { t: 'Team Sports 球队运动', p: 92 },
        { t: 'Baseball and Hockey 棒球及冰上曲棍球', p: 93 },
        { t: 'Individual Sports 个人运动', p: 94 },
        { t: 'Fields and Courses 场地', p: 95 },
        { t: 'Sports Verbs 运动用词（动词）', p: 96, r: '96–97' },
        { t: 'Musical Instruments 乐器', p: 98 },
        { t: 'Music, Dance, and Theatre 音乐、舞蹈及剧院', p: 99 },
        { t: 'Electronics and Photography 电子及摄影器材', p: 100 },
        { t: 'Handcrafts 手工艺', p: 101 }
      ]},
      { t: '介词、附录与索引 · Reference', p: 102, r: '102–105', children: [
        { t: 'Prepositions of Description 形容用词（介词）', p: 102 },
        { t: 'Prepositions of Motion 动作动词（介词）', p: 103 },
        { t: 'Appendix 附录', p: 104 },
        { t: 'Index 索引', p: 105 }
      ]}
    ]
  },

  book2: {
    offset: 8,
    note: '按原书 Table of Contents 整理，点击条目直接跳到对应 PDF 页',
    chapters: [
      { t: '1. Everyday Language 日常语言', p: 2, r: '2–29', children: [
        { t: '1.1 Meeting and Greeting 见面与问候', p: 2, r: '2–3' },
        { t: '1.2 Personal Information 个人资讯', p: 4 },
        { t: '1.3 School 学校', p: 5 },
        { t: '1.4 A Classroom 教室', p: 6, r: '6–7' },
        { t: '1.5 Studying 学习', p: 8, r: '8–9' },
        { t: '1.6 Success in School 在学校取得成功', p: 10 },
        { t: '1.7 A Day at School 在学校的一天', p: 11 },
        { t: '1.8 Everyday Conversation 日常会话', p: 12 },
        { t: '1.9 Weather 天气', p: 13 },
        { t: '1.10 The Telephone 电话', p: 14, r: '14–15' },
        { t: '1.11 Numbers 数字', p: 16 },
        { t: '1.12 Measurements 度量单位', p: 17 },
        { t: '1.13 Time 时间', p: 18, r: '18–19' },
        { t: '1.14 The Calendar 日历', p: 20, r: '20–21' },
        { t: '1.15 Calendar Events 日历事件', p: 22 },
        { t: '1.16 Describing Things 描述物件', p: 23 },
        { t: '1.17 Colors 颜色', p: 24 },
        { t: '1.18 Prepositions 介系词', p: 25 },
        { t: '1.19 Money 金钱', p: 26 },
        { t: '1.20 Shopping 购物', p: 27 },
        { t: '1.21 Same and Different 相同和不同', p: 28, r: '28–29' }
      ]},
      { t: '2. People 人', p: 30, r: '30–45', children: [
        { t: '2.1 Adults and Children 成年人与儿童', p: 30, r: '30–31' },
        { t: '2.2 Describing People 描述人', p: 32 },
        { t: '2.3 Describing Hair 描述发型', p: 33 },
        { t: '2.4 Families 家庭', p: 34, r: '34–35' },
        { t: '2.5 Childcare and Parenting 幼教与保育', p: 36, r: '36–37' },
        { t: '2.6 Daily Routines 日常作息', p: 38, r: '38–39' },
        { t: '2.7 Life Events and Documents 生活事件与文件', p: 40, r: '40–41' },
        { t: '2.8 Feelings 感觉', p: 42, r: '42–43' },
        { t: '2.9 A Family Reunion 家庭聚餐', p: 44, r: '44–45' }
      ]},
      { t: '3. Housing 住宅', p: 46, r: '46–65', children: [
        { t: '3.1 The Home 住房', p: 46, r: '46–47' },
        { t: '3.2 Finding a Home 找房子', p: 48, r: '48–49' },
        { t: '3.3 Apartments 公寓', p: 50, r: '50–51' },
        { t: '3.4 Different Places to Live 不同的居所', p: 52 },
        { t: '3.5 A House and Yard 房屋与庭院', p: 53 },
        { t: '3.6 A Kitchen 厨房', p: 54 },
        { t: '3.7 A Living Area 用餐区', p: 55 },
        { t: '3.8 A Dining Room 起居室', p: 56 },
        { t: '3.9 A Bathroom 浴室', p: 57 },
        { t: '3.10 A Bedroom 卧室', p: 58 },
        { t: "3.11 The Kids' Bedroom 孩子的睡房", p: 59 },
        { t: '3.12 Housework 家居工作', p: 60 },
        { t: '3.13 Cleaning Supplies 清洁用品', p: 61 },
        { t: '3.14 Household Problems and Repairs 住屋问题和修理', p: 62, r: '62–63' },
        { t: '3.15 The Tenant Meeting 房客会议', p: 64, r: '64–65' }
      ]},
      { t: '4. Food 食物', p: 66, r: '66–85', children: [
        { t: '4.1 Back from the Market 从市场回来', p: 66, r: '66–67' },
        { t: '4.2 Fruit 水果', p: 68 },
        { t: '4.3 Vegetables 蔬菜', p: 69 },
        { t: '4.4 Meat and Poultry 肉类和家禽类', p: 70 },
        { t: '4.5 Seafood 海鲜和熟食品', p: 71 },
        { t: '4.6 A Grocery Store 杂货店', p: 72, r: '72–73' },
        { t: '4.7 Containers and Packaging 容器和包装', p: 74 },
        { t: '4.8 Weights and Measurements 重量及度量单位', p: 75 },
        { t: '4.9 Food Preparation and Safety 食物准备与安全', p: 76, r: '76–77' },
        { t: '4.10 Kitchen Utensils 厨房用具', p: 78 },
        { t: '4.11 A Fast Food Restaurant 速食餐厅', p: 79 },
        { t: '4.12 A Coffee Shop Menu 咖啡店菜单', p: 80, r: '80–81' },
        { t: '4.13 A Restaurant 餐厅', p: 82, r: '82–83' },
        { t: "4.14 The Farmers' Market 农夫市场", p: 84, r: '84–85' }
      ]},
      { t: '5. Clothing 衣服', p: 86, r: '86–103', children: [
        { t: '5.1 Everyday Clothes 日常穿衣', p: 86, r: '86–87' },
        { t: '5.2 Casual, Work, and Formal Clothes 休闲、工作和正式服装', p: 88, r: '88–90' },
        { t: '5.3 Seasonal Clothing 季节性服装', p: 91 },
        { t: '5.4 Underwear and Sleepwear 内衣和睡衣', p: 91 },
        { t: '5.5 Workplace Clothing 工作服装', p: 92, r: '92–93' },
        { t: '5.6 Shoes and Accessories 鞋子和配件', p: 94, r: '94–95' },
        { t: '5.7 Describing Clothes 描述衣服', p: 96, r: '96–97' },
        { t: '5.8 Making Clothes 做衣服', p: 98, r: '98–99' },
        { t: '5.9 Making Alterations 服装修改', p: 100 },
        { t: '5.10 Doing the Laundry 洗衣服', p: 101 },
        { t: '5.11 A Garage Sale 车库拍卖', p: 102, r: '102–103' }
      ]},
      { t: '6. Health 健康', p: 104, r: '104–125', children: [
        { t: '6.1 The Body 身体', p: 104, r: '104–105' },
        { t: '6.2 Inside and Outside the Body 身体内外', p: 106, r: '106–107' },
        { t: '6.3 Personal Hygiene 个人卫生', p: 108, r: '108–109' },
        { t: '6.4 Symptoms and Injuries 症状和受伤', p: 110 },
        { t: '6.5 Medical Care 医疗护理', p: 111 },
        { t: '6.6 Illnesses and Medical Conditions 疾病和医疗状况', p: 112, r: '112–113' },
        { t: '6.7 A Pharmacy 药房', p: 114, r: '114–115' },
        { t: '6.8 Taking Care of Your Health 保健您的健康', p: 116, r: '116–117' },
        { t: '6.9 Medical Emergencies 紧急医疗状况', p: 118 },
        { t: '6.10 First Aid 急救', p: 119 },
        { t: '6.11 Dental Care 牙科保健', p: 120 },
        { t: '6.12 Health Insurance 医疗保险', p: 121 },
        { t: '6.13 A Hospital 医院', p: 122, r: '122–123' },
        { t: '6.14 A Health Fair 健康日活动', p: 124, r: '124–125' }
      ]},
      { t: '7. Community 社区', p: 126, r: '126–153', children: [
        { t: '7.1 Downtown 市中心', p: 126, r: '126–127' },
        { t: '7.2 City Streets 市街道', p: 128, r: '128–129' },
        { t: '7.3 An Intersection 路口', p: 130, r: '130–131' },
        { t: '7.4 A Mall 购物中心', p: 132, r: '132–133' },
        { t: '7.5 The Bank 银行', p: 134 },
        { t: '7.6 The Library 图书馆', p: 135 },
        { t: '7.7 The Post Office 邮局', p: 136, r: '136–137' },
        { t: '7.8 Department of Motor Vehicles (DMV) 机动车辆管理局', p: 138, r: '138–139' },
        { t: '7.9 Government and Military Service 政府和军队', p: 140, r: '140–141' },
        { t: '7.10 Civic Engagement 公民参与', p: 142, r: '142–143' },
        { t: '7.11 The Legal System 法律制度', p: 144 },
        { t: '7.12 Crime 罪行', p: 145 },
        { t: '7.13 Public Safety 公共安全', p: 146 },
        { t: '7.14 Cyber Safety 网络安全', p: 147 },
        { t: '7.15 Emergencies and Natural Disasters 紧急情况和天然灾害', p: 148, r: '148–149' },
        { t: '7.16 Emergency Procedures 紧急程序', p: 150, r: '150–151' },
        { t: '7.17 Community Cleanup 社区清理', p: 152, r: '152–153' }
      ]},
      { t: '8. Transportation 交通', p: 154, r: '154–167', children: [
        { t: '8.1 Basic Transportation 基本交通', p: 154, r: '154–155' },
        { t: '8.2 Public Transportation 公共交通', p: 156 },
        { t: '8.3 Prepositions of Motion 动作介系词', p: 157 },
        { t: '8.4 Traffic Signs 交通标志', p: 158 },
        { t: '8.5 Directions and Maps 方向和地图', p: 159 },
        { t: '8.6 Cars and Trucks 汽车和卡车', p: 160 },
        { t: '8.7 Buying and Maintaining a Car 购买与保养汽车', p: 161 },
        { t: '8.8 Parts of a Car 汽车零件', p: 162, r: '162–163' },
        { t: '8.9 An Airport 机场', p: 164, r: '164–165' },
        { t: '8.10 A Road Trip 公路旅行', p: 166, r: '166–167' }
      ]},
      { t: '9. Job Search 求职', p: 168, r: '168–181', children: [
        { t: '9.1 Job Search 求职', p: 168, r: '168–169' },
        { t: '9.2 Jobs and Occupations A–C 工作与职业 A–C', p: 170 },
        { t: '9.3 Jobs and Occupations C–H 工作与职业 C–H', p: 171 },
        { t: '9.4 Jobs and Occupations H–P 工作与职业 H–P', p: 172 },
        { t: '9.5 Jobs and Occupations P–W 工作与职业 P–W', p: 173 },
        { t: '9.6 Career Planning 职涯规划', p: 174, r: '174–175' },
        { t: '9.7 Job Skills 工作技能', p: 176 },
        { t: '9.8 Office Skills 办公室技能', p: 177 },
        { t: '9.9 Soft Skills 软技能', p: 178 },
        { t: '9.10 Interview Skills 面试技巧', p: 179 },
        { t: '9.11 First Day on the Job 第一天上班', p: 180, r: '180–181' }
      ]},
      { t: '10. The Workplace 工作场所', p: 182, r: '182–199', children: [
        { t: '10.1 The Workplace 工作场所', p: 182, r: '182–183' },
        { t: '10.2 Inside a Company 公司内', p: 184 },
        { t: '10.3 Manufacturing 制造', p: 185 },
        { t: '10.4 Landscaping and Gardening 景观与园艺', p: 186 },
        { t: '10.5 Farming and Ranching 种植及养殖', p: 187 },
        { t: '10.6 Office Work 办公室工作', p: 188, r: '188–189' },
        { t: '10.7 Information Technology (IT) 资讯科技', p: 190, r: '190–191' },
        { t: '10.8 A Hotel 旅馆', p: 192 },
        { t: '10.9 Food Service 饮食服务', p: 193 },
        { t: '10.10 Tools and Building Supplies 工具与建筑用品', p: 194, r: '194–195' },
        { t: '10.11 Construction 建筑', p: 196 },
        { t: '10.12 Job Safety 工作安全', p: 197 },
        { t: '10.13 A Bad Day at Work 工作不顺利的一天', p: 198, r: '198–199' }
      ]},
      { t: '11. Academic Study 学校学习', p: 200, r: '200–227', children: [
        { t: '11.1 Schools and Subjects 学校和科目', p: 200, r: '200–201' },
        { t: '11.2 English Composition 英文写作', p: 202, r: '202–203' },
        { t: '11.3 Mathematics 数学', p: 204, r: '204–205' },
        { t: '11.4 Science 科学', p: 206, r: '206–207' },
        { t: '11.5 U.S. History 美国历史', p: 208 },
        { t: '11.6 World History 世界历史', p: 209 },
        { t: '11.7 Digital Literacy 数位知识', p: 210, r: '210–211' },
        { t: '11.8 Internet Research 网路研究', p: 212, r: '212–213' },
        { t: '11.9 Geography and Habitats 地理与栖息地', p: 214 },
        { t: '11.10 The Universe 宇宙', p: 215 },
        { t: '11.11 Trees and Plants 树木及植物', p: 216 },
        { t: '11.12 Flowers 花', p: 217 },
        { t: '11.13 Marine Life, Amphibians, and Reptiles 海洋生物、两栖动物及爬虫类', p: 218, r: '218–219' },
        { t: '11.14 Birds, Insects, and Arachnids 鸟类、昆虫及蜘蛛', p: 220 },
        { t: '11.15 Domestic Animals and Rodents 家畜和啮齿类', p: 221 },
        { t: '11.16 Mammals 哺乳动物', p: 222, r: '222–223' },
        { t: '11.17 Energy and the Environment 能源与环境', p: 224, r: '224–225' },
        { t: '11.18 Graduation 毕业', p: 226, r: '226–227' }
      ]},
      { t: '12. Recreation 娱乐', p: 228, r: '228–247', children: [
        { t: '12.1 Places to Go 去处', p: 228, r: '228–229' },
        { t: '12.2 The Park and Playground 公园及游乐场', p: 230 },
        { t: '12.3 The Beach 海滩', p: 231 },
        { t: '12.4 Outdoor Recreation 户外娱乐', p: 232 },
        { t: '12.5 Winter and Water Sports 冬天与水上运动', p: 233 },
        { t: '12.6 Individual Sports 个人运动', p: 234 },
        { t: '12.7 Team Sports 团体运动', p: 235 },
        { t: '12.8 Sports Verbs 运动动词', p: 236 },
        { t: '12.9 Sports Equipment 运动设备', p: 237 },
        { t: '12.10 Hobbies and Games 业余爱好与游戏', p: 238, r: '238–239' },
        { t: '12.11 Electronics and Photography 电器用品及摄影', p: 240, r: '240–241' },
        { t: '12.12 Entertainment 娱乐', p: 242, r: '242–243' },
        { t: '12.13 Music 音乐', p: 244 },
        { t: '12.14 Holidays 节日', p: 245 },
        { t: '12.15 A Birthday Party 生日派对', p: 246, r: '246–247' }
      ]},
      { t: '附录与索引 · Reference', p: 248, r: '248–308', children: [
        { t: 'Verb Guide 动词指南', p: 248, r: '248–250' },
        { t: 'How to Use the Index 如何使用索引', p: 251 },
        { t: 'English Index 英文索引', p: 251, r: '251–287' },
        { t: 'Chinese Index 中文索引', p: 288, r: '288–307' },
        { t: 'Research Bibliography 研究参考文献', p: 308 }
      ]}
    ]
  },
  book3: {
    offset: -2,
    note: '按原书目录整理，已换算到 PDF 页',
    chapters: [
      { t: 'Section 1. Starting the Day', p: 6, r: '6–19', children: [
        { t: 'Unit 1  First Thing in the Morning', p: 6 },
        { t: 'Unit 2  Brushing Your Teeth / Flossing', p: 8 },
        { t: 'Unit 3  Taking a Shower', p: 9 },
        { t: 'Unit 4  Getting Dressed—A Man', p: 10 },
        { t: 'Unit 5  Getting Dressed—A Woman', p: 12 },
        { t: 'Unit 6  Making a Bed', p: 14 },
        { t: 'Unit 7  Making Breakfast 1 / Making Coffee / Making Tea', p: 15 },
        { t: 'Unit 8  Making Breakfast 2 / Preparing Cold Cereal / Making Toast', p: 16 },
        { t: 'Unit 9  Making Breakfast 3 / Frying an Egg', p: 17 },
        { t: 'Unit 10  Eating Breakfast', p: 18 },
        { t: 'Unit 11  Leaving the House', p: 19 }
      ]},
      { t: 'Section 2. Getting Around', p: 20, r: '20–29', children: [
        { t: 'Unit 12  Taking a Bus', p: 20 },
        { t: 'Unit 13  Driving a Car 1 / Starting Out', p: 22 },
        { t: 'Unit 14  Driving a Car 2 / Operating a Car', p: 23 },
        { t: 'Unit 15  Driving a Car 3 / Driving Along', p: 24 },
        { t: 'Unit 16  Taking a Train', p: 26 },
        { t: 'Unit 17  Taking a Taxi', p: 27 },
        { t: 'Unit 18  Walking Somewhere', p: 28 },
        { t: 'Unit 19  Riding a Bicycle', p: 29 }
      ]},
      { t: 'Section 3. At Home in the Evening', p: 30, r: '30–46', children: [
        { t: 'Unit 20  Returning Home', p: 30 },
        { t: 'Unit 21  Making Dinner 1 / Making a Salad', p: 32 },
        { t: 'Unit 22  Making Dinner 2 / Preparing Vegetables', p: 33 },
        { t: 'Unit 23  Making Dinner 3 / Cooking Spaghetti', p: 34 },
        { t: 'Unit 24  Making Dinner 4 / Cooking Rice', p: 36 },
        { t: 'Unit 25  Eating Dinner', p: 37 },
        { t: 'Unit 26  Clearing the Table', p: 38 },
        { t: 'Unit 27  Doing Dishes', p: 39 },
        { t: 'Unit 28  Relaxing at Home 1 / Using the Internet', p: 40 },
        { t: 'Unit 29  Relaxing at Home 2 / Using a Portable Media Player', p: 42 },
        { t: 'Unit 30  Relaxing at Home 3 / Reading', p: 43 },
        { t: 'Unit 31  Relaxing at Home 4 / Watching Television', p: 44 },
        { t: 'Unit 32  Relaxing at Home 5 / Watching a DVD', p: 45 },
        { t: 'Unit 33  Going to Bed', p: 46 }
      ]},
      { t: 'Section 4. Managing a Household', p: 48, r: '48–61', children: [
        { t: 'Unit 34  Doing Laundry', p: 48 },
        { t: 'Unit 35  Cleaning the House', p: 50 },
        { t: 'Unit 36  Taking Care of Pets 1 / Taking Care of a Cat', p: 52 },
        { t: 'Unit 37  Taking Care of Pets 2 / Taking Care of a Dog', p: 53 },
        { t: 'Unit 38  Cleaning a Car', p: 54 },
        { t: 'Unit 39  Taking a Car to a Garage for Repairs', p: 55 },
        { t: 'Unit 40  Shopping for Groceries', p: 56 },
        { t: 'Unit 41  Paying for Things', p: 58 },
        { t: 'Unit 42  Going to a Bank', p: 60 },
        { t: 'Unit 43  Using an ATM', p: 61 }
      ]},
      { t: 'Section 5. Keeping in Touch', p: 62, r: '62–72', children: [
        { t: 'Unit 44  Getting and Sending Email', p: 62 },
        { t: 'Unit 45  Using the Telephone 1 / Using a Cell Phone / Texting', p: 64 },
        { t: 'Unit 46  Using the Telephone 2 / Making a Phone Call', p: 66 },
        { t: 'Unit 47  Using the Telephone 3 / Answering a Telephone', p: 67 },
        { t: 'Unit 48  Using the Telephone 4 / Leaving a Message', p: 68 },
        { t: 'Unit 49  Using the Telephone 5 / Taking a Message', p: 69 },
        { t: 'Unit 50  Using the Telephone 6 / Using an Answering Machine', p: 70 },
        { t: 'Unit 51  Writing a Personal Letter', p: 71 },
        { t: 'Unit 52  Mailing a Letter', p: 72 }
      ]},
      { t: 'Section 6. Having Fun with Friends', p: 74, r: '74–78', children: [
        { t: 'Unit 53  Going to a Birthday Party', p: 74 },
        { t: 'Unit 54  Going to a Dinner Party', p: 75 },
        { t: 'Unit 55  Going to a Movie', p: 76 },
        { t: 'Unit 56  Eating at a Fast Food Restaurant', p: 77 },
        { t: 'Unit 57  Having Coffee at a Coffee Shop', p: 78 }
      ]}
    ]
  },
  book4: {
    offset: 0,
    note: '页码对应 PDF 实际页码，已按正文标题逐条核对',
    chapters: [
      { t: 'Part 1 · 保留题', p: 2, r: '2–11', children: [
        { t: '01. Chatting', p: 2 },
        { t: '02. Musical Instruments', p: 3 },
        { t: '03. Clothing', p: 3 },
        { t: '04. Map', p: 4 },
        { t: '05. Noise', p: 5 },
        { t: '06. Tea and coffee', p: 6 },
        { t: '07. Film', p: 6 },
        { t: '08. Running', p: 7 },
        { t: '09. Robots', p: 7 },
        { t: '10. Gifts', p: 8 },
        { t: '11. Helping others', p: 9 },
        { t: '12. Fishing', p: 9 },
        { t: '13. Geography', p: 10 },
        { t: '14. Travelling', p: 11 },
        { t: '15. Transport', p: 11 }
      ]},
      { t: 'Part 1 · 必考三剑客', p: 12, r: '12–15', children: [
        { t: '01. Work or studies', p: 12 },
        { t: '02. Home & Accommodation', p: 14 },
        { t: '03. Hometown', p: 15 }
      ]},
      { t: 'Part 2&3 · 人物类', p: 16, r: '16–25', children: [
        { t: '01 描述一位成功人士', p: 16 },
        { t: '02 描述一个你钦佩的运动员', p: 18 },
        { t: '03 描述一个中文流利的外国人', p: 20 },
        { t: '04 描述一个你不认识但是想了解的人', p: 21 },
        { t: '05 描述一个喜欢烹饪的人', p: 23 }
      ]},
      { t: 'Part 2&3 · 地点类', p: 26, r: '26–30', children: [
        { t: '01 描述一个美丽的城市', p: 26 },
        { t: '02 描述一个你所在城市的一个花园或者公园', p: 27 },
        { t: '03 描述一个在你的国家你所感兴趣的一个地方', p: 29 }
      ]},
      { t: 'Part 2&3 · 物品类', p: 31, r: '31–36', children: [
        { t: '01 描述一幅画', p: 31 },
        { t: '02 描述一个让你感觉开心的照片', p: 32 },
        { t: '03 描述一个科学领域', p: 34 },
        { t: '04 描述一个在工作或者在学校中的一个规则', p: 35 }
      ]},
      { t: 'Part 2&3 · 事件经历类', p: 37, r: '37–49', children: [
        { t: '01 好建议', p: 37 },
        { t: '02 一个艰难的任务', p: 38 },
        { t: '03 电脑故障', p: 40 },
        { t: '04 餐厅或者商店一次糟糕的服务', p: 41 },
        { t: '05 描述一次漫长的等待', p: 43 },
        { t: '06 描述一个改变你人生的一段时期', p: 44 },
        { t: '07 描述一个让你很累的活动', p: 46 },
        { t: '08 描述一个你喜欢的聚会', p: 47 }
      ]},
      { t: 'Part 2&3 · 媒体娱乐类', p: 50, r: '50–52', children: [
        { t: '01 描述一个有用的广告', p: 50 }
      ]}
    ]
  }
};
