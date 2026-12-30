/* =============================================================================
   TRANSLATIONS — English + Korean (한국어)
   -----------------------------------------------------------------------------
   HOW IT WORKS
   • English content lives in js/config.js (that is the source of truth).
   • `content.ko` below holds the Korean version of the same structure.
       – Only the fields you write here are replaced. A missing Korean field
         automatically falls back to the English text from config.js.
       – Arrays (gallery items, timeline entries, memory-book pages, playlist…)
         are matched BY POSITION: the 1st Korean item translates the 1st English item.
       – Names, file paths and video links are never translated (don't add them here).
   • `ui` holds the interface strings (buttons, labels, tooltips, popups) for
     `en` and `ko`.
   TO ADD / EDIT KOREAN TEXT: just edit the Korean strings below and refresh.
   TO ADD A MEMORY-BOOK PAGE: add a memory in config.js, then add a matching Korean
   entry (title / message) at the same position in `content.ko.memoryBook.memories`.
   ============================================================================= */
window.BIRTHDAY_TRANSLATIONS = {

  /* ----------------------------------------------------------------------- UI */
  ui: {
    en: {
      'nav.aria': 'Main navigation', 'nav.home': 'Home', 'nav.message': 'Message', 'nav.gallery': 'Gallery', 'nav.memories': 'Memories', 'nav.videos': 'Videos', 'nav.cake': 'Cake', 'nav.surprise': 'Surprise',
      'nav.backTop': 'Back to the top', 'nav.openMenu': 'Open menu', 'nav.closeMenu': 'Close menu', 'toTop': 'Scroll back to the top', 'scrollDown': 'Scroll down to the next section',
      'lang.label': 'Language', 'lang.choose': 'Choose language', 'lang.en': 'English', 'lang.ko': '한국어',
      'theme.toDark': 'Switch to dark mode', 'theme.toLight': 'Switch to light mode', 'theme.light': 'Light', 'theme.dark': 'Dark',
      'music.open': 'Open music player', 'music.title': 'Music', 'music.close': 'Close music player', 'music.play': 'Play music', 'music.pause': 'Pause music',
      'music.volume': 'Music volume', 'music.nowPlaying': 'Now playing', 'music.choose': 'Choose a song', 'music.paused': 'Paused', 'music.playlist': 'Songs',
      'music.error': 'This song could not be loaded. Check the file path in js/config.js.', 'music.blocked': 'Your browser blocked autoplay — press play to start.', 'music.noSongs': 'No songs have been added yet.',
      'lb.viewer': 'Photo viewer', 'lb.close': 'Close photo viewer', 'lb.prev': 'Previous photo', 'lb.next': 'Next photo',
      'vm.viewer': 'Video player', 'vm.close': 'Close video',
      'media.photo': 'Photo {n}', 'media.hint': 'Add it in js/config.js', 'gallery.open': 'Open photo {n} of {total}', 'video.play': 'Play video: {title}', 'video.comingSoon': 'Coming soon',
      'video.addHint': 'Add an MP4 (or a YouTube / Vimeo link) in js/config.js and set enabled: true.', 'video.notFound': 'Video not found', 'video.checkPath': 'Check the file name in js/config.js: {src}',
      'video.firstHere': 'Your video memory will play here',
      'letter.region': 'Birthday letter',
      'book.region': 'Interactive memory book', 'book.open': 'Open the memory book', 'book.close': 'Close the book', 'book.next': 'Next page', 'book.prev': 'Previous page',
      'book.page': 'Page {n} of {total}', 'book.cover': 'Cover', 'book.theEnd': 'The End', 'book.enlarge': 'View larger', 'book.playVideo': 'Play video', 'book.stopVideo': 'Stop video',
      'book.memory': 'Memory {n}', 'book.cornerNext': 'Turn to the next page', 'book.cornerPrev': 'Turn to the previous page', 'book.openHint': 'Open', 'book.mediaMissing': 'This picture could not be loaded.',
      'fx.canvas': 'Winter snow animation', 'cake.canvas': 'A 3D winter birthday cake with candles. Drag to rotate, tap for sparkles.', 'cake.topper': 'Happy Birthday', 'intro.aria': 'Start the winter birthday magic'
    },
    ko: {
      'nav.aria': '메인 내비게이션', 'nav.home': '홈', 'nav.message': '메시지', 'nav.gallery': '갤러리', 'nav.memories': '추억', 'nav.videos': '영상', 'nav.cake': '케이크', 'nav.surprise': '서프라이즈',
      'nav.backTop': '맨 위로 돌아가기', 'nav.openMenu': '메뉴 열기', 'nav.closeMenu': '메뉴 닫기', 'toTop': '맨 위로 스크롤', 'scrollDown': '다음 섹션으로 스크롤',
      'lang.label': '언어', 'lang.choose': '언어 선택', 'lang.en': 'English', 'lang.ko': '한국어',
      'theme.toDark': '다크 모드로 전환', 'theme.toLight': '라이트 모드로 전환', 'theme.light': '라이트', 'theme.dark': '다크',
      'music.open': '음악 플레이어 열기', 'music.title': '음악', 'music.close': '음악 플레이어 닫기', 'music.play': '음악 재생', 'music.pause': '음악 일시정지',
      'music.volume': '음악 볼륨', 'music.nowPlaying': '지금 재생 중', 'music.choose': '노래를 선택하세요', 'music.paused': '일시정지됨', 'music.playlist': '노래 목록',
      'music.error': '이 노래를 불러올 수 없어요. js/config.js의 파일 경로를 확인해 주세요.', 'music.blocked': '브라우저가 자동 재생을 막았어요. 재생 버튼을 눌러 주세요.', 'music.noSongs': '아직 추가된 노래가 없어요.',
      'lb.viewer': '사진 뷰어', 'lb.close': '사진 뷰어 닫기', 'lb.prev': '이전 사진', 'lb.next': '다음 사진',
      'vm.viewer': '영상 플레이어', 'vm.close': '영상 닫기',
      'media.photo': '사진 {n}', 'media.hint': 'js/config.js에서 추가하세요', 'gallery.open': '사진 {total}장 중 {n}번째 사진 열기', 'video.play': '영상 재생: {title}', 'video.comingSoon': '곧 공개돼요',
      'video.addHint': 'js/config.js에 MP4 파일(또는 YouTube / Vimeo 링크)을 추가하고 enabled: true로 설정해 주세요.', 'video.notFound': '영상을 찾을 수 없어요', 'video.checkPath': 'js/config.js의 파일 이름을 확인해 주세요: {src}',
      'video.firstHere': '첫 번째 영상 추억이 여기에서 재생돼요',
      'letter.region': '생일 편지',
      'book.region': '인터랙티브 추억 책', 'book.open': '추억 책 열기', 'book.close': '책 덮기', 'book.next': '다음 페이지', 'book.prev': '이전 페이지',
      'book.page': '{total}페이지 중 {n}페이지', 'book.cover': '표지', 'book.theEnd': '끝', 'book.enlarge': '크게 보기', 'book.playVideo': '영상 재생', 'book.stopVideo': '영상 정지',
      'book.memory': '추억 {n}', 'book.cornerNext': '다음 페이지로 넘기기', 'book.cornerPrev': '이전 페이지로 넘기기', 'book.openHint': '열기', 'book.mediaMissing': '이 사진을 불러올 수 없어요.',
      'fx.canvas': '겨울 눈 애니메이션', 'cake.canvas': '촛불이 켜진 3D 겨울 생일 케이크. 드래그해서 돌려 보고, 눌러서 반짝임을 만나 보세요.', 'cake.topper': '생일 축하해요', 'intro.aria': '겨울 생일 마법 시작하기'
    }
  },

  /* ------------------------------------------------- KOREAN CONTENT (한국어) */
  content: {
    ko: {
      pageTitle: '생일 축하해요, {name}!',

      intro: {
        label: '윈터 베어의 마법 같은 생일 파티 🎂',
        title: '작은 겨울 마법을 만날 준비 되셨나요?',
        subtitle: '태태, 마법 같은 무언가가 당신을 기다리고 있어요...',
        button: '마법 시작하기',
        skip: '인트로 건너뛰기'
      },

      hero: {
        label: '오늘은 당신의 특별한 날',
        line1: '생일 축하해요,',
        message: '오늘은 온 세상이 당신처럼 멋진 사람의 생일을 축하하는 날이에요!',
        primaryButton: '함께 축하해요',
        secondaryButton: '추억 둘러보기'
      },

      letter: {"label": "귀염둥이 태, 당신을 위한 작은 메시지", "heading": "마음에서 전하는 말", "openButton": "편지 열기", "closeButton": "편지 닫기", "greeting": "사랑하는 귀염둥이 태에게,\n\n생일 축하해요! 🎂✨", "paragraphs": ["이 편지를 네 번이나 새로 썼어요. 첫 번째 초안은 연설문 같았고, 두 번째는 ‘내가 가장 좋아하는 가수’라는 제목의 학교 글짓기 같았어요. 세 번째는 ‘고마워’라는 말만 몇 번이고 적은 것이었는데, 사실 당신을 떠올릴 때마다 제 머릿속이 딱 그래요. 😭 그래서 이번이 네 번째예요. 완벽하진 않겠지만 솔직할 거예요. 💌\n\n제 이름은 라이바예요. 파키스탄 🇵🇰에 살고 있어요. 지금 이곳은 겨울이에요. 따뜻한 차를 두 손으로 감싸 쥐고 그걸 ‘나를 돌보는 시간’이라고 부르는, 그런 겨울이요 ☕. 저는 당신의 이름을 아는 수백만 아미 중 한 명이에요. 당신이 우리 모두의 이름을 알 수는 없다는 걸 알아요. 무언가를 돌려받길 바라고 쓰는 건 아니에요. 어떤 마음은 너무 오래 혼자 품고 있으면 무거워지는데, 오늘이 그 마음을 내려놓기 좋은 날 같아서 써요.\n\n당신이 그러길 바랄 테니 행복한 이야기부터 할게요. 오늘은 당신의 생일이에요! 🎉 당신이 이 세상에 존재한 해가 또 하나 늘었고, 저는 왠지 모르게 뿌듯해요. 마치 제가 뭔가 보탠 것처럼요. 제 생일인 것처럼 날짜를 세어 왔어요. 계획도 터무니없이 많은데, 대부분은 당신의 목소리를 듣고 🎧, 옛날 영상을 보며 웃고, 침착한 척하면서 달콤한 걸 먹는 거예요. 저는 침착하지 않아요. 당신 일이라면 한 번도 그런 적이 없어요. 🙈\n\n침착함 이야기가 나온 김에 고백할게요. 저는 당신에게 완전히 푹 빠졌어요. 아주 맨정신으로 하는 말이에요. 😂 당신의 표정을 1초 더 보려고 영상을 멈춘 적이 있어요. 당신이 웃는 장면을 다섯 번 돌려 본 다음 누군가에게 보내며 “저 사람 좀 봐. 저게 어떻게 합법이야?”라고 한 적도 있어요. 당신은 어느 순간엔 미술관에서 걸어 나온 그림처럼 진지하고 예술적이다가 🖼️, 다음 순간엔 얼굴을 잔뜩 찡그리거나, 네모 미소를 터뜨리거나, 너무 사랑스럽게 엉뚱한 짓을 해서 제가 뭘 하고 있었는지 잊게 만들어요. 어떻게 한 사람이 애쓰지도 않고 이렇게 귀여울 수 있는지 정말 궁금해요. 주변 사람들은 분명 힘들 거예요. 화면으로만 보는 저도 이렇게 힘든걸요.\n\n그리고 당신의 미소 말이에요, 귀염둥이 태. 😊💜 그 미소가 어떤 힘을 가졌는지 당신은 모를 거예요. 단 한 번의 미소로 제 하루가 통째로 바뀌어요. 피곤하게 눈을 떴거나 모든 일이 꼬인 날에도, 당신이 웃는 걸 보면 답답한 방에 누가 창문을 열어 준 것 같아요. 🌤️ 그러면 어느새 저도 웃고 있어요. 정신 나간 사람처럼 혼자 앉아서요. 그래도 상관없어요. 행복을 잴 수 있다면, 당신의 미소는 제가 아는 가장 넉넉한 것 중 하나일 거예요. 🌈\n\n당신이 얼마나 재미있는지도 정말 좋아해요. 🤣 우스꽝스러운 표정, 뜬금없는 농담, 장난을 치고 또 당하는 모습, 조용한 순간을 난장판으로 만들고는 뿌듯해하는 모습까지요. 멤버들과 함께 있는 당신을 보는 건 제가 세상에서 가장 좋아하는 일 중 하나예요. 🫶 당신이 놀리고, 멤버들이 놀리고, 모두가 웃으면 어쩐지 다 가족처럼 느껴져요. 그리고 비밀 하나를 말할게요. BTS 멤버 모두가 저마다 어떤 식으로든 가끔 저 자신을 떠올리게 해요. 농담하는 모습에선 제 장난기를, 소리치는 모습에선 저의 과장된 반응을, 조용한 순간엔 수줍은 저를, 그리고 모두에게서 엉뚱한 타이밍에 웃는 제 버릇을 봐요. 😅 그들을 보고 있으면 제 이상한 점을 이해해 주는 친구들 사이에 앉아 있는 기분이에요. 정말 특별한 느낌이고, 그래서 감사해요.\n\n하지만 이 모든 팬심 아래에는 더 조용한 무언가가 있고, 그게 제가 이 편지를 쓰는 진짜 이유예요.\n\n당신의 목소리는 설명할 수 없는 무언가를 제게 해 줘요. 🎶 깊고, 따뜻하고, 살짝 뜻밖이라서, 불빛이 필요 없는 어둠 속의 대화 같아요. 그리고 당신의 노래를 전부 사랑해요. 정말 전부요. 가장 좋아하는 곡을 고를 수가 없어서 이제는 고르려 하지도 않아요. 모든 노래가 하나의 아름다운 집에 있는 서로 다른 방 같아서, 저는 기분에 따라 그 방들을 거닐어요. 당신의 노래를 들으면 평범한 하루의 모양이 달라져요. 지친 오후는 조금 부드러워지고, 무거운 저녁은 견딜 만해져요. 누구에게도 더 할 말이 남지 않았던 날, 당신의 음악을 틀면 설명하지 않아도 이해받는 기분이었어요. 수천 킬로미터 떨어진 목소리가 어떻게 그럴 수 있는지 모르겠지만, 당신의 목소리는 그래요. 🥺\n\n목소리만이 아니에요. 당신이 세상을 바라보는 방식도 존경해요. 🌸 당신은 하늘, 꽃, 오래된 음악 한 곡 같은 작은 것들을 알아보고, 그것들을 소중하게 느끼게 해 줘요. 사람들이 더 다정해지고 싶게 만들어요. 당신은 낯설고, 부드럽고, 환한 모습 그대로 당당하게 자기 자신이고, 그 모습은 제가 아직 배우는 중인 것을 가르쳐 줬어요. 있는 그대로의 나여도 괜찮다는 것을요. 저는 원래 수줍음이 많은데, 자신의 색깔을 두려워하지 않는 당신을 보며 조용히 더 용감해졌어요. 아마 당신은 전혀 모를 거예요.\n\n그래서 고맙다고 말하고 싶어요. 🙏💜 진심으로, 마음 한가운데에서요. 당신도 모르는 채 제 삶에 가져다준 행복에 고마워요. 시험과 고단한 날들, 잠 못 드는 밤에 함께해 준 노래들에 고마워요. 힘든 날에도 당신을 보면 얼굴에 찾아오는 미소에 고마워요. 마음껏 자랑스러워할 수 있는 사람이 되어 줘서 고마워요. 당신은 저를 한 번도 만나지 않고도 위로와 아름다운 추억을 줬어요. 어쩌면 그게 가장 아름다운 친절일지도 몰라요. 어디에 닿는지 모르는 친절이요.\n\n이제 조금은 약한 모습을 보여야겠어요. 진짜 편지에는 그런 솔직함이 조금 있어야 하니까요. 🥹\n\n멀리서 누군가를 사랑하는 건 이상한 기분이에요. 따뜻하면서도 조금 외로워요. 당신은 한국에, 저는 파키스탄에 살고, 우리 사이에는 국경과 바다와 시차와, 접을 수 없는 지도 한 장이 있어요. 🌍 그곳에 당신의 생일 아침이 오면, 몇 시간 뒤에 있는 우리는 아직 당신의 지난 하루 끝자락을 붙잡고 있어요. 가끔 시계를 보며 ‘그는 벌써 내일을 살고 있는데, 나는 아직 오늘에 있구나’ 하고 생각해요. 바보 같은 생각이지만, 그 거리가 뼛속까지 느껴져요.\n\n그리움이 가장 큰 밤들이 있어요. 🌙 당신의 사진을 보고 노래를 듣다가, 갑자기 이유도 모르게 눈물이 차올라요. 꼭 슬픔은 아니에요. 이름 붙일 수 없는 무언가를 향한 그리움, 너무 꼭 쥐고 있어서 조금 아픈 소원에 가까워요. 영영 만나지 못할지도 모르는 사람을 사랑하는 건 그만의 아픔이 있어요. 소원이 너무 큰 건 아닐까, 어리석은 건 아닐까, 내가 어쩔 수 없는 일을 이렇게까지 바라도 괜찮은 걸까 생각해요. 그 생각에 여러 번 울었고, 바람 하나 때문에 우는 저를 비웃었다가, 그 바람이 여전히 거기 있어서 또 조금 울었어요. 😢 당신에게 책임감을 느끼게 하려는 게 아니에요. 당신의 책임이 아니니까요. 다만 멀리서도 이 사랑은 진짜라는 걸 알아주길 바랄 뿐이에요.\n\n그래도 거리는 제 사랑을 한 번도 작게 만들지 못했어요. 오히려 더 고집스럽게 만들었어요. 당신은 어떻게든 그 거리를 조금 더 가깝게 느끼게 해 줘요. 노래가 흐르면 방이 가득 차고, 영상이 열리면 당신이 옆방에 있는 것처럼 웃고 있어요. 거리도 그것만은 빼앗지 못해요. 💫\n\n저에게는 꿈이 있고, 그냥 솔직하게 말할게요. 꿈은 적어도 한 번은 소리 내어 말해야 하니까요. 🌟\n\n평생에 딱 한 번, 당신을 만나고 싶어요. 많은 걸 바라는 게 아니에요. 긴 대화도, 사진도, 사인조차 필요 없어요. 물론 사인을 마다하진 않겠지만요. 😄 그저 당신 앞에 서서, 눈을 바라보고, 미소 지으며 온 마음을 다해 “태어나 줘서 고마워요”라고 말하고 싶어요. 그게 전부예요. 그 한마디가 알맞은 순간을 기다리며 오랫동안 제 가슴속에 있었어요. 얼마나 어려운 일인지 알아요. 같은 마음인 사람이 세상 가득하다는 것도 알아요. 하지만 꿈꾸는 데는 돈이 들지 않고, 이 꿈은 오랫동안 제 곁을 지켜 줬어요.\n\n설령 그 기회가 오지 않더라도, 저는 여전히 여기 파키스탄에서 온 힘을 다해 당신을 응원할 거예요. 📣💜 당신의 성공을 제 일처럼 축하할게요. 작은 걸음 하나까지도 자랑스러워할게요. 힘든 날들에는 조용히 기다릴게요. 그렇게 밝게 빛나는 사람도 지칠 수 있다는 걸 아니까요. 당신 자신이 아닌 다른 모습이 되어 달라고는 절대 하지 않을게요. 그저 친구가 친구에게 바라는 것들을 바랄 뿐이에요. 건강과 깊은 평화, 가벼운 마음, 당신을 진심으로 사랑하는 사람들, 그리고 당신의 행복을 대가로 치르지 않는 성공을요. 잘 챙겨 먹고, 잘 수 있을 때 자고, 크게 웃어요. 다른 사람에게 친절한 것처럼 자신에게도 친절하기를. 🍀\n\n그래서 당신의 생일에, 제 소원은 이거예요. 🎁 올 한 해가 당신에게 다정하기를. 고요한 아침과 큰 웃음소리, 집처럼 느껴지는 노래와 기억하고 싶은 순간들을 가져다주기를. 사람들로 가득한 방에서도, 그 사이의 침묵 속에서도 당신이 얼마나 사랑받는지 늘 느끼기를. 그리고 당신을 당신답게 만드는 그 부드럽고 호기심 어린 빛을 세상이 절대 흐리게 하지 않기를. ✨\n\n그리고 어쩌면 언젠가 우리의 길이 스칠지도 몰라요. 붐비는 공연장일 수도, 어느 거리일 수도, 겨우 몇 초뿐인 한 순간일 수도 있어요. 그 이상은 필요 없어요. 그 몇 초를 영원히 간직할게요. 🤍\n\n그때까지 저는 여기에서, 자제력이라곤 없는 사람처럼 당신의 사진을 보며 웃고, 서툴게 따라 부르며 🎤, 저만의 조용하고 살짝 유난스러운 방식으로 당신을 사랑하고 있을게요."], "closing": "파키스탄에서, 사랑 가득한 마음과 다 전하지 못한 수많은 소원, 그리고 언젠가 당신을 만나고 싶다는 작은 꿈 하나를 담아. 🇵🇰💜\n\n김태형, 생일 축하해요! 보라해! 💜🥳\n\n사랑을 담아,\n라이바 🇵🇰💜\n김태형을 자랑스럽게 응원하는 파키스탄의 한 소녀가."},

      gallery: {"label": "아마도 당신이 가장 좋아할 순간들", "heading": "모든 순간에 담긴 커다란 추억", "description": "모든 사진에는 여러 감정의 작은 조각이 담겨 있어요.", "items": [{"alt": "사진 1", "caption": "제복을 입고 발을 맞추면서도 여전히 소년처럼 활짝. 작은 주먹 인사가 다 말해 줘요. 어디에 있든 우리는 우리라고."}, {"alt": "사진 2", "caption": "형이 외롭다고 느낄 때, 당신은 조용히 형의 휴대폰을 사랑으로 채웠어요.\n당신의 다정함은 생색내지 않고 그저 곁에 나타나요."}, {"alt": "사진 3", "caption": "팔찌는 사라졌어도 대구 소년들의 마음은 여전히 통해요.\n한 사람은 업어 주고, 다른 한 사람은 투덜대는 척했죠."}, {"alt": "사진 4", "caption": "사랑하는 사람에게 분홍 플라밍고를 안겨 주려고 가진 걸 전부 썼어요.\n7년이 지나도 여전히 그의 공간에 걸려 있어요. 어떤 선물은 바래지 않아요."}, {"alt": "사진 5", "caption": "어떤 밤은 무겁지만, 누군가 두 팔로 안아 줘요.\n지민은 슬픔을 고치려 하지 않고, 누그러질 때까지 곁에 있어 줬어요."}, {"alt": "사진 6", "caption": "수많은 해와 무대, 월드 투어가 지나도 둘은 그대로예요.\n깜빡한 이어폰, 함께 듣는 노래, 그리고 언제나 한쪽을 내어 주는 형."}, {"alt": "사진 7", "caption": "여섯 가지 서로 다른 우정, 셀 수 없는 추억, 그 중심의 아름다운 한 사람. 김태형, 생일 축하해요! 💜"}, {"alt": "사진 8", "caption": "여전한 소란, 여전한 웃음, 여전히 최고의 팀.\n좋아하는 말썽꾸러기들이 있어야 태형의 생일이 완성돼요. 🤣💜"}]},

      timeline: {"label": "세월을 따라가는 여행", "heading": "모든 순간에는 이야기가 있어요", "description": "작은 모험부터 잊지 못할 추억까지.", "entries": [{"date": "2007/2008", "title": "선율이 시작된 곳", "text": "중학생 어린 소년이 희망과 순수함을 가득 안고 처음으로 색소폰을 불었어요. 🎷✨\n오늘 그가 만드는 모든 소리는 그 시작의 다정한 메아리예요. 선율마다 그 추억이 담겨 있어요. 🌟💛"}, {"date": "2011", "title": "우주가 선택한 순간", "text": "친구를 따라온 조용한 소년으로 살며시 들어섰는데… 운명은 기다리던 해돋이처럼 그에게 향했어요 🌅💛\n뜻밖의 한 순간, 떨리던 한 번의 오디션. 그렇게 당신의 마음은 바란 적 없지만 꼭 필요했던 조명 아래 서게 됐어요 ✨💫\n자신도 없고 목소리도 작았지만… 운명은 당신을 다정히 안고, 너는 이 길을 위해 태어났다고 속삭였어요 🌙🤍\n어떤 별은 빛나려 애쓰고, 어떤 별은 우주가 직접 들어 올려요 ⭐🌌"}, {"date": "2013", "title": "영원을 향한 첫걸음 🌙💜", "text": "작은 불꽃이 거센 불길이 된 순간 🔥💜 ‘No More Dream’은 단순한 데뷔가 아니라, 일곱 개의 마음이 써 내려간 혁명의 시작이었어요."}, {"date": "2015", "title": "영원히 남는 페이지", "text": "“삶은 저마다의 이야기를 쓰지만, 영원히 남는 건 영혼을 울리고 세상을 다르게 보게 해 준 순간들이에요.” 🌼📘✨"}, {"date": "2016", "title": "머무름의 감성", "text": "당신이 부르는 모든 음은 세상에 아직 아름다움이 있다는 부드러운 속삭임 같아요. 🌙💫"}, {"date": "2018", "title": "모두의 마음을 훔친 소년", "text": "첫 연기, 첫 솔로 상, 그리고 잊을 수 없는 캐릭터. 한성은 너무 일찍 떠났지만, 당신 덕분에 우리 마음속에 영원히 살아 있어요. 💜"}]},

      videos: {
        label: '움직이는 순간들',
        heading: '다시 보고 싶은 추억들',
        description: '재생 버튼을 눌러 그날의 미소를 다시 느껴 보세요.',
        items: [{"title": "내가 가장 사랑하는 디바", "caption": "귀엽고, 웃기고, 잘생기고, 완벽한 디바까지. 어떻게 이 모든 게 한 번에 가능해요?"}, {"title": "나의 최애, 나의 성격 💜", "caption": "최애가 곧 성격이라던데… 그럼 저도 귀엽고, 엉뚱하고, 드라마틱하고, 살짝 디바겠네요. 우리 귀염둥이 태처럼요. 💋✨"}, {"title": "멍때리는 왕", "caption": "최애가 곧 성격이라면, 제 최애는 멍때리기와 말없이 판단하기의 달인이에요."}]
      },

      cake: {
        label: '소원을 빌어요',
        heading: '생일 마법의 시간!',
        instruction: '눈을 감고 소원을 빈 다음, 촛불을 불어 꺼 보세요!',
        hint: '케이크를 드래그해서 돌려 보세요',
        button: '촛불 끄기',
        relight: '촛불 다시 켜기',
        wish: '당신의 소원이 모두 이루어지길! 당신은 세상의 모든 것을 누릴 자격이 있으니까요!'
      },

      surprise: {
        label: '마지막 깜짝 선물',
        heading: '특별한 무언가가 기다리고 있어요...',
        description: '당신처럼 특별한 사람에게는 잊지 못할 깜짝 선물이 어울리니까요.',
        hint: '책을 눌러 열어 보세요'
      },

      memoryBook: {
        cover: { title: '우리의 아름다운 추억', subtitle: '겨울 생일 이야기책' },
        memories: [{"title": "꼬마 왕자님", "message": "반짝이는 초록 옷의 꼬마 왕자님, 모든 생일상에 이날만큼 사랑이 가득하길. 👑", "alt": "추억 사진 1"}, {"title": "안녕, 햇살", "message": "작은 손인사와 커다란 미소. 이렇게 빛날 이유가 언제나 가득하길. ☀️", "alt": "추억 사진 2"}, {"title": "브이와 웃음", "message": "브이 두 개와 함박웃음. 이렇게 웃게 해 주는 친구들이 늘 곁에 있기를. ✌️", "alt": "추억 사진 3"}, {"title": "호기심 가득한 눈", "message": "모자, 살짝 내민 입술, 동그란 눈. 세상이 늘 설레는 것들로 가득하길. 🧢", "alt": "추억 사진 4"}, {"title": "황금빛 순간", "message": "금빛 머리와 고요한 눈빛. 평온한 날들이 이 빛처럼 포근하길. ✨", "alt": "추억 사진 5"}],
        closing: {"title": "생일 축하해요, 나의 귀염둥이!", "message": "다가오는 한 해가 놀라운 모험과 끝없는 웃음, 그리고 이루어지는 꿈들로 가득하길 바라요."}
      },

      finale: {
        label: '축하는 끝나지 않아요',
        line1: '생일 축하해요,',
        message: '다가오는 한 해가 놀라운 모험과 끝없는 웃음, 그리고 꿈이 이루어지는 순간들로 가득하길 바라요.',
        button: '마법 다시 보기',
        footer: '{name}님을 위해 사랑을 담아 만들었어요'
      },

      musicPlaylist: [
        { title: '윈터 원더랜드', artist: '연주곡' },
        { title: '부드러운 마법의 피아노', artist: '피아노' },
        { title: '아름다운 생일 멜로디', artist: '생일' },
        { title: '몽환적인 연주곡', artist: '앰비언트' },
        { title: '평화로운 눈 내리는 음악', artist: '앰비언트' }
      ]
    }
  }
};
