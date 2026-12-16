import type { Room, OwnedLamp } from '../types';
/**
 * Начални данни v2.0 — импортирани реални размери на мебелите.
 */
export const INITIAL_DATA: Room[] = [
  {
    id: 'living-room',
    name: 'Всекидневна',
    emoji: '🛋️',
    furniture: [
      {
        id: 'tv-valent',
        name: 'ТВ шкаф „Валент“ (Мебели Виденов)',
        layoutHint: 'top-surface, narrow-slot-under-top, left-cabinet-door, 2-open-shelves-right',
        outerDimensions: '122 × 33 × 62 см',
        collapsed: false,
        compartments: [
          {
            id: 'tv-top',
            name: 'Плот под ТВ (надстройка)',
            dimensions: 'Площ: 96 × 33 см',
            current: 'Очила, ключове, рутер, разклонител',
            plan: 'Само поставка за ключове и калъф за очила',
            organizers: 'Малка тавичка за ключове',
            lighting: 'USB LED лента зад ТВ (4000K)',
            status: 'Готово',
          },
          {
            id: 'tv-niche-top',
            name: 'Ниша под надстройката',
            dimensions: '9–10 × 96 × 29–30 см',
            current: 'Дребни предмети',
            plan: 'Дистанционни и дребни аксесоари',
            organizers: 'Плосък разделител',
            lighting: 'От ТВ подсветката',
            status: 'Готово',
          },
          {
            id: 'tv-door-left',
            name: 'Шкафче с вратичка (вляво)',
            dimensions: '~45 × 57 × 29–30 см (провери пантите)',
            current: '',
            plan: 'Настолни игри, резервни кабели, документи, рутер',
            organizers: 'Папка хармоника за документи',
            lighting: 'Магнитна LED шайба с датчик за врата (4000K)',
            status: 'Готово',
          },
          {
            id: 'tv-open-right',
            name: '2 отворени ниши (вдясно)',
            dimensions: '~20–21 × 57–58 × 29–30 см (на ниша)',
            current: 'Зарядни, кабели, документи',
            plan: '(1) Зарядни/кабели/батерии; (2) Бележници/техника',
            organizers: 'Кутии с дълбочина до 28 см (IKEA SAMLA 14×28×19 / KUGGIS 18×26×15)',
            lighting: 'Отворени към стаята',
            status: 'Готово',
          }
        ]
      },
      {
        id: 'sofa-chest',
        name: 'Ъглов диван Виденов (Ракла / Лежанка)',
        layoutHint: 'large-deep-chest',
        outerDimensions: '230 × 150 × 80 см',
        collapsed: false,
        compartments: [
          {
            id: 'sofa-main',
            name: 'Основно корито на лежанката (~182 л)',
            dimensions: '20 × 60 см (при пружините) / 70 см (отпред) × 140 см',
            current: 'Резервна мебелна плоскост, цокъл, релса, плик',
            plan: 'Отзад: резервни завивки; Отпред: раница, щеки, спален чувал',
            organizers: '2 вакуумни плика 50×70 см + 1 калъф IKEA SKUBB 19×44×55 см (макс. вис. 19 см)',
            lighting: 'Магнитна LED лента 20 см с контактен сензор (4000K)',
            status: 'Готово',
          }
        ]
      },
      {
        id: 'coffee-table-vasagle',
        name: 'Холна маса VASAGLE Daxton (LCT205B01)',
        layoutHint: 'lift-top + under-top-compartment, 3-open-niches-bottom',
        outerDimensions: '100 × 60 × 48–62 см',
        collapsed: false,
        compartments: [
          {
            id: 'table-hidden',
            name: 'Скрито отделение под повдигащия плот (~50–55 л)',
            dimensions: '~12–14 × 90 × 40–45 см',
            current: 'Кана, салфетки, лампа, дистанционно (на плота)',
            plan: 'Дистанционни, зарядни, кабели, запалка, подложки, лаптоп',
            organizers: 'Плоски органайзери IKEA NOJIG (5 см вис.)',
            lighting: 'Наличната преносима лампа на плота (2700K)',
            status: 'Готово',
          },
          {
            id: 'table-open-3',
            name: '3 отворени ниши отдолу (~35 л на ниша)',
            dimensions: '~22–24 × 30 × 48–55 см (на ниша)',
            current: '',
            plan: 'Списания, разклонители, настолни игри, аксесоари за Гари',
            organizers: '3 правоъгълни кошници/кутии (макс. 21×28×35 см, напр. IKEA KUGGIS 21×26×35)',
            lighting: '',
            status: 'Готово',
          }
        ]
      }
    ],
  },
  {
    id: 'hallway',
    name: 'Антре / Коридор',
    emoji: '🚪',
    furniture: [
      {
        id: 'hallway-wardrobe',
        name: 'Висок гардероб в ниша',
        layoutHint: 'top-roof-space, 2-upper-shelves, middle-hanging-rod+hanging-organizer, 2-middle-shelves, bottom-left-shoes, bottom-right-tall-floor',
        outerDimensions: '128 × 60 × 200 см',
        collapsed: false,
        compartments: [
          {
            id: 'hw-top-roof',
            name: 'Пространство НАД шкафа (до тавана)',
            dimensions: '___ × 128 × 60 см',
            current: 'Транспортна клетка за котка, постелка, кана',
            plan: 'Клетка за Гари, навити туристически шалтета, сезонни кутии',
            organizers: '',
            lighting: 'Плафон в коридора',
            status: 'За подреждане',
          },
          {
            id: 'hw-upper-shelf',
            name: 'Горен рафт (ляво и дясно)',
            dimensions: '___ × ___ × 56 см',
            current: 'Кутии, торби',
            plan: 'Запаси домакинска/тоалетна хартия, торби за боклук',
            organizers: 'Големи прозрачни кутии',
            lighting: 'Магнитна LED лента 40 см с PIR сензор (4000K)',
            status: 'За подреждане',
          },
          {
            id: 'hw-rod-zone',
            name: 'Средна зона с лост + висящ органайзер',
            dimensions: '___ × ___ × 56 см',
            current: 'Текстилен органайзер, закачалки',
            plan: 'Връхни якета на лоста; шапки, шалове и котешки неща в органайзера',
            organizers: 'Тънки еднакви закачалки (0.5 см)',
            lighting: 'Магнитна LED лента 60 см с PIR сензор (4000K)',
            status: 'За подреждане',
          },
          {
            id: 'hw-mid-shelf',
            name: 'Среден рафт (ляво и дясно)',
            dimensions: '___ × ___ × 56 см',
            current: 'Козметика, дреболии, торби',
            plan: 'Кутия с инструменти, крушки, препарати за обувки',
            organizers: '2 прозрачни кутии с капак (IKEA SAMLA)',
            lighting: 'От горната LED лента',
            status: 'За подреждане',
          },
          {
            id: 'hw-bottom',
            name: 'Долна зона (ляво: обувки; дясно: висок под)',
            dimensions: '___ × ___ × 56 см',
            current: 'Обувки, перилни препарати, котешки консумативи',
            plan: 'Сезонни обувки вляво; препарати и котешка тоалетна/храна вдясно',
            organizers: 'Херметичен контейнер за котешка храна',
            lighting: 'Магнитна LED лента 30 см с PIR сензор под рафта (4000K)',
            status: 'За подреждане',
          }
        ]
      },
      {
        id: 'shoe-cabinet',
        name: 'Шкаф за обувки',
        layoutHint: 'stacked-shoe-flaps',
        outerDimensions: '80 × 34 × 51 см',
        collapsed: false,
        compartments: [
          {
            id: 'shoe-main',
            name: 'Отделения за обувки',
            dimensions: '___ × 76 × 30 см',
            current: 'Обувки',
            plan: 'Ежедневни обувки и чехли',
            organizers: '',
            lighting: '',
            status: 'За подреждане',
          }
        ]
      }
    ],
  },
  {
    id: 'bedroom',
    name: 'Спалня',
    emoji: '🛏️',
    furniture: [
      {
        id: 'dresser-sr4',
        name: 'Скрин SR-4 (Мебели Виденов)',
        layoutHint: 'top-surface + 4-stacked-drawers',
        outerDimensions: '70 × 43 × 75 см',
        collapsed: false,
        compartments: [
          {
            id: 'sr4-top',
            name: 'Плот на скрина',
            dimensions: 'Площ: 70 × 43 см',
            current: 'Ролка за мъх, часовник, кабели, кърпа',
            plan: 'Часовник, ролка за мъх, малка тавичка',
            organizers: 'Малка поставка/тавичка',
            lighting: 'Наличният куб-проектор / топла лента с димер зад скрина (2700K)',
            status: 'Готово',
          },
          {
            id: 'sr4-d1',
            name: 'Чекмедже 1 (най-горно, ~29 л)',
            dimensions: '13.5 × 60 × 36 см',
            current: '',
            plan: 'Бельо и чорапи (вертикално подредени)',
            organizers: 'Комплект IKEA SKUBB (13 см вис.) + разделител пчелна пита',
            lighting: '',
            status: 'Готово',
          },
          {
            id: 'sr4-d2',
            name: 'Чекмедже 2 (~29 л)',
            dimensions: '13.5 × 60 × 36 см',
            current: '',
            plan: 'Ежедневни тениски и потници (вертикално сгъване)',
            organizers: '2 бр. кутии 28 × 28 × 13 см',
            lighting: '',
            status: 'Готово',
          },
          {
            id: 'sr4-d3',
            name: 'Чекмедже 3 (~29 л)',
            dimensions: '13.5 × 60 × 36 см',
            current: '',
            plan: 'Спортни и туристически дрехи (термобельо, поларени блузи)',
            organizers: '2 бр. кутии 28 × 28 × 13 см',
            lighting: '',
            status: 'Готово',
          },
          {
            id: 'sr4-d4',
            name: 'Чекмедже 4 (най-долно, ~29 л)',
            dimensions: '13.5 × 60 × 36 см',
            current: '',
            plan: 'Домашно облекло и пижами',
            organizers: '',
            lighting: '',
            status: 'За подреждане',
          }
        ]
      },
      {
        id: 'nightstand',
        name: 'Нощно шкафче (2 бр.)',
        layoutHint: 'open-niche + bottom-drawer',
        outerDimensions: '40 × 40 × 35 см',
        collapsed: false,
        compartments: [
          {
            id: 'ns-niche',
            name: 'Отворена ниша (~13.4 л)',
            dimensions: '15 × 32 × 28 см',
            current: 'Мокри кърпички',
            plan: 'Книга/четец, мокри кърпички, крем за ръце',
            organizers: 'Ниска кошница до 13 см височина',
            lighting: 'Наличната нощна лампа с гъвкаво рамо (2700K)',
            status: 'Готово',
          },
          {
            id: 'ns-drawer',
            name: 'Чекмедже (~5.4 л)',
            dimensions: '8 × 32 × 21 см',
            current: '',
            plan: 'Спешни лекарства, тапи за уши, резервен кабел',
            organizers: 'Плоски разделители IKEA NOJIG (5 см вис.)',
            lighting: '',
            status: 'Готово',
          }
        ]
      },
      {
        id: 'bedroom-wardrobe',
        name: 'Гардероб за дрехи',
        layoutHint: 'top-full-shelf, left-section-rod+floor, right-section-4-shelves+floor-box',
        outerDimensions: '80 × 50 × 190 см',
        collapsed: false,
        compartments: [
          {
            id: 'bw-top',
            name: 'Горен цял рафт',
            dimensions: '___ × 76 × 46 см',
            current: 'Сгънати дрехи',
            plan: 'Спално бельо (в калъфки по комплекти) и хавлии',
            organizers: '2 големи текстилни кутии',
            lighting: 'Магнитна LED лента 40 см с PIR сензор (4000K)',
            status: 'За подреждане',
          },
          {
            id: 'bw-left',
            name: 'Лява секция (лост + под)',
            dimensions: '___ × 37 × 46 см',
            current: 'Ризи на закачалки, дрехи на дъното',
            plan: 'Ризи и якета на закачалки + кош/кутия за пране на дъното',
            organizers: 'Тънки закачалки + кутия за пода',
            lighting: 'Магнитна LED лента 60 см с PIR сензор (4000K)',
            status: 'За подреждане',
          },
          {
            id: 'bw-right-4',
            name: 'Дясна секция (4 рафта + долна кутия, ~238 л общо)',
            dimensions: '35 × 37 × 46 см (на рафт)',
            current: 'Тениски, пуловери, чорапи в кутия',
            plan: '(1) Пуловери, (2) Дънки, (3) Дълъг ръкав, Кутия: Сезонни дрехи',
            organizers: 'Кутии 28 × 39 см завъртяни по дълбочина (SAMLA / KUGGIS)',
            lighting: 'Магнитна LED лента с PIR сензор по вътрешната страница (4000K)',
            status: 'Готово',
          }
        ]
      },
      {
        id: 'bed-katerina',
        name: 'Спалня „Катерина“ 160/200 (Мебели Виденов)',
        layoutHint: 'lift-up-mattress-storage',
        outerDimensions: '164 × 204.5 × 30–89.5 см',
        collapsed: false,
        compartments: [
          {
            id: 'bed-under',
            name: 'Подматрачно пространство (~780 л при повдигащ механизъм)',
            dimensions: '~24–25 × 160 × 200 см',
            current: 'За монтаж на повдигащ механизъм',
            plan: 'Сезонни олекотени завивки, куфари, обемна туристическа екипировка',
            organizers: '4–6 вакуумни плика 70×100 см + кутии до 24 см вис.',
            lighting: '',
            status: 'Готово',
          }
        ]
      }
    ],
  }
];
export const INITIAL_LAMPS: OwnedLamp[] = [];
