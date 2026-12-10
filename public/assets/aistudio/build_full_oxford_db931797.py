#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import json

# 读取日历数据
with open(r'D:\dsh-tmp\oxford_window_calendar.json', encoding='utf-8') as f:
    cal = json.load(f)

# 剧目详情（保留之前的）
SHOW_DATA = {
    'oliver': {
        'title': 'Oliver! 奥利弗',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Gielgud Theatre',
        'duration': '约2小时45分钟',
        'story': '根据狄更斯《雾都孤儿》改编，孤儿奥利弗在伦敦的冒险经历。',
        'features': '经典百老汇 · 适合全家 · 托尼奖获奖作品',
        'age': '6岁以上', 'price': '23-48'
    },
    'mamma-mia': {
        'title': 'Mamma Mia! 妈妈咪呀',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Novello Theatre',
        'duration': '约2小时35分钟',
        'story': '希腊小岛上的浪漫喜剧，新娘寻找亲生父亲的温馨故事。',
        'features': 'ABBA金曲 · 轻松欢快 · 性价比最高',
        'age': '6岁以上', 'price': '20.5-40.5'
    },
    'lion-king': {
        'title': 'The Lion King 狮子王',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Lyceum Theatre',
        'duration': '约2小时30分钟',
        'story': '迪士尼经典，小狮子辛巴夺回王位的非洲草原史诗。',
        'features': '震撼视觉效果 · 精美动物造型 · 西区最卖座',
        'age': '6岁以上', 'price': '38'
    },
    'wicked': {
        'title': 'Wicked 魔法坏女巫',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Apollo Victoria Theatre',
        'duration': '约2小时45分钟',
        'story': '《绿野仙踪》前传，西方坏女巫艾法巴的成长故事。',
        'features': '震撼舞美 · 深刻主题 · 西区演出时间最长之一',
        'age': '7岁以上', 'price': '28-32.5'
    },
    'hamilton': {
        'title': 'Hamilton 汉密尔顿',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Victoria Palace Theatre',
        'duration': '约2小时50分钟',
        'story': '美国开国元勋亚历山大·汉密尔顿的生平史诗。',
        'features': '嘻哈风格 · 历史题材 · 一票难求',
        'age': '10岁以上', 'price': '45.5-48'
    },
    'les-mis': {
        'title': 'Les Misérables 悲惨世界',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Sondheim Theatre',
        'duration': '约2小时50分钟',
        'story': '雨果经典，冉阿让的救赎之路，法国大革命背景。',
        'features': '宏大叙事 · 动人金曲 · 经典名著改编',
        'age': '8岁以上', 'price': '28-45.5'
    },
    'six': {
        'title': 'Six 六位皇后',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Vaudeville Theatre',
        'duration': '约80分钟',
        'story': '亨利八世的六位妻子以演唱会形式讲述自己的故事。',
        'features': '现代流行风 · 女性视角 · 近年爆款',
        'age': '10岁以上', 'price': '37.5'
    },
    'book-mormon': {
        'title': 'The Book of Mormon 摩门经',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Prince Of Wales Theatre',
        'duration': '约2小时30分钟',
        'story': '摩门教传教士在乌干达的荒诞传教经历。',
        'features': '黑色幽默 · 《南方公园》作者创作 · 成人向',
        'age': '16岁以上', 'price': '23-43'
    },
    'mousetrap': {
        'title': 'The Mousetrap 捕鼠器',
        'type': 'play', 'typeName': '话剧',
        'venue': 'St Martins Theatre',
        'duration': '约2小时20分钟',
        'story': '阿加莎·克里斯蒂经典悬疑剧，蒙克斯威尔庄园谋杀案。',
        'features': '悬疑推理 · 70年不间断演出 · 推理迷必看',
        'age': '10岁以上', 'price': '33-38'
    },
    'play-goes-wrong': {
        'title': 'The Play That Goes Wrong 演砸了',
        'type': 'play', 'typeName': '话剧',
        'venue': 'Duchess Theatre',
        'duration': '约2小时20分钟',
        'story': '业余剧团排演谋杀剧，但一切都出了差错...',
        'features': '英式喜剧 · 闹剧风格 · 笑到肚子疼',
        'age': '8岁以上', 'price': '28'
    },
    'hadestown': {
        'title': 'Hadestown 冥界',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Lyric Theatre',
        'duration': '约2小时30分钟',
        'story': '希腊神话俄耳甫斯的现代演绎，民谣爵士风格。',
        'features': '民谣爵士 · 托尼奖最佳音乐剧 · 氛围感强',
        'age': '10岁以上', 'price': '28'
    },
    'cabaret': {
        'title': 'Cabaret 卡巴莱',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Playhouse Theatre',
        'duration': '约2小时45分钟',
        'story': '1930年代柏林歌舞表演背后，纳粹崛起的阴影。',
        'features': '成人题材 · 历史背景 · 沉浸式舞台',
        'age': '16岁以上', 'price': '37.15-81.05'
    },
    'moulin-rouge': {
        'title': 'Moulin Rouge! 红磨坊',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Piccadilly Theatre',
        'duration': '约2小时45分钟',
        'story': '1899年巴黎，诗人与舞女的爱情悲剧。',
        'features': '视觉效果华丽 · 流行金曲串烧 · 电影改编',
        'age': '12岁以上', 'price': '27.39-48'
    },
    'devil-prada': {
        'title': 'The Devil Wears Prada 穿普拉达的女王',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Dominion Theatre',
        'duration': '约2小时30分钟',
        'story': '时尚杂志新人的职场成长故事。',
        'features': '时尚题材 · 电影改编 · 2024年新剧',
        'age': '12岁以上', 'price': '28-32.5'
    },
    'harry-potter': {
        'title': 'Harry Potter 哈利波特',
        'type': 'play', 'typeName': '话剧',
        'venue': 'Palace Theatre',
        'duration': '约3小时30分钟',
        'story': '哈利波特系列续篇，父子关系与魔法冒险。',
        'features': '魔法特效惊艳 · 亲子主题 · 哈迷必看',
        'age': '10岁以上', 'price': '56'
    },
    'matilda': {
        'title': 'Matilda 玛蒂尔达',
        'type': 'musical', 'typeName': '音乐剧',
        'venue': 'Cambridge Theatre',
        'duration': '约2小时35分钟',
        'story': '天才小女孩用智慧和魔法对抗不公。',
        'features': '儿童题材 · 罗尔德·达尔 · 正能量',
        'age': '6岁以上', 'price': '23-35.5'
    }
}

# 课程详情数据
COURSE_DATA = {
    'arrival': {
        'title': '📍 College Tour & City Tour',
        'type': 'course', 'typeName': '课程活动',
        'time': '15:00–19:00',
        'location': 'Worcester College & 牛津市区',
        'detail': '课程抵达日活动，包含校园导览和牛津市区观光。',
        'note': '到达日安排，建议入住后参加。晚上有晚餐和欢迎酒会。'
    },
    'dinner': {
        'title': '🍽️ Dinner',
        'type': 'course', 'typeName': '课程',
        'time': '19:00–20:00',
        'location': 'Worcester Dining Hall',
        'detail': '课程安排的晚餐，在学院食堂用餐。',
        'note': '必须参加。想看戏需选19:30或更晚的场次。'
    },
    'reception': {
        'title': '🍷 Drinks Reception',
        'type': 'course', 'typeName': '课程',
        'time': '20:00–22:00',
        'location': 'Worcester College',
        'detail': '欢迎酒会，与其他学员和教员交流互动。',
        'note': '社交活动，可自愿参加。'
    },
    'breakfast': {
        'title': '🍳 Breakfast',
        'type': 'course', 'typeName': '课程',
        'time': '07:30–10:00 (周日延至10:30)',
        'location': 'Worcester Dining Hall',
        'detail': '学院早餐，英式早餐或自助。',
        'note': '建议08:30前吃完，09:00上课。'
    },
    'lecture1': {
        'title': '📚 Course I Lecture I',
        'type': 'course', 'typeName': '课程',
        'time': '09:00–12:15',
        'location': 'Worcester College',
        'detail': 'Course I 第一讲，必修课程。',
        'note': '上午时间不可安排其他活动。'
    },
    'lecture2': {
        'title': '📚 Course I Lecture II',
        'type': 'course', 'typeName': '课程',
        'time': '09:00–12:15',
        'location': 'Worcester College',
        'detail': 'Course I 第二讲，必修课程。',
        'note': '上午时间不可安排其他活动。'
    },
    'lecture3': {
        'title': '📚 Course I Lecture III',
        'type': 'course', 'typeName': '课程',
        'time': '09:00–12:15',
        'location': 'Worcester College',
        'detail': 'Course I 第三讲，必修课程。',
        'note': '上午时间不可安排其他活动。'
    },
    'lecture4': {
        'title': '📚 Course I Lecture IV',
        'type': 'course', 'typeName': '课程',
        'time': '09:00–12:15',
        'location': 'Worcester College',
        'detail': 'Course I 第四讲及结业考核。',
        'note': 'Course I 最后一天，有考核。'
    },
    'lecture2-1': {
        'title': '📚 Course II Lecture I',
        'type': 'course', 'typeName': '课程',
        'time': '09:00–12:15',
        'location': 'Worcester College',
        'detail': 'Course II 第一讲，剑桥日之后开始。',
        'note': '上午时间不可安排其他活动。'
    },
    'lecture2-2': {
        'title': '📚 Course II Lecture II',
        'type': 'course', 'typeName': '课程',
        'time': '09:00–12:15',
        'location': 'Worcester College',
        'detail': 'Course II 第二讲。',
        'note': '上午时间不可安排其他活动。'
    },
    'lecture2-3': {
        'title': '📚 Course II Lecture III',
        'type': 'course', 'typeName': '课程',
        'time': '09:00–12:15',
        'location': 'Worcester College',
        'detail': 'Course II 第三讲。',
        'note': '上午时间不可安排其他活动。'
    },
    'lecture2-4': {
        'title': '📚 Course II Lecture IV',
        'type': 'course', 'typeName': '课程',
        'time': '09:00–12:15',
        'location': 'Worcester College',
        'detail': 'Course II 第四讲。',
        'note': '上午时间不可安排其他活动。'
    },
    'assessment2': {
        'title': '📝 Course II Assessment',
        'type': 'course', 'typeName': '课程',
        'time': '09:00–12:15',
        'location': 'Worcester College',
        'detail': 'Course II 结业考核。',
        'note': '结课前最后一天，有考核。'
    },
    'dinner-talk': {
        'title': '🍽️ Dinner & Evening Talk',
        'type': 'course', 'typeName': '课程',
        'time': '19:00–20:00',
        'location': 'Worcester Dining Hall',
        'detail': '晚餐及晚间讲座/讨论。',
        'note': '必须参加。想看戏需选19:30或更晚的场次。'
    },
    'botanic': {
        'title': '🌿 Oxford Botanic Garden & Magdalen College',
        'type': 'activity', 'typeName': '课程活动',
        'time': '14:00–17:15',
        'location': '牛津植物园 & 莫德林学院',
        'detail': '参观英国最古老的植物园和牛津最美学院之一。',
        'note': '下午时间被占用，只能选晚场。'
    },
    'oxford-castle': {
        'title': '🏰 Tour of Oxford Castle',
        'type': 'activity', 'typeName': '课程活动',
        'time': '14:00–17:00',
        'location': 'Oxford Castle',
        'detail': '参观牛津城堡，了解牛津历史。',
        'note': '下午时间被占用，只能选晚场。'
    },
    'port-meadow': {
        'title': '🌾 Nature walk to Port Meadow',
        'type': 'activity', 'typeName': '课程活动',
        'time': '14:00–17:00',
        'location': 'Port Meadow',
        'detail': '自然徒步，欣赏牛津郊野风光。',
        'note': '户外活动，注意天气。'
    },
    'museums': {
        'title': '🏛️ Natural History & Pitt Rivers Museum',
        'type': 'activity', 'typeName': '课程活动',
        'time': '14:00–17:00',
        'location': '牛津大学自然史博物馆',
        'detail': '参观自然史博物馆和皮特·里弗斯人类学博物馆。',
        'note': '免费入场，收藏丰富。'
    },
    'river-cruise': {
        'title': '🚢 River cruise',
        'type': 'activity', 'typeName': '课程活动',
        'time': '14:00–17:00',
        'location': '牛津河游船',
        'detail': '乘船游览牛津运河，欣赏学院后园景色。',
        'note': '休闲活动，可带相机。'
    },
    'ashmolean': {
        'title': '🎨 Ashmolean Museum & Towers',
        'type': 'activity', 'typeName': '课程活动',
        'time': '14:00–17:00',
        'location': 'Ashmolean Museum',
        'detail': '参观阿什莫林博物馆（世界最古老公共博物馆）及塔楼。',
        'note': '免费入场，艺术珍品众多。'
    },
    'colleges': {
        'title': '🏛️ Visit to other Colleges',
        'type': 'activity', 'typeName': '课程活动',
        'time': '14:00–17:00',
        'location': '牛津各学院',
        'detail': '参观牛津其他著名学院。',
        'note': '可能包括基督堂学院、贝利奥尔学院等。'
    },
    'packing': {
        'title': '🧳 Packing and preparation',
        'type': 'course', 'typeName': '课程',
        'time': '14:00–17:00',
        'location': 'Worcester College',
        'detail': '整理行李，准备结业。',
        'note': '可自由安排，建议提前打包。'
    },
    'cambridge': {
        'title': '🚌 Cambridge Excursion',
        'type': 'activity', 'typeName': '全天游览',
        'time': '08:15–19:00+',
        'location': '剑桥大学',
        'detail': '全天剑桥游览，包括城市观光、学院参观、菲茨威廉博物馆等。',
        'note': '⚠️ 当天无法看戏，大巴08:15出发，晚上返回牛津。'
    },
    'bar-night': {
        'title': '🍸 Worcester Bar Night',
        'type': 'course', 'typeName': '课程活动',
        'time': '晚间',
        'location': 'Worcester College',
        'detail': '课程社交活动，在学院酒吧聚会。',
        'note': '自愿参加，可与同学交流。'
    },
    'final': {
        'title': '🎓 Final Class & Check Out',
        'type': 'course', 'typeName': '结课',
        'time': '09:00–10:00',
        'location': 'Worcester College',
        'detail': '最后一课，10:00前需退房。',
        'note': '行李可寄存，之后可自由活动或看戏。'
    },
    'free-sunday': {
        'title': '🎨 牛津自由活动',
        'type': 'activity', 'typeName': '自由活动',
        'time': '全天（早餐延至10:30）',
        'location': '牛津市区',
        'detail': '周日无课程安排，自由探索牛津。可参观博物馆、学院，或在市区漫步。',
        'note': '⚠️ 无老师带队，需自行安排。推荐：Ashmolean Museum（免费）、Bodleian Library（需预约导览）、Christ Church（门票约£15）、Covered Market（室内市场）。可提前一天约同学结伴同行。'
    },
}

print("Building HTML...")

html = '''<!DOCTYPE html>
<html lang="zh">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>牛津课程期间完整排期 · 2027年1月22日-2月3日</title>
<style>
* { box-sizing: border-box; }
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  margin: 0; padding: 0;
  background: #f8f9fa;
  color: #333;
  line-height: 1.5;
}
.container { max-width: 1400px; margin: 0 auto; padding: 20px; display: flex; gap: 20px; }

header {
  background: linear-gradient(135deg, #1a365d 0%, #2c5282 100%);
  color: white;
  padding: 30px 20px;
  margin: -20px -20px 30px -20px;
}
h1 { margin: 0; font-size: 22px; }
.subtitle { margin-top: 8px; opacity: 0.9; font-size: 14px; }

.back-link {
  display: inline-block;
  margin-bottom: 20px;
  color: #2c5282;
  text-decoration: none;
  font-weight: 500;
}

.main-content { flex: 1; min-width: 0; }

.legend {
  background: white;
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  font-size: 13px;
}
.legend span { margin-right: 16px; }

.day-card {
  background: white;
  border-radius: 12px;
  margin-bottom: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  overflow: hidden;
}
.day-header {
  background: #f7fafc;
  padding: 16px 20px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.day-header .date { font-size: 18px; font-weight: 700; color: #1a365d; }
.day-header .weekday { font-size: 14px; color: #4a5568; margin-left: 8px; }
.day-header .badge {
  background: #2c5282; color: white;
  padding: 4px 12px; border-radius: 12px; font-size: 12px;
}
.day-header .badge.excursion { background: #c53030; }
.day-header .badge.lastday { background: #d69e2e; }
.day-header .badge.sunday { background: #805ad5; }

.section { border-bottom: 1px solid #edf2f7; }
.section:last-child { border-bottom: none; }
.section-title {
  background: #edf2f7;
  padding: 10px 20px;
  font-weight: 600;
  color: #4a5568;
  font-size: 14px;
  display: flex;
  justify-content: space-between;
}

.event-row {
  padding: 12px 20px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: background 0.2s;
}
.event-row:hover { background: #f7fafc; }
.event-time {
  flex: 0 0 55px;
  font-weight: 600;
  color: #2d3748;
  font-size: 13px;
}
.event-name {
  flex: 1;
  font-size: 14px;
}
.event-name .zh { color: #666; font-size: 12px; margin-left: 4px; }
.event-venue {
  flex: 0 0 150px;
  font-size: 12px;
  color: #718096;
}
.event-price {
  flex: 0 0 55px;
  font-weight: 600;
  color: #38a169;
  font-size: 13px;
  text-align: right;
}
.event-type {
  flex: 0 0 40px;
  font-size: 10px;
  text-align: center;
  padding: 2px 4px;
  border-radius: 4px;
}
.type-musical { background: #ebf8ff; color: #2c5282; }
.type-play { background: #fed7d7; color: #c53030; }
.type-course { background: #fff5f5; color: #c53030; }
.type-activity { background: #e6fffa; color: #2c7a7b; }

.course-row {
  padding: 12px 20px;
  border-bottom: 1px solid #fed7d7;
  cursor: pointer;
  transition: background 0.2s;
}
.course-row:hover { background: #fff5f5; }
.course-row .course-title { font-weight: 600; color: #2d3748; font-size: 14px; }
.course-row .course-detail { font-size: 12px; color: #718096; margin-top: 2px; }

.empty-msg {
  padding: 20px;
  text-align: center;
  color: #a0aec0;
}

.cambridge-row {
  background: #fff5f5;
  padding: 16px 20px;
  border-left: 4px solid #c53030;
}
.cambridge-row .title { font-weight: 700; color: #c53030; }

/* 右侧详情栏 */
.sidebar {
  width: 400px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  padding: 24px;
  position: sticky;
  top: 20px;
  height: fit-content;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}
.sidebar-placeholder {
  color: #a0aec0;
  text-align: center;
  padding: 60px 20px;
  font-size: 15px;
}
.sidebar-title {
  font-size: 20px;
  font-weight: 700;
  color: #1a365d;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e2e8f0;
  line-height: 1.3;
}
.sidebar-type {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  margin-bottom: 16px;
}
.sidebar-section {
  margin-bottom: 18px;
}
.sidebar-section h4 {
  font-size: 12px;
  color: #718096;
  margin: 0 0 6px 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  font-weight: 600;
}
.sidebar-section p {
  font-size: 14px;
  color: #2d3748;
  margin: 0;
  line-height: 1.6;
}
.sidebar-price {
  font-size: 28px;
  font-weight: 700;
  color: #38a169;
  margin: 8px 0 20px;
}
.sidebar-note {
  background: #fffaf0;
  border-left: 3px solid #ed8936;
  padding: 12px 16px;
  font-size: 13px;
  color: #744210;
  margin-top: 20px;
  border-radius: 0 8px 8px 0;
  line-height: 1.5;
}

@media (max-width: 1000px) {
  .container { flex-direction: column; }
  .sidebar { width: 100%; position: static; max-height: none; }
}
</style>
</head>
<body>

<header>
  <h1>📚 牛津伍斯特学院 · 完整排期</h1>
  <div class="subtitle">2027年1月22日 – 2月3日 · 点击任意项目查看详情</div>
</header>

<div class="container">
<div class="main-content">

<a href="index.html" class="back-link">← 回到世界地图</a>

<div class="legend">
  <span><strong>图例：</strong></span>
  <span style="color:#2c5282">■ 音乐剧</span>
  <span style="color:#c53030">■ 话剧</span>
  <span style="color:#c53030">■ 课程</span>
  <span style="color:#2c7a7b">■ 活动</span>
  <span style="margin-left:15px">👆 点击条目查看详情</span>
</div>
'''

# 生成每一天
for day in cal['days']:
    date_str = day['d'].replace('2027-', '')
    month, day_num = date_str.split('-')
    date_display = f"{int(month)}月{int(day_num)}日"
    
    # 生成课程行
    course_rows = []
    if day.get('note') == 'Arrival Day':
        course_rows.append(f'<div class="course-row" onclick="showCourse(\'arrival\')">\n      <div class="course-title">📍 15:00–19:00 College Tour & City Tour · 牛津市区游览</div>\n      <div class="course-detail">课程抵达日活动，校园导览+城市观光</div>\n    </div>')
        course_rows.append(f'<div class="course-row" onclick="showCourse(\'dinner\')">\n      <div class="course-title">🍽️ 19:00–20:00 Dinner · Worcester Dining Hall</div>\n    </div>')
        course_rows.append(f'<div class="course-row" onclick="showCourse(\'reception\')">\n      <div class="course-title">🍷 20:00– Drinks Reception · 欢迎酒会</div>\n    </div>')
    elif day.get('note') == '周日休息':
        course_rows.append(f'<div class="course-row" onclick="showCourse(\'breakfast\')">\n      <div class="course-title">🍳 07:30–10:30 Breakfast (延至10:30)</div>\n    </div>')
        course_rows.append(f'<div class="course-row" onclick="showCourse(\'free-sunday\')">\n      <div class="course-title">🎨 全天自由活动 · 推荐博物馆和景点</div>\n      <div class="course-detail">Ashmolean Museum、Bodleian Library、Christ Church等</div>\n    </div>')
        course_rows.append(f'<div class="course-row" onclick="showCourse(\'dinner-talk\')">\n      <div class="course-title">🍽️ 19:00 Dinner & Evening Talk</div>\n    </div>')
    elif '剑桥' in str(day.get('events', '')):
        course_rows.append(f'<div class="course-row" onclick="showCourse(\'breakfast\')">\n      <div class="course-title">🍳 07:30–10:00 Breakfast</div>\n    </div>')
        course_rows.append(f'<div class="course-row cambridge-row" onclick="showCourse(\'cambridge\')">\n      <div class="title">🚌 08:15– 全天剑桥 Excursion</div>\n      <div style="margin-top:6px;font-size:13px;color:#744210;">City Tour + College + Fitzwilliam Museum</div>\n      <div style="margin-top:4px;font-size:12px;color:#c53030;font-weight:600;">⚠️ 无法看戏，当天伦敦西区排期已满但无法参加</div>\n    </div>')
        course_rows.append(f'<div class="course-row" onclick="showCourse(\'dinner-talk\')">\n      <div class="course-title">🍽️ 晚间 Dinner & Evening Talk</div>\n    </div>')
    else:
        # 正常课程日
        course_rows.append(f'<div class="course-row" onclick="showCourse(\'breakfast\')">\n      <div class="course-title">🍳 07:30–10:00 Breakfast</div>\n    </div>')
        # 根据日期判断是哪节课
        if day['d'] in ['2027-01-23', '2027-01-26']:
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'lecture1\')">\n      <div class="course-title">📚 09:00–12:15 Course I Lecture</div>\n    </div>')
        elif day['d'] == '2027-01-25':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'lecture3\')">\n      <div class="course-title">📚 09:00–12:15 Course I Lecture III</div>\n    </div>')
        elif day['d'] in ['2027-01-28', '2027-01-29']:
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'lecture2-1\')">\n      <div class="course-title">📚 09:00–12:15 Course II Lecture</div>\n    </div>')
        elif day['d'] == '2027-01-30':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'lecture2-3\')">\n      <div class="course-title">📚 09:00–12:15 Course II Lecture III</div>\n    </div>')
        elif day['d'] == '2027-02-01':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'lecture2-4\')">\n      <div class="course-title">📚 09:00–12:15 Course II Lecture IV</div>\n    </div>')
        elif day['d'] == '2027-02-02':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'assessment2\')">\n      <div class="course-title">📝 09:00–12:15 Course II Assessment · 结业考核</div>\n    </div>')
        elif day['d'] == '2027-02-03':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'final\')">\n      <div class="course-title">🎓 09:00–10:00 Final Class & Check Out</div>\n      <div class="course-detail">10:00前退房，行李可寄存</div>\n    </div>')
        
        # 下午活动
        if day['d'] == '2027-01-23':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'botanic\')">\n      <div class="course-title">🌿 14:00–17:15 Oxford Botanic Garden & Magdalen College</div>\n      <div class="course-detail">英国最古老植物园+牛津最美学院之一</div>\n    </div>')
        elif day['d'] == '2027-01-25':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'oxford-castle\')">\n      <div class="course-title">🏰 14:00–17:00 Tour of Oxford Castle</div>\n      <div class="course-detail">参观牛津城堡，了解千年历史</div>\n    </div>')
        elif day['d'] == '2027-01-26':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'port-meadow\')">\n      <div class="course-title">🌾 14:00–17:00 Nature walk to Port Meadow</div>\n      <div class="course-detail">自然徒步，欣赏牛津郊野风光</div>\n    </div>')
        elif day['d'] == '2027-01-28':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'museums\')">\n      <div class="course-title">🏛️ 14:00–17:00 Natural History & Pitt Rivers Museum</div>\n      <div class="course-detail">免费入场，恐龙骨架+人类学珍藏</div>\n    </div>')
        elif day['d'] == '2027-01-29':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'river-cruise\')">\n      <div class="course-title">🚢 14:00–17:00 River cruise · 牛津河游船</div>\n      <div class="course-detail">乘船游览，欣赏学院后园美景</div>\n    </div>')
        elif day['d'] == '2027-01-30':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'ashmolean\')">\n      <div class="course-title">🎨 14:00–17:00 Ashmolean Museum & Towers</div>\n      <div class="course-detail">世界最古老公共博物馆，艺术珍品众多</div>\n    </div>')
        elif day['d'] == '2027-01-31':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'colleges\')">\n      <div class="course-title">🏛️ 14:00–17:00 Visit to other Colleges</div>\n      <div class="course-detail">参观其他著名学院（基督堂、贝利奥尔等）</div>\n    </div>')
        elif day['d'] == '2027-02-01':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'packing\')">\n      <div class="course-title">🧳 14:00–17:00 Packing and preparation</div>\n      <div class="course-detail">整理行李，准备结业</div>\n    </div>')
        
        # 晚餐
        if day['d'] != '2027-02-03':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'dinner-talk\')">\n      <div class="course-title">🍽️ 19:00 Dinner & Evening Talk</div>\n    </div>')
        
        # 特殊活动
        if day['d'] == '2027-01-30':
            course_rows.append(f'<div class="course-row" onclick="showCourse(\'bar-night\')">\n      <div class="course-title">🍸 晚间 Worcester Bar Night · 课程社交</div>\n    </div>')
    
    # 生成演出行
    mat_rows = []
    for m in day['mat']:
        show_name = m['show']
        show_id = show_name.lower().replace(' ', '-').replace('!', '').replace("'", "").replace('é', 'e')[:25]
        # 映射show_id
        for key in ['oliver', 'mamma-mia', 'lion-king', 'wicked', 'hamilton', 'les-miserables', 'les-mis',
                    'six', 'book-of-mormon', 'book-mormon', 'mousetrap', 'play-that-goes-wrong', 'play-goes-wrong',
                    'hadestown', 'cabaret', 'moulin-rouge', 'devil-wears-prada', 'devil-prada', 
                    'harry-potter', 'harry-potter-and-the-cursed-child', 'matilda']:
            if key in show_id:
                show_id = key.replace('les-miserables', 'les-mis').replace('book-of-mormon', 'book-mormon').replace('play-that-goes-wrong', 'play-goes-wrong').replace('devil-wears-prada', 'devil-prada').replace('harry-potter-and-the-cursed-child', 'harry-potter')
                break
        
        data = SHOW_DATA.get(show_id, {})
        zh_name = data.get('title', '').split(' ')[-1] if data else ''
        if not zh_name:
            # 手动映射
            zh_map = {
                'oliver': '奥利弗', 'mamma-mia': '妈妈咪呀', 'lion-king': '狮子王',
                'wicked': '魔法坏女巫', 'hamilton': '汉密尔顿', 'les-mis': '悲惨世界',
                'six': '六位皇后', 'book-mormon': '摩门经', 'mousetrap': '捕鼠器',
                'play-goes-wrong': '演砸了', 'hadestown': '冥界', 'cabaret': '卡巴莱',
                'moulin-rouge': '红磨坊', 'devil-prada': '穿普拉达的女王',
                'harry-potter': '哈利波特', 'matilda': '玛蒂尔达'
            }
            zh_name = zh_map.get(show_id, '')
        
        venue = data.get('venue', m.get('venue', ''))
        is_musical = data.get('type') == 'musical'
        type_class = 'type-musical' if is_musical else 'type-play'
        type_name = '音乐剧' if is_musical else '话剧'
        
        mat_rows.append(f'''<div class="event-row" onclick="showShow('{show_id}')">
      <span class="event-time">{m['time']}</span>
      <span class="event-name">{show_name} <span class="zh">{zh_name}</span></span>
      <span class="event-venue">{venue}</span>
      <span class="event-price">£{m['low']}</span>
      <span class="event-type {type_class}">{type_name}</span>
    </div>''')
    
    eve_rows = []
    for e in day['eve']:
        show_name = e['show']
        show_id = show_name.lower().replace(' ', '-').replace('!', '').replace("'", "").replace('é', 'e')[:25]
        for key in ['oliver', 'mamma-mia', 'lion-king', 'wicked', 'hamilton', 'les-miserables', 'les-mis',
                    'six', 'book-of-mormon', 'book-mormon', 'mousetrap', 'play-that-goes-wrong', 'play-goes-wrong',
                    'hadestown', 'cabaret', 'moulin-rouge', 'devil-wears-prada', 'devil-prada', 
                    'harry-potter', 'harry-potter-and-the-cursed-child', 'matilda']:
            if key in show_id:
                show_id = key.replace('les-miserables', 'les-mis').replace('book-of-mormon', 'book-mormon').replace('play-that-goes-wrong', 'play-goes-wrong').replace('devil-wears-prada', 'devil-prada').replace('harry-potter-and-the-cursed-child', 'harry-potter')
                break
        
        data = SHOW_DATA.get(show_id, {})
        zh_name = data.get('title', '').split(' ')[-1] if data else ''
        if not zh_name:
            zh_map = {
                'oliver': '奥利弗', 'mamma-mia': '妈妈咪呀', 'lion-king': '狮子王',
                'wicked': '魔法坏女巫', 'hamilton': '汉密尔顿', 'les-mis': '悲惨世界',
                'six': '六位皇后', 'book-mormon': '摩门经', 'mousetrap': '捕鼠器',
                'play-goes-wrong': '演砸了', 'hadestown': '冥界', 'cabaret': '卡巴莱',
                'moulin-rouge': '红磨坊', 'devil-prada': '穿普拉达的女王',
                'harry-potter': '哈利波特', 'matilda': '玛蒂尔达'
            }
            zh_name = zh_map.get(show_id, '')
        
        venue = data.get('venue', e.get('venue', ''))
        is_musical = data.get('type') == 'musical'
        type_class = 'type-musical' if is_musical else 'type-play'
        type_name = '音乐剧' if is_musical else '话剧'
        
        eve_rows.append(f'''<div class="event-row" onclick="showShow('{show_id}')">
      <span class="event-time">{e['time']}</span>
      <span class="event-name">{show_name} <span class="zh">{zh_name}</span></span>
      <span class="event-venue">{venue}</span>
      <span class="event-price">£{e['low']}</span>
      <span class="event-type {type_class}">{type_name}</span>
    </div>''')
    
    # 构建日卡片
    mat_count = len(day['mat'])
    eve_count = len(day['eve'])
    
    mat_html = f'''<div class="section">
    <div class="section-title">下午场 <span style="font-weight:normal;color:#718096;">{mat_count}场</span></div>
    {chr(10).join(mat_rows) if mat_rows else '<div class="empty-msg">无下午场</div>'}
  </div>''' if mat_rows else ''
    
    eve_html = f'''<div class="section">
    <div class="section-title">晚场 <span style="font-weight:normal;color:#718096;">{eve_count}场</span></div>
    {chr(10).join(eve_rows) if eve_rows else '<div class="empty-msg">无晚场</div>'}
  </div>''' if eve_rows else ''
    
    badge_class = 'excursion' if '剑桥' in str(day.get('events', '')) else ('lastday' if day['d'] == '2027-02-03' else ('sunday' if day.get('note') == '周日休息' else ''))
    badge_text = '到达日' if day.get('note') == 'Arrival Day' else (day.get('note', '全天课程').replace('周日休息', '周日休息'))
    if '剑桥' in str(day.get('events', '')):
        badge_text = '⚠️ 剑桥日'
    elif day['d'] == '2027-02-03':
        badge_text = '🎓 结课日'
    
    day_html = f'''<div class="day-card" id="day-{month}-{day_num}">
  <div class="day-header">
    <div><span class="date">{date_display}</span><span class="weekday">{day['wd']}</span></div>
    <span class="badge {badge_class}">{badge_text}</span>
  </div>
  {chr(10).join(course_rows)}
  {mat_html}
  {eve_html}
</div>'''
    
    html += '\n' + day_html

# 右侧栏和JS
html += '''
</div><!-- .main-content -->

<div class="sidebar" id="sidebar">
  <div class="sidebar-placeholder">
    👆 点击左侧任意项目<br>查看详细信息
  </div>
</div>

</div><!-- .container -->

<script>
const SHOW_DATA = ''' + json.dumps(SHOW_DATA, ensure_ascii=False) + ''';
const COURSE_DATA = ''' + json.dumps(COURSE_DATA, ensure_ascii=False) + ''';

function showShow(showId) {
  const data = SHOW_DATA[showId];
  if (!data) {
    document.getElementById('sidebar').innerHTML = '<div class="sidebar-placeholder">暂无详细信息</div>';
    return;
  }
  
  const html = `
    <div class="sidebar-title">${data.title}</div>
    <span class="sidebar-type ${data.type === 'musical' ? 'type-musical' : 'type-play'}">${data.typeName}</span>
    <div class="sidebar-price">£${data.price}</div>
    
    <div class="sidebar-section">
      <h4>📍 剧院</h4>
      <p>${data.venue}</p>
    </div>
    
    <div class="sidebar-section">
      <h4>⏱️ 时长</h4>
      <p>${data.duration}</p>
    </div>
    
    <div class="sidebar-section">
      <h4>🎭 剧情</h4>
      <p>${data.story}</p>
    </div>
    
    <div class="sidebar-section">
      <h4>✨ 特色</h4>
      <p>${data.features}</p>
    </div>
    
    <div class="sidebar-section">
      <h4>👶 适合年龄</h4>
      <p>${data.age}</p>
    </div>
    
    <div class="sidebar-note">
      💡 点击其他剧目可切换详情
    </div>
  `;
  document.getElementById('sidebar').innerHTML = html;
}

function showCourse(courseId) {
  const data = COURSE_DATA[courseId];
  if (!data) {
    document.getElementById('sidebar').innerHTML = '<div class="sidebar-placeholder">暂无详细信息</div>';
    return;
  }
  
  const typeClass = data.type === 'course' ? 'type-course' : (data.type === 'activity' ? 'type-activity' : 'type-musical');
  
  const html = `
    <div class="sidebar-title">${data.title}</div>
    <span class="sidebar-type ${typeClass}">${data.typeName}</span>
    
    <div class="sidebar-section">
      <h4>🕐 时间</h4>
      <p>${data.time}</p>
    </div>
    
    <div class="sidebar-section">
      <h4>📍 地点</h4>
      <p>${data.location}</p>
    </div>
    
    <div class="sidebar-section">
      <h4>📝 详情</h4>
      <p>${data.detail}</p>
    </div>
    
    <div class="sidebar-note">
      ${data.note}
    </div>
  `;
  document.getElementById('sidebar').innerHTML = html;
}
</script>

</body>
</html>'''

with open(r'D:\theatre-atlas\oxford-course.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("Done! Full schedule with courses and details generated.")
