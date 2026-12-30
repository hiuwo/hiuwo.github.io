// English originals map to Traditional and Simplified Chinese.
const localise = (() => {
  const strings = {
    "Rhythm · Musical memory": ["節奏 · 音樂記憶","节奏 · 音乐记忆"],
    "Five cats playing bells beneath cherry blossoms": ["五隻貓咪在櫻花下演奏鈴音","五只猫咪在樱花下演奏铃音"],
    "Listen to five cats perform a classical melody, then echo the notes and rhythm. Three difficulty levels, guided practice and audio calibration.": ["聆聽五隻貓咪演奏古典旋律，再重現音符和節奏。設有三種難度、引導練習和音訊校準。","聆听五只猫咪演奏古典旋律，再重现音符和节奏。设有三种难度、引导练习和音频校准。"],
    "Play Neko Tempo": ["玩 Neko Tempo","玩 Neko Tempo"],
"A storm cuts off North Pier Institute. Search the labs for missing colleagues and work out why the security log says you’ve already left.":["一場暴風雨令北碼頭研究所與外界失去聯絡。搜索實驗室，尋找失蹤的同事，查明為何保安紀錄顯示你早已離開。","一场暴风雨令北码头研究所与外界失去联络。搜索实验室，寻找失踪的同事，查明为何保安记录显示你早已离开。"],"A red warning light in the corridor at North Pier Institute":["北碼頭研究所走廊上的紅色警示燈","北码头研究所走廊上的红色警示灯"],"Play Dead Air":["玩 Dead Air","玩 Dead Air"],"Dead Air (WIP)":["Dead Air（開發中）","Dead Air（开发中）"],"Resolution: Low Water · Original cut":["Resolution: Low Water · 初版","Resolution: Low Water · 初版"],
"Howard HW Chan | Neuroscience & Research Management": ["Howard HW Chan | 神經科學與科研管理", "Howard HW Chan | 神经科学与科研管理"],
    "hiuwo – play the gymnastics game": ["hiuwo – 玩體操小遊戲", "hiuwo – 玩体操小游戏"],
    "Click to play!": ["按一下開始玩！", "点击开始玩！"],
    "Home": ["首頁", "首页"],
    "My Work": ["我的工作", "我的工作"],
    "Games": ["遊戲", "游戏"],
    "Apps": ["應用程式", "应用程序"],
    "Let's connect": ["聯絡我", "联系我"],
    "Perform a move": ["做出體操動作", "做出体操动作"],
    "Close gymnastics game": ["關閉體操遊戲", "关闭体操游戏"],
    "Hong Kong": ["香港", "香港"],
    "I manage a neuroscience lab at the University of Hong Kong. Outside the lab, I create music, practise gymnastics, and turn ideas into games and apps.": ["我在香港大學管理一所神經科學實驗室。工作以外，我創作音樂、練體操，也把想法變成遊戲和應用程式。", "我在香港大学管理一所神经科学实验室。工作以外，我创作音乐、练体操，也把想法变成游戏和应用程序。"],
    "Explore my work": ["了解我的工作", "了解我的工作"],
    "Play with the cat and shapes": ["跟黑貓和幾何圖形互動", "跟黑猫和几何图形互动"],
    "Projects": ["作品", "作品"],
    "Music": ["音樂", "音乐"],
    "Coming soon": ["即將推出", "即将推出"],
    "Art": ["藝術", "艺术"],
    "My work": ["我的工作", "我的工作"],
    "Interactive lab illustrations": ["實驗室互動插畫", "实验室互动插画"],
    "Play with the octopus": ["跟章魚玩", "跟章鱼玩"],
    "Focus the microscope": ["調校顯微鏡焦距", "调整显微镜焦距"],
    "Make the mice scurry": ["讓小鼠跑起來", "让小鼠跑起来"],
    "Record an excitatory postsynaptic potential (EPSP)": ["記錄興奮性突觸後電位（EPSP）", "记录兴奋性突触后电位（EPSP）"],
    "I manage neuroscience labs and build tools for researchers. My work has taken me from studying how mice see depth to working with stroke patients and setting up a facility for octopus research.": ["我管理神經科學實驗室，也為研究人員開發工具。我研究過小鼠如何感知遠近，在中風診所跟進病人，現在還參與籌建研究章魚的設施。", "我管理神经科学实验室，也为研究人员开发工具。我研究过小鼠如何感知远近，在中风诊所跟进患者的康复情况，现在还参与筹建研究章鱼的设施。"],
    "One of my side projects was a 3D model of a nasopharyngeal swab for cancer testing. The project won a gold medal at the 49th International Exhibition of Inventions Geneva.": ["我參與過的一個副項目，是為癌症檢測用的鼻咽拭子建立三維模型。這個項目在第49屆日內瓦國際發明展獲得金獎。", "我参与过的一个副项目，是为癌症检测用的鼻咽拭子建立三维模型。这个项目在第49届日内瓦国际发明展获得金奖。"],
    "My research on ORCID": ["在 ORCID 查看我的研究", "在 ORCID 查看我的研究"],
    "Experience": ["工作經驗", "工作经验"],
    "2025 – present": ["2025 至今", "2025 至今"],
    "Technical (Laboratory) Manager": ["技術經理（實驗室）", "技术经理（实验室）"],
    "University of Hong Kong": ["香港大學", "香港大学"],
    "I manage the JC STEM Lab of Neural Computation, where we study how the brain processes information. I help researchers set up experiments with mice, octopuses and human brain tissue.": ["我負責管理 JC STEM 神經計算實驗室。我們研究大腦如何處理資訊，而我協助研究團隊設計和搭建實驗系統，研究小鼠、章魚和人類腦組織。", "我负责管理 JC STEM 神经计算实验室。我们研究大脑如何处理信息，而我协助研究团队设计和搭建实验系统，研究小鼠、章鱼和人类脑组织。"],
    "Lab management, equipment and teaching": ["實驗室管理、儀器與教學", "实验室管理、仪器与教学"],
    "I coordinate recruitment, grants, purchasing, safety and ethics approvals, and represent the lab with university teams and external partners.": ["我統籌招聘、研究經費、採購、安全及倫理審批事宜，並代表實驗室與校內部門及校外夥伴合作。", "我统筹招聘、研究经费、采购、安全及伦理审批事宜，并代表实验室与校内部门及校外伙伴合作。"],
    "I bring new equipment into use, from two-photon microscopes to Neuropixels probes and patch-clamp systems. I also develop facilities for octopus care and behavioural studies.": ["我負責引進和啟用雙光子顯微鏡、Neuropixels 探針及膜片鉗系統等儀器，也為飼養章魚和研究其行為籌建設施。", "我负责引进和启用双光子显微镜、Neuropixels 探针及膜片钳系统等仪器，也为饲养章鱼和研究其行为筹建设施。"],
    "I teach medical students how to test hearing and map a patient’s visual field.": ["我教醫科學生如何測試聽力和量度病人的視野範圍。", "我教医科学生如何测试听力和测量病人的视野范围。"],
    "Scientific Officer": ["科學主任", "科学主任"],
    "Hong Kong Polytechnic University": ["香港理工大學", "香港理工大学"],
    "I helped run PolyU’s University Research Facility in Behavioral and Systems Neuroscience. I managed its animal research equipment and trained researchers to study behaviour, image the brain and record neural activity.": ["我協助管理理大的行為與系統神經科學研究設施（UBSN），負責動物研究儀器，並培訓研究人員如何觀察行為、進行腦部成像和記錄神經活動。", "我协助管理理大的行为与系统神经科学研究设施（UBSN），负责动物研究仪器，并培训研究人员如何观察行为、进行脑部成像和记录神经活动。"],
    "Facility operations, policy and outreach": ["設施營運、使用政策與推廣", "设施营运、使用政策与推广"],
    "I managed equipment bookings and billing, arranged repairs and upgrades, and ran seminars and hands-on training for new users.": ["我管理儀器預約和收費，安排維修及升級，並為新用戶舉辦講座和實習培訓。", "我管理仪器预约和收费，安排维修及升级，并为新用户举办讲座和实习培训。"],
    "I wrote the facility’s performance and usage reports, analysed user feedback and helped shape the rules for using shared equipment.": ["我撰寫設施表現和使用情況報告，分析用戶意見，並參與制定共用儀器的使用守則。", "我撰写设施表现和使用情况报告，分析用户意见，并参与制定共用仪器的使用守则。"],
    "I managed the website, edited the quarterly newsletter and designed the facility’s branding and maps. I also organised open days and led tours for visiting researchers and officials.": ["我管理網站、編輯季刊、設計品牌視覺和導覽地圖，也籌辦開放日，帶領到訪的研究人員和政府官員參觀。", "我管理网站、编辑季刊、设计品牌视觉和导览地图，也筹办开放日，带领到访的研究人员和政府官员参观。"],
    "Stroke clinic management and clinical research": ["中風診所管理與臨床研究", "中风诊所管理与临床研究"],
    "Chinese University of Hong Kong · Prince of Wales Hospital": ["香港中文大學 · 威爾斯親王醫院", "香港中文大学 · 威尔斯亲王医院"],
    "I coordinated stroke studies, from recruiting patients on the wards and arranging brain scans to assessing balance, cognition and recovery in the clinic.": ["我統籌中風研究，在病房招募病人、安排腦部掃描，並在診所評估病人的平衡力、認知能力和康復進度。", "我统筹中风研究，在病房招募病人、安排脑部扫描，并在诊所评估病人的平衡力、认知能力和康复进度。"],
    "Clinical trials, patient data and training": ["臨床試驗、病人數據與培訓", "临床试验、病人数据与培训"],
    "I coordinated a colchicine trial with ward and pharmacy staff and handled ethics applications and trial registration.": ["我與病房和藥劑部同事協調秋水仙鹼臨床試驗，負責申請倫理審批及登記試驗。", "我与病房和药剂部同事协调秋水仙碱临床试验，负责申请伦理审批及登记试验。"],
    "I helped build the stroke biobank and used R and MATLAB to analyse hospital records for studies of stroke and blood thinners.": ["我協助建立中風生物樣本庫，並利用 R 和 MATLAB 分析醫院病歷，研究中風與抗凝血藥物的關係。", "我协助建立中风生物样本库，并利用 R 和 MATLAB 分析医院病历，研究中风与抗凝血药物的关系。"],
    "I trained junior staff in clinic and lab procedures and taught medical students how to work with databases and write code.": ["我培訓新同事掌握診所和實驗室的工作流程，也教醫科學生使用數據庫和編寫程式。", "我培训新同事掌握诊所和实验室的工作流程，也教医科学生使用数据库和编写程序。"],
    "Postdoctoral Fellow": ["博士後研究員", "博士后研究员"],
    "Gerald Choa Neuroscience Centre · Chinese University of Hong Kong": ["香港中文大學 · Gerald Choa Neuroscience Centre", "香港中文大学 · Gerald Choa Neuroscience Centre"],
    "I developed ways to return to the same area of the brain over time, so we could repeatedly image neurons and record their electrical activity.": ["我開發了能夠長期觀察同一腦區的技術，讓我們可以反覆拍攝神經元影像，並記錄其電活動。", "我开发了能够长期观察同一脑区的技术，让我们可以反覆拍摄神经元影像，并记录其电活动。"],
    "Imaging methods and neuroscience education": ["成像技術與神經科學教育", "成像技术与神经科学教育"],
    "I worked on optical windows and miniature implanted lenses for two-photon imaging, trained lab users and led lab tours.": ["我研究如何利用光學窗口和植入式微型透鏡進行雙光子成像，也培訓實驗室使用者和帶領參觀。", "我研究如何利用光学窗口和植入式微型透镜进行双光子成像，也培训实验室使用者和带领参观。"],
    "Alongside my research, I taught neuroscience to secondary school students preparing for the Hong Kong and International Brain Bee competitions.": ["研究之餘，我為準備參加香港及國際 Brain Bee 腦神經科學大賽的中學生講授神經科學。", "研究之余，我为准备参加香港及国际 Brain Bee 脑神经科学大赛的中学生讲授神经科学。"],
    "Education": ["學歷", "学历"],
    "PhD": ["哲學博士", "哲学博士"],
    "Biomedical Sciences · Chinese University of Hong Kong": ["生物醫學科學 · 香港中文大學", "生物医学科学 · 香港中文大学"],
    "BSc": ["理學士", "理学学士"],
    "Neuroscience · University of Bristol": ["神經科學 · 英國布里斯托大學", "神经科学 · 英国布里斯托大学"],
    "Footer concert": ["頁尾音樂會", "页尾音乐会"],
    "Play Petzold’s Minuet in G major. Tap on time to gain listeners. Wrong taps and missed notes cost one listener each.": ["演奏佩措爾德的《G 大調小步舞曲》。跟着節拍點按就會吸引觀眾，按錯或漏拍則會失去一位觀眾。", "演奏佩措尔德的《G 大调小步舞曲》。跟着节拍点击就会吸引观众，按错或漏拍则会失去一位观众。"],
    "Minuet in G major · Play": ["G 大調小步舞曲 · 開始", "G 大调小步舞曲 · 开始"],
    "Minuet in G major": ["G 大調小步舞曲", "G 大调小步舞曲"],
    "Music may play even in silent mode. Check your media volume before you start.": ["即使手機已設為靜音，音樂仍可能會播放。開始前請先檢查媒體音量。", "即使手机已设为静音，音乐仍可能会播放。开始前请先检查媒体音量。"],
    "Cancel": ["取消", "取消"],
    "Play with sound": ["開啟聲音並開始", "开启声音并开始"],
    "Stop": ["停止", "停止"],
    "Sound on": ["聲音已開", "声音已开"],
    "Pause motion": ["暫停動畫", "暂停动画"],
    "Games — Howard HW Chan": ["遊戲 — Howard HW Chan", "游戏 — Howard HW Chan"],
    "Play Typing of the Cat": ["玩 Typing of the Cat", "玩 Typing of the Cat"],
    "A ginger cat asking for the Cangjie key for 水 above a pixel skyline": ["像素城市上方的橘貓正在問「水」對應哪個倉頡鍵", "像素城市上方的橘猫正在问「水」对应哪个仓颉键"],
    "Typing · 倉頡": ["打字練習 · 倉頡", "打字练习 · 仓颉"],
    "Feed a rooftop cat by matching Cangjie roots to English keys. Reverse the challenge or try 111 Traditional Chinese characters.": ["把倉頡字根配對到英文字母鍵，餵飽天台上的貓。也可以反過來猜字根，或挑戰輸入 111 個繁體字。", "把仓颉字根配对到英文字母键，喂饱屋顶上的猫。也可以反过来猜字根，或挑战输入 111 个繁体字。"],
    "Play Neko Kekkai": ["玩 Neko Kekkai", "玩 Neko Kekkai"],
    "Neko Kekkai — ginger cat in an eerie rainy Japanese street": ["Neko Kekkai — 橘貓走在詭異的日本雨夜街頭", "Neko Kekkai — 橘猫走在诡异的日本雨夜街头"],
    "Folklore mystery · Reflex duels": ["民間傳說解謎 · 反應對決", "民间传说解谜 · 反应对决"],
    "Explore six eerie Japanese places, recover forgotten keepsakes, dress your cat, uncover disguised yokai and seal them after animated swipe-only duels. Collect 60 everyday-life photographs, five endings and six spirit biographies.": ["帶着貓咪探索日本六個詭異的地方，找回失落的紀念品、替貓咪換裝，識破妖怪的偽裝，再滑動螢幕決鬥，把妖怪封印。收集 60 張日常照片、五個結局和六篇妖怪傳記。", "带着猫咪探索日本六个诡异的地方，找回失落的纪念品、替猫咪换装，识破妖怪的伪装，再滑动屏幕决斗，把妖怪封印。收集 60 张日常照片、五个结局和六篇妖怪传记。"],
    "Play Chick Shift": ["玩 Chick Shift", "玩 Chick Shift"],
    "Chick Shift arcade game preview": ["Chick Shift 街機遊戲預覽", "Chick Shift 街机游戏预览"],
    "Arcade simulation": ["街機模擬", "街机模拟"],
    "Microphone optional": ["可選用麥克風", "可选用麦克风"],
    "Sort chicks against the clock. Blow into your microphone to reveal their features and see how many you can correctly identify.": ["限時為小雞分辨雌雄。向麥克風吹氣，讓小雞露出特徵，看看你能答對多少隻。", "限时为小鸡分辨雌雄。向麦克风吹气，让小鸡露出特征，看看你能答对多少只。"],
    "Play DEAD SHIFT RED": ["玩 DEAD SHIFT RED", "玩 DEAD SHIFT RED"],
    "DEAD SHIFT RED hand-painted psychological horror game preview": ["DEAD SHIFT RED 手繪心理恐怖遊戲預覽", "DEAD SHIFT RED 手绘心理恐怖游戏预览"],
    "Survival horror": ["生存恐怖", "生存恐怖"],
    "7 chapters · RED v0.5": ["共 7 章 · RED v0.5", "共 7 章 · RED v0.5"],
    "The longer way home. A hand-painted horror rail shooter with roaming enemies, destructible protective gear, anatomical weak points and a newly rebuilt Hong Kong wet market.": ["今晚，繞遠路回家。這款手繪恐怖軌道射擊遊戲帶你走進重新打造的香港街市。小心四處遊蕩的敵人，打破護具，瞄準身體弱點。", "今晚，绕远路回家。这款手绘恐怖轨道射击游戏带你走进重新打造的香港街市。小心四处游荡的敌人，打破护具，瞄准身体弱点。"],
    "Play Felis Arcana": ["玩 Felis Arcana", "玩 Felis Arcana"],
    "Felis Arcana — cat guardian and magical rune circle": ["Felis Arcana — 守護貓與符文魔法陣", "Felis Arcana — 守护猫与符文魔法阵"],
    "Magical action RPG": ["魔法動作角色扮演", "魔法动作角色扮演"],
    "Chapter I · v0.1.0": ["第一章 · v0.1.0", "第一章 · v0.1.0"],
    "Become a feline guardian of sleeping Hong Kong. Draw single-stroke runes, combine spells, recruit other cats and uncover what lurks beyond the Veil.": ["化身守護貓，守護沉睡中的香港。一筆畫出符文、組合法術、招募貓咪同伴，揭開帷幕另一端的秘密。", "化身守护猫，守护沉睡中的香港。一笔画出符文、组合法术、招募猫咪同伴，揭开帷幕另一端的秘密。"],
    "Other games": ["其他遊戲", "其他游戏"],
    "Drafts": ["草稿", "草稿"],
    "DEAD SHIFT (original)": ["DEAD SHIFT（原版）", "DEAD SHIFT（原版）"],
    "Apps — Howard HW Chan": ["應用程式 — Howard HW Chan", "应用程序 — Howard HW Chan"],
    "Open Vox Atlas": ["開啟 Vox Atlas", "开启 Vox Atlas"],
    "Sing into your microphone to see your pitch in real time, map your comfortable range and practise with guided exercises. Your voice stays on your device.": ["對着麥克風唱歌，即時查看音高，找出唱得最舒服的音域，再跟着指引練習。你的聲音只會留在裝置上。", "对着麦克风唱歌，实时查看音高，找出唱得最舒服的音域，再跟着指引练习。你的声音只会留在设备上。"],
    "Enable motion": ["啟用動畫", "启用动画"],
    "Sound off": ["聲音已關", "声音已关"],
    "Playback blocked · Retry": ["播放受阻 · 重試", "播放受阻 · 重试"],
    " · Replay": [" · 再玩一次", " · 再玩一次"],
    " protester": [" 位抗議者", " 位抗议者"],
    " protesters": [" 位抗議者", " 位抗议者"],
    " listener": [" 位觀眾", " 位观众"],
    " listeners": [" 位觀眾", " 位观众"],
    "Miss": ["漏拍", "漏拍"],
    "Off beat": ["節拍不準", "节拍不准"],
    "Tap on the ring": ["對準圓圈點按", "对准圆圈点击"],
    "Tap when the note reaches the ring": ["音符到達圓圈時點按", "音符到达圆圈时点击"],
    "Tap to restart": ["點按重新開始", "点击重新开始"],
    "Tuck": ["抱膝跳", "抱膝跳"],
    "Front flip": ["前空翻", "前空翻"],
    "Split leap": ["劈腿跳", "劈腿跳"],
    "Back flip": ["後空翻", "后空翻"],
    "Click or Space to jump": ["點按或按空白鍵跳躍", "点击或按空格键跳跃"],
    "Lv ": ["關卡 ", "关卡 "],
    "Score ": ["得分 ", "得分 "],
    "Restart": ["重新開始", "重新开始"],
    "Start a new run?": ["重新開始遊戲？", "重新开始游戏？"],
    "SHH!": ["噓！", "嘘！"],
    "BOO!": ["倒米！", "下台！"]}
  const picker=document.querySelector('#language')
  const url=new URL(location.href)
  const allowed=['en','zh-Hant','zh-Hans']
  let lang=url.searchParams.get('lang')
  try{
    if(allowed.includes(lang))localStorage.setItem('hiuwo.lang',lang)
    else lang=localStorage.getItem('hiuwo.lang')
  }catch{}
  if(!allowed.includes(lang))lang='en'
  const index=allowed.indexOf(lang)-1
  const translate=s=>strings[s]?.[index]??s
  document.documentElement.lang=picker.value=lang
  if(index>=0){
    document.title=translate(document.title)
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT)
    while(walker.nextNode()){
      const node=walker.currentNode
      const key=node.data.trim()
      if(key && Object.hasOwn(strings,key))node.data=node.data.replace(key,translate(key))
    }
    for(const attr of ['aria-label','alt']){
      document.querySelectorAll('['+attr+']').forEach(el=>el.setAttribute(attr,translate(el.getAttribute(attr))))
    }
  }
  if(index>=0||url.searchParams.has('lang')){
    document.querySelectorAll('nav a,.tiles a,.hero a[href="#about"]').forEach(a=>{
      const target=new URL(a.href)
      target.searchParams.set('lang',lang)
      a.href=target.href
    })
  }
  picker.onchange=()=>{
    const next=new URL(location.href)
    next.searchParams.set('lang',picker.value)
    next.searchParams.delete('intro')
    location.replace(next.href)
  }
  addEventListener('pageshow',e=>{
    picker.value=lang
    if(!e.persisted)return
    try{
      const saved=localStorage.getItem('hiuwo.lang')
      if(saved!==lang&&allowed.includes(saved)){
        const next=new URL(location.href)
        next.searchParams.set('lang',saved)
        location.replace(next.href)
      }
    }catch{}
  })
  return translate
})()
