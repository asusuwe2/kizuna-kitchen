/**
 * AUTO-GENERATED from the Kizuna Kitchen content dataset.
 * Regenerate with: bun scripts/generate-content.ts
 * Shared by the Next.js frontend and the NestJS API.
 */

import { extraMenus } from './menu-extra';

export type Locale = 'id' | 'en' | 'ja';

export type Localized = Record<Locale, string>;

export interface Outlet {
  code: string;
  name: string;
  mall: string;
  city: string;
  floor: string;
  phone: string;
  mapsQ: string;
  facilities: string[];
}

export interface MenuCategory {
  id: string;
  label: Localized;
}

export interface MenuItem {
  id: string;
  cat: string;
  img: string;
  price: number;
  spicy: number;
  veg: boolean;
  nuts: boolean;
  halal?: boolean;
  cal: number;
  popular: boolean;
  name: Localized;
  desc: Localized;
  story: Localized;
  pairing: string;
}

export interface Chef {
  name: string;
  outlet: string;
  role: string;
  years: number;
  specialty: string;
  sig: string;
  quote: string;
}

export const outlets: Outlet[] = [
  {
    "code": "KZ-GI",
    "name": "Kizuna Grand Indonesia",
    "mall": "Grand Indonesia",
    "city": "Jakarta Pusat",
    "floor": "Lantai 5, West Mall",
    "phone": "021-2358 0011",
    "mapsQ": "Grand Indonesia Mall Jakarta",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda",
      "Ruang komunitas"
    ]
  },
  {
    "code": "KZ-PI",
    "name": "Kizuna Plaza Indonesia",
    "mall": "Plaza Indonesia",
    "city": "Jakarta Pusat",
    "floor": "Lantai 4",
    "phone": "021-2992 0012",
    "mapsQ": "Plaza Indonesia Jakarta",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda"
    ]
  },
  {
    "code": "KZ-PP",
    "name": "Kizuna Pacific Place",
    "mall": "Pacific Place",
    "city": "Jakarta Selatan",
    "floor": "Lantai 5",
    "phone": "021-5140 0013",
    "mapsQ": "Pacific Place Jakarta",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda",
      "Private room"
    ]
  },
  {
    "code": "KZ-SC",
    "name": "Kizuna Senayan City",
    "mall": "Senayan City",
    "city": "Jakarta Selatan",
    "floor": "Lantai 5",
    "phone": "021-7278 0014",
    "mapsQ": "Senayan City Jakarta",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda"
    ]
  },
  {
    "code": "KZ-PIM",
    "name": "Kizuna Pondok Indah",
    "mall": "Pondok Indah Mall 2",
    "city": "Jakarta Selatan",
    "floor": "Lantai 3",
    "phone": "021-7592 0015",
    "mapsQ": "Pondok Indah Mall 2 Jakarta",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda",
      "Area komunitas"
    ]
  },
  {
    "code": "KZ-MKG",
    "name": "Kizuna Kelapa Gading",
    "mall": "Mall Kelapa Gading",
    "city": "Jakarta Utara",
    "floor": "Lantai 2, Atrium",
    "phone": "021-4520 0016",
    "mapsQ": "Mall Kelapa Gading Jakarta",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda"
    ]
  },
  {
    "code": "KZ-CP",
    "name": "Kizuna Central Park",
    "mall": "Central Park",
    "city": "Jakarta Barat",
    "floor": "Lantai 3",
    "phone": "021-5698 0017",
    "mapsQ": "Central Park Mall Jakarta",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda"
    ]
  },
  {
    "code": "KZ-KOKAS",
    "name": "Kizuna Kota Kasablanka",
    "mall": "Kota Kasablanka",
    "city": "Jakarta Selatan",
    "floor": "Lantai 2",
    "phone": "021-2962 0018",
    "mapsQ": "Kota Kasablanka Jakarta",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda",
      "Ruang komunitas"
    ]
  },
  {
    "code": "KZ-BOT",
    "name": "Kizuna Botani",
    "mall": "Botani Square",
    "city": "Bogor",
    "floor": "Lantai 2",
    "phone": "0251-838 0019",
    "mapsQ": "Botani Square Bogor",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda"
    ]
  },
  {
    "code": "KZ-MARGO",
    "name": "Kizuna Margo City",
    "mall": "Margo City",
    "city": "Depok",
    "floor": "Lantai 2",
    "phone": "021-7889 0020",
    "mapsQ": "Margo City Depok",
    "facilities": [
      "Mushola",
      "Kids seat"
    ]
  },
  {
    "code": "KZ-SMS",
    "name": "Kizuna Serpong",
    "mall": "Summarecon Mall Serpong",
    "city": "Tangerang",
    "floor": "Lantai 2, Food Hall",
    "phone": "021-5420 0021",
    "mapsQ": "Summarecon Mall Serpong",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda"
    ]
  },
  {
    "code": "KZ-AEON",
    "name": "Kizuna BSD",
    "mall": "AEON Mall BSD City",
    "city": "Tangerang",
    "floor": "Lantai 1",
    "phone": "021-2929 0022",
    "mapsQ": "AEON Mall BSD City",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda",
      "Area komunitas"
    ]
  },
  {
    "code": "KZ-BX",
    "name": "Kizuna Bintaro",
    "mall": "Bintaro Jaya Xchange",
    "city": "Tangerang Selatan",
    "floor": "Lantai 2",
    "phone": "021-7455 0023",
    "mapsQ": "Bintaro Jaya Xchange Mall",
    "facilities": [
      "Mushola",
      "Kids seat"
    ]
  },
  {
    "code": "KZ-SMB",
    "name": "Kizuna Summarecon Bekasi",
    "mall": "Summarecon Mall Bekasi",
    "city": "Bekasi",
    "floor": "Lantai 2",
    "phone": "021-8899 0024",
    "mapsQ": "Summarecon Mall Bekasi",
    "facilities": [
      "Mushola",
      "Kids seat",
      "Akses kursi roda"
    ]
  },
  {
    "code": "KZ-GMB",
    "name": "Kizuna Grand Metropolitan",
    "mall": "Grand Metropolitan",
    "city": "Bekasi",
    "floor": "Lantai 1",
    "phone": "021-8844 0025",
    "mapsQ": "Grand Metropolitan Mall Bekasi",
    "facilities": [
      "Mushola",
      "Kids seat"
    ]
  }
];

export const categories: MenuCategory[] = [
  {
    "id": "all",
    "label": {
      "id": "Semua",
      "en": "All",
      "ja": "すべて"
    }
  },
  {
    "id": "appetizer",
    "label": {
      "id": "Appetizer",
      "en": "Appetizer",
      "ja": "前菜"
    }
  },
  {
    "id": "soup",
    "label": {
      "id": "Soup & Chawan Mushi",
      "en": "Soup & Chawan Mushi",
      "ja": "スープ・茶碗蒸し"
    }
  },
  {
    "id": "salad",
    "label": {
      "id": "Salad",
      "en": "Salad",
      "ja": "サラダ"
    }
  },
  {
    "id": "sashimi",
    "label": {
      "id": "Sashimi",
      "en": "Sashimi",
      "ja": "刺身"
    }
  },
  {
    "id": "nigiri",
    "label": {
      "id": "Nigiri",
      "en": "Nigiri",
      "ja": "握り寿司"
    }
  },
  {
    "id": "gunkan",
    "label": {
      "id": "Gunkan",
      "en": "Gunkan",
      "ja": "軍艦"
    }
  },
  {
    "id": "bomb",
    "label": {
      "id": "Sushi Bomb",
      "en": "Sushi Bomb",
      "ja": "寿司爆弾"
    }
  },
  {
    "id": "taco",
    "label": {
      "id": "Taco Sushi",
      "en": "Taco Sushi",
      "ja": "タコス寿司"
    }
  },
  {
    "id": "temaki",
    "label": {
      "id": "Temaki",
      "en": "Temaki",
      "ja": "手巻き"
    }
  },
  {
    "id": "sushi-roll",
    "label": {
      "id": "Sushi Roll",
      "en": "Sushi Roll",
      "ja": "寿司ロール"
    }
  },
  {
    "id": "maki",
    "label": {
      "id": "Maki",
      "en": "Maki",
      "ja": "巻き寿司"
    }
  },
  {
    "id": "rice",
    "label": {
      "id": "Rice Bowl",
      "en": "Rice Bowl",
      "ja": "海鮮丼"
    }
  },
  {
    "id": "donburi",
    "label": {
      "id": "Donburi",
      "en": "Donburi",
      "ja": "丼"
    }
  },
  {
    "id": "ishiyaki",
    "label": {
      "id": "Ishiyaki",
      "en": "Ishiyaki",
      "ja": "石焼き"
    }
  },
  {
    "id": "dessert",
    "label": {
      "id": "Dessert",
      "en": "Dessert",
      "ja": "デザート"
    }
  },
  {
    "id": "drinks",
    "label": {
      "id": "Drinks",
      "en": "Drinks",
      "ja": "ドリンク"
    }
  }
];

export const menus: MenuItem[] = [
  {
    "id": "okonomiyaki-tamago",
    "cat": "appetizer",
    "img": "gion/okonomiyaki-tamago.jpg",
    "price": 55000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": true,
    "halal": true,
    "name": {
      "id": "Okonomiyaki Tamago",
      "en": "Okonomiyaki Tamago",
      "ja": "玉子お好み焼き"
    },
    "desc": {
      "id": "Okonomiyaki telur dengan saus okonomiyaki, mayones, katsuobushi, dan nori.",
      "en": "Egg okonomiyaki with okonomiyaki sauce, mayonnaise, bonito flakes, and nori.",
      "ja": "玉子のお好み焼き。お好みソース、マヨネーズ、かつお節、海苔。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "gyu-tataki"
  },
  {
    "id": "gyu-tataki",
    "cat": "appetizer",
    "img": "gion/gyu-tataki.jpg",
    "price": 95000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": true,
    "halal": true,
    "name": {
      "id": "Gyu Tataki",
      "en": "Gyu Tataki",
      "ja": "牛たたき"
    },
    "desc": {
      "id": "Irisan tipis daging sapi halal yang dipanggang cepat, dengan ponzu, daikon, dan daun bawang.",
      "en": "Thin slices of seared halal beef with ponzu, daikon, and scallion.",
      "ja": "ハラル牛の薄切りたたき。ポン酢、大根おろし、ねぎ添え。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "edamame",
    "cat": "appetizer",
    "img": "gion/edamame.jpg",
    "price": 25000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Edamame",
      "en": "Edamame",
      "ja": "枝豆"
    },
    "desc": {
      "id": "Edamame rebus dengan garam laut.",
      "en": "Boiled edamame with sea salt.",
      "ja": "塩茹でした枝豆。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-nigiri"
  },
  {
    "id": "edamame-garlic-chili",
    "cat": "appetizer",
    "img": "gion/edamame-garlic-chili.jpg",
    "price": 35000,
    "spicy": 2,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Edamame Garlic Chili",
      "en": "Edamame Garlic Chili",
      "ja": "ガーリックチリ枝豆"
    },
    "desc": {
      "id": "Edamame dengan bawang putih, cabai, dan minyak wijen.",
      "en": "Edamame with garlic, chili, and sesame oil.",
      "ja": "にんにく、唐辛子、ごま油で味付けした枝豆。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-avocado-taco"
  },
  {
    "id": "yaki-gyoza",
    "cat": "appetizer",
    "img": "gion/yaki-gyoza.jpg",
    "price": 45000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Yaki Gyoza",
      "en": "Yaki Gyoza",
      "ja": "焼き餃子"
    },
    "desc": {
      "id": "Enam gyoza ayam halal panggang dengan saus ponzu.",
      "en": "Six pan-fried halal chicken gyoza with ponzu sauce.",
      "ja": "ハラル鶏の焼き餃子6個。ポン酢添え。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "agedashi-tofu",
    "cat": "appetizer",
    "img": "gion/agedashi-tofu.jpg",
    "price": 30000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Agedashi Tofu",
      "en": "Agedashi Tofu",
      "ja": "揚げ出し豆腐"
    },
    "desc": {
      "id": "Tahu goreng dengan kuah dashi, daikon parut, dan daun bawang.",
      "en": "Fried tofu in dashi broth with grated daikon and scallion.",
      "ja": "揚げ出し豆腐。だし、大根おろし、ねぎ。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "chawan-mushi",
    "cat": "soup",
    "img": "gion/chawan-mushi.jpg",
    "price": 35000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chawan Mushi",
      "en": "Chawan Mushi",
      "ja": "茶碗蒸し"
    },
    "desc": {
      "id": "Puding telur kukus dengan dashi, ayam halal, kamaboko, dan shiitake.",
      "en": "Steamed egg custard with dashi, halal chicken, kamaboko, and shiitake.",
      "ja": "だし、ハラル鶏、かまぼこ、椎茸入りの茶碗蒸し。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-nigiri"
  },
  {
    "id": "chawan-mushi-ikura",
    "cat": "soup",
    "img": "gion/chawan-mushi-ikura.jpg",
    "price": 70000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chawan Mushi Ikura",
      "en": "Chawan Mushi Ikura",
      "ja": "いくら茶碗蒸し"
    },
    "desc": {
      "id": "Chawan mushi dengan ikura di atasnya.",
      "en": "Chawan mushi topped with ikura.",
      "ja": "いくらをのせた茶碗蒸し。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-kaisendon"
  },
  {
    "id": "miso-soup",
    "cat": "soup",
    "img": "gion/miso-soup.jpg",
    "price": 18000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Miso Soup",
      "en": "Miso Soup",
      "ja": "味噌汁"
    },
    "desc": {
      "id": "Sup miso dengan tahu, wakame, dan daun bawang.",
      "en": "Miso soup with tofu, wakame, and scallion.",
      "ja": "豆腐、わかめ、ねぎの味噌汁。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-nigiri"
  },
  {
    "id": "kani-wakame-salad",
    "cat": "salad",
    "img": "gion/chuka-kurage-wakame-salad.jpg",
    "price": 68000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Kani Wakame Salad",
      "en": "Kani Wakame Salad",
      "ja": "かにわかめサラダ"
    },
    "desc": {
      "id": "Salad crab stick, wakame, dan sayuran dengan saus wijen.",
      "en": "Crab stick, wakame, and vegetable salad with sesame dressing.",
      "ja": "かにかま、わかめ、野菜のごまドレッシングサラダ。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "chicken-katsu-salad",
    "cat": "salad",
    "img": "gion/chicken-katsu-salad.jpg",
    "price": 65000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chicken Katsu Salad",
      "en": "Chicken Katsu Salad",
      "ja": "チキンカツサラダ"
    },
    "desc": {
      "id": "Salad dengan ayam katsu renyah dan saus wijen.",
      "en": "Salad with crispy chicken katsu and sesame dressing.",
      "ja": "サクサクチキンカツとごまドレッシングのサラダ。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "sashimi-salad",
    "cat": "salad",
    "img": "gion/sashimi-salad.jpg",
    "price": 85000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Sashimi Salad",
      "en": "Sashimi Salad",
      "ja": "刺身サラダ"
    },
    "desc": {
      "id": "Salad dengan irisan salmon sashimi dan saus yuzu.",
      "en": "Salad with sliced salmon sashimi and yuzu dressing.",
      "ja": "サーモン刺身と柚子ドレッシングのサラダ。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "salmon-sashimi",
    "cat": "sashimi",
    "img": "gion/salmon-sashimi.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": true,
    "halal": true,
    "name": {
      "id": "Salmon Sashimi",
      "en": "Salmon Sashimi",
      "ja": "サーモン刺身"
    },
    "desc": {
      "id": "Lima irisan salmon segar dengan wasabi dan shoyu.",
      "en": "Five slices of fresh salmon with wasabi and shoyu.",
      "ja": "新鮮サーモン5切れ。わさびと醤油添え。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-nigiri"
  },
  {
    "id": "salmon-belly-sashimi",
    "cat": "sashimi",
    "img": "gion/salmon-belly-sashimi.jpg",
    "price": 38000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Belly Sashimi",
      "en": "Salmon Belly Sashimi",
      "ja": "サーモンはらす刺身"
    },
    "desc": {
      "id": "Irisan salmon belly dengan wasabi dan shoyu.",
      "en": "Slices of salmon belly with wasabi and shoyu.",
      "ja": "サーモンはらすの刺身。わさびと醤油添え。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-nigiri"
  },
  {
    "id": "hamachi-sashimi",
    "cat": "sashimi",
    "img": "gion/hamachi-sashimi.jpg",
    "price": 65000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Hamachi Sashimi",
      "en": "Hamachi Sashimi",
      "ja": "はまち刺身"
    },
    "desc": {
      "id": "Irisan hamachi segar dengan wasabi dan shoyu.",
      "en": "Fresh hamachi slices with wasabi and shoyu.",
      "ja": "新鮮はまちの刺身。わさびと醤油添え。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "salmon-nigiri",
    "cat": "nigiri",
    "img": "gion/salmon-nigiri.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Nigiri",
      "en": "Salmon Nigiri",
      "ja": "サーモン握り"
    },
    "desc": {
      "id": "Dua nigiri salmon di atas nasi sushi.",
      "en": "Two salmon nigiri on sushi rice.",
      "ja": "サーモン握り2貫。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "aburi-salmon-nigiri",
    "cat": "nigiri",
    "img": "gion/aburi-salmon-nigiri.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Aburi Salmon Nigiri",
      "en": "Aburi Salmon Nigiri",
      "ja": "炙りサーモン握り"
    },
    "desc": {
      "id": "Dua nigiri salmon aburi dengan saus mentai.",
      "en": "Two torched salmon nigiri with mentai sauce.",
      "ja": "炙りサーモン握り2貫。明太ソース添え。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "maguro-nigiri",
    "cat": "nigiri",
    "img": "gion/maguro-nigiri.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Maguro Nigiri",
      "en": "Maguro Nigiri",
      "ja": "まぐろ握り"
    },
    "desc": {
      "id": "Dua nigiri tuna di atas nasi sushi.",
      "en": "Two tuna nigiri on sushi rice.",
      "ja": "まぐろ握り2貫。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "ebi-tobiko-nigiri",
    "cat": "nigiri",
    "img": "gion/ebi-tobiko-nigiri.jpg",
    "price": 33000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ebi Tobiko Nigiri",
      "en": "Ebi Tobiko Nigiri",
      "ja": "えびとびこ握り"
    },
    "desc": {
      "id": "Dua nigiri ebi dengan tobiko.",
      "en": "Two ebi nigiri with tobiko.",
      "ja": "えび握り2貫。とびこ添え。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-nigiri"
  },
  {
    "id": "kani-salad-gunkan",
    "cat": "gunkan",
    "img": "gion/kani-salad-gunkan.jpg",
    "price": 24000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Kani Salad Gunkan",
      "en": "Kani Salad Gunkan",
      "ja": "かにサラダ軍艦"
    },
    "desc": {
      "id": "Gunkan crab stick salad dengan nori.",
      "en": "Crab stick salad gunkan wrapped in nori.",
      "ja": "かにサラダ軍艦。海苔巻き。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-nigiri"
  },
  {
    "id": "salmon-salad-gunkan",
    "cat": "gunkan",
    "img": "gion/salmon-salad-gunkan.jpg",
    "price": 36000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Salad Gunkan",
      "en": "Salmon Salad Gunkan",
      "ja": "サーモンサラダ軍艦"
    },
    "desc": {
      "id": "Gunkan salmon salad dengan nori.",
      "en": "Salmon salad gunkan wrapped in nori.",
      "ja": "サーモンサラダ軍艦。海苔巻き。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "tuna-mayo-gunkan",
    "cat": "gunkan",
    "img": "gion/tuna-mayo-gunkan.jpg",
    "price": 29000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Tuna Mayo Gunkan",
      "en": "Tuna Mayo Gunkan",
      "ja": "ツナマヨ軍艦"
    },
    "desc": {
      "id": "Gunkan tuna dengan mayones.",
      "en": "Tuna gunkan with mayonnaise.",
      "ja": "ツナマヨ軍艦。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-nigiri"
  },
  {
    "id": "ikura-gunkan",
    "cat": "gunkan",
    "img": "gion/ikura-gunkan.jpg",
    "price": 65000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ikura Gunkan",
      "en": "Ikura Gunkan",
      "ja": "いくら軍艦"
    },
    "desc": {
      "id": "Gunkan ikura dengan nori.",
      "en": "Ikura gunkan wrapped in nori.",
      "ja": "いくら軍艦。海苔巻き。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "gion-kaisendon"
  },
  {
    "id": "chuka-wakame-gunkan",
    "cat": "gunkan",
    "img": "gion/chuka-wakame-gunkan.jpg",
    "price": 38000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chuka Wakame Gunkan",
      "en": "Chuka Wakame Gunkan",
      "ja": "中華わかめ軍艦"
    },
    "desc": {
      "id": "Gunkan wakame dengan saus wijen.",
      "en": "Wakame gunkan with sesame dressing.",
      "ja": "中華わかめ軍艦。ごま味。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-nigiri"
  },
  {
    "id": "salmon-mentai-bomb",
    "cat": "bomb",
    "img": "gion/salmon-mentai-bomb.jpg",
    "price": 55000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": true,
    "halal": true,
    "name": {
      "id": "Salmon Mentai Bomb",
      "en": "Salmon Mentai Bomb",
      "ja": "サーモン明太ボム"
    },
    "desc": {
      "id": "Dua sushi bomb salmon dengan saus mentai dan keju.",
      "en": "Two salmon sushi bombs with mentai sauce and cheese.",
      "ja": "サーモン明太ボム2個。チーズ添え。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "chawan-mushi"
  },
  {
    "id": "salmon-ikura-bomb",
    "cat": "bomb",
    "img": "gion/salmon-ikura-bomb.jpg",
    "price": 80000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Ikura Bomb",
      "en": "Salmon Ikura Bomb",
      "ja": "サーモンいくらボム"
    },
    "desc": {
      "id": "Dua sushi bomb salmon dengan ikura.",
      "en": "Two salmon sushi bombs with ikura.",
      "ja": "サーモンいくらボム2個。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "beef-volcano-bomb",
    "cat": "bomb",
    "img": "gion/beef-volcano-bomb.jpg",
    "price": 60000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Beef Volcano Bomb",
      "en": "Beef Volcano Bomb",
      "ja": "牛ボルケーノボム"
    },
    "desc": {
      "id": "Dua sushi bomb daging sapi halal dengan saus keju.",
      "en": "Two halal beef sushi bombs with cheese sauce.",
      "ja": "ハラル牛のボルケーノボム2個。チーズソース。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-avocado-taco",
    "cat": "taco",
    "img": "gion/salmon-avocado-taco.jpg",
    "price": 44000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": true,
    "halal": true,
    "name": {
      "id": "Salmon Avocado Taco",
      "en": "Salmon Avocado Taco",
      "ja": "サーモンアボカドタコス"
    },
    "desc": {
      "id": "Taco sushi dengan salmon, avokad, dan tobiko.",
      "en": "Sushi taco with salmon, avocado, and tobiko.",
      "ja": "サーモン、アボカド、とびこのタコス寿司。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "salmon-volcano-taco",
    "cat": "taco",
    "img": "gion/salmon-volcano-taco.jpg",
    "price": 44000,
    "spicy": 1,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Volcano Taco",
      "en": "Salmon Volcano Taco",
      "ja": "サーモン火山タコス"
    },
    "desc": {
      "id": "Taco sushi dengan salmon dan saus keju pedas.",
      "en": "Sushi taco with salmon and spicy cheese sauce.",
      "ja": "サーモンとスパイシーチーズソースのタコス寿司。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "edamame"
  },
  {
    "id": "ebi-tempura-taco",
    "cat": "taco",
    "img": "gion/ebi-tempura-taco.jpg",
    "price": 33000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ebi Tempura Taco",
      "en": "Ebi Tempura Taco",
      "ja": "えび天タコス"
    },
    "desc": {
      "id": "Taco sushi dengan ebi tempura dan kyuri.",
      "en": "Sushi taco with ebi tempura and cucumber.",
      "ja": "えび天ぷらときゅうりのタコス寿司。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "chicken-teriyaki-taco",
    "cat": "taco",
    "img": "gion/chicken-teriyaki-taco.jpg",
    "price": 25000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chicken Teriyaki Taco",
      "en": "Chicken Teriyaki Taco",
      "ja": "チキン照り焼きタコス"
    },
    "desc": {
      "id": "Taco sushi dengan ayam teriyaki halal.",
      "en": "Sushi taco with halal teriyaki chicken.",
      "ja": "ハラル鶏の照り焼きタコス寿司。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "edamame"
  },
  {
    "id": "crunchy-spicy-salmon-temaki",
    "cat": "temaki",
    "img": "gion/crunchy-spicy-salmon-temaki.jpg",
    "price": 46000,
    "spicy": 2,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Crunchy Spicy Salmon Temaki",
      "en": "Crunchy Spicy Salmon Temaki",
      "ja": "クランチースパイシーサーモン手巻き"
    },
    "desc": {
      "id": "Temaki salmon pedas dengan tempura flakes.",
      "en": "Spicy salmon temaki with tempura flakes.",
      "ja": "スパイシーサーモンと天かすの手巻き。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "ebi-tempura-temaki",
    "cat": "temaki",
    "img": "gion/ebi-tempura-temaki.jpg",
    "price": 40000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ebi Tempura Temaki",
      "en": "Ebi Tempura Temaki",
      "ja": "えび天手巻き"
    },
    "desc": {
      "id": "Temaki ebi tempura dengan kyuri.",
      "en": "Ebi tempura temaki with cucumber.",
      "ja": "えび天ぷらときゅうりの手巻き。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "salmon-sashimi"
  },
  {
    "id": "negitoro-temaki",
    "cat": "temaki",
    "img": "gion/negitoro-temaki.jpg",
    "price": 40000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Negitoro Temaki",
      "en": "Negitoro Temaki",
      "ja": "ネギトロ手巻き"
    },
    "desc": {
      "id": "Temaki negitoro (tuna cincang) dengan daun bawang.",
      "en": "Negitoro (minced tuna) temaki with scallion.",
      "ja": "ネギトロとねぎの手巻き。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "gion-kaisendon",
    "cat": "rice",
    "img": "gion/gion-kaisendon.jpg",
    "price": 149000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": true,
    "halal": true,
    "name": {
      "id": "Gion Kaisendon",
      "en": "Gion Kaisendon",
      "ja": "祇園海鮮丼"
    },
    "desc": {
      "id": "Nasi sushi dengan salmon, tuna, hamachi, ikura, kyuri, avokad, tamago, tobiko, dan nori.",
      "en": "Sushi rice with salmon, tuna, hamachi, ikura, cucumber, avocado, tamago, tobiko, and nori.",
      "ja": "サーモン、まぐろ、はまち、いくら、きゅうり、アボカド、玉子、とびこ、海苔の海鮮丼。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-kaisendon",
    "cat": "rice",
    "img": "gion/salmon-kaisendon.jpg",
    "price": 132000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Kaisendon",
      "en": "Salmon Kaisendon",
      "ja": "サーモン海鮮丼"
    },
    "desc": {
      "id": "Nasi sushi dengan salmon, ikura, kyuri, avokad, dan tobiko.",
      "en": "Sushi rice with salmon, ikura, cucumber, avocado, and tobiko.",
      "ja": "サーモン、いくら、きゅうり、アボカド、とびこの海鮮丼。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "chawan-mushi"
  },
  {
    "id": "salmon-volcano-mini-don",
    "cat": "rice",
    "img": "gion/salmon-volcano-mini-don.jpg",
    "price": 105000,
    "spicy": 1,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Volcano Mini Don",
      "en": "Salmon Volcano Mini Don",
      "ja": "サーモン火山ミニ丼"
    },
    "desc": {
      "id": "Nasi sushi dengan salmon, avokad, kyuri, tobiko, dan saus keju pedas.",
      "en": "Sushi rice with salmon, avocado, cucumber, tobiko, and spicy cheese sauce.",
      "ja": "サーモン、アボカド、きゅうり、とびこ、スパイシーチーズソースのミニ丼。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "edamame"
  },
  {
    "id": "ishiyaki-beef-onsen-egg",
    "cat": "ishiyaki",
    "img": "gion/ishiyaki-beef-onsen-egg.jpg",
    "price": 90000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ishiyaki Beef with Onsen Egg & Truffle Sauce",
      "en": "Ishiyaki Beef with Onsen Egg & Truffle Sauce",
      "ja": "石焼き牛と温泉卵のトリュフソース"
    },
    "desc": {
      "id": "Daging sapi halal dengan onsen egg dan saus truffle.",
      "en": "Halal beef with onsen egg and truffle sauce.",
      "ja": "ハラル牛、温泉卵、トリュフソース。"
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "truffle-salmon-roll",
    "cat": "sushi-roll",
    "img": "gion/truffle-salmon-roll.jpg",
    "price": 145000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": true,
    "halal": true,
    "name": {
      "id": "Truffle Salmon Roll",
      "en": "Truffle Salmon Roll",
      "ja": "Truffle Salmon Roll"
    },
    "desc": {
      "id": "Salmon, unagi, crab stick, tamago, kyuri, truffle paste, shiitake, black tobiko, ikura, saus creamy, dan wakame.",
      "en": "Salmon, unagi, crab stick, tamago, kyuri, truffle paste, shiitake, black tobiko, ikura, saus creamy, dan wakame.",
      "ja": "Salmon, unagi, crab stick, tamago, kyuri, truffle paste, shiitake, black tobiko, ikura, saus creamy, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-aburi-mentai-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-aburi-mentai-roll.jpg",
    "price": 125000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Aburi Mentai Roll",
      "en": "Salmon Aburi Mentai Roll",
      "ja": "Salmon Aburi Mentai Roll"
    },
    "desc": {
      "id": "Salmon aburi, kani, tamago, kyuri, saus mentai, tanuki, dan tobiko.",
      "en": "Salmon aburi, kani, tamago, kyuri, saus mentai, tanuki, dan tobiko.",
      "ja": "Salmon aburi, kani, tamago, kyuri, saus mentai, tanuki, dan tobiko."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-belly-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-belly-roll.jpg",
    "price": 175000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Belly Roll",
      "en": "Salmon Belly Roll",
      "ja": "Salmon Belly Roll"
    },
    "desc": {
      "id": "Salmon belly, avocado, tamago, saus teriyaki, ikura, dan mayones.",
      "en": "Salmon belly, avocado, tamago, saus teriyaki, ikura, dan mayones.",
      "ja": "Salmon belly, avocado, tamago, saus teriyaki, ikura, dan mayones."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "chicken-teriyaki-roll",
    "cat": "sushi-roll",
    "img": "gion/chicken-teriyaki-roll.jpg",
    "price": 75000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chicken Teriyaki Roll",
      "en": "Chicken Teriyaki Roll",
      "ja": "Chicken Teriyaki Roll"
    },
    "desc": {
      "id": "Ayam teriyaki, kyuri, tamago, chicken floss, dan wakame.",
      "en": "Ayam teriyaki, kyuri, tamago, chicken floss, dan wakame.",
      "ja": "Ayam teriyaki, kyuri, tamago, chicken floss, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "soft-shell-salmon-aburi",
    "cat": "sushi-roll",
    "img": "gion/soft-shell-salmon-aburi.jpg",
    "price": 145000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Soft Shell Salmon Aburi",
      "en": "Soft Shell Salmon Aburi",
      "ja": "Soft Shell Salmon Aburi"
    },
    "desc": {
      "id": "Soft shell crab, kyuri, salmon aburi, saus mentai, spicy mayo, saus teriyaki, tobiko, dan tanuki.",
      "en": "Soft shell crab, kyuri, salmon aburi, saus mentai, spicy mayo, saus teriyaki, tobiko, dan tanuki.",
      "ja": "Soft shell crab, kyuri, salmon aburi, saus mentai, spicy mayo, saus teriyaki, tobiko, dan tanuki."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "spicy-chicken-katsu-roll",
    "cat": "sushi-roll",
    "img": "gion/spicy-chicken-katsu-roll.jpg",
    "price": 105000,
    "spicy": 2,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Spicy Chicken Katsu Roll",
      "en": "Spicy Chicken Katsu Roll",
      "ja": "Spicy Chicken Katsu Roll"
    },
    "desc": {
      "id": "Chicken katsu, avocado, tamago, cream cheese, togarashi, spicy mayo, tanuki, dan wakame.",
      "en": "Chicken katsu, avocado, tamago, cream cheese, togarashi, spicy mayo, tanuki, dan wakame.",
      "ja": "Chicken katsu, avocado, tamago, cream cheese, togarashi, spicy mayo, tanuki, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-cream-cheese-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-cream-cheese-roll.jpg",
    "price": 135000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Cream Cheese Roll",
      "en": "Salmon Cream Cheese Roll",
      "ja": "Salmon Cream Cheese Roll"
    },
    "desc": {
      "id": "Salmon, kyuri, dan cream cheese.",
      "en": "Salmon, kyuri, dan cream cheese.",
      "ja": "Salmon, kyuri, dan cream cheese."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-cream-cheese-unagi-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-cream-cheese-unagi-roll.jpg",
    "price": 135000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Cream Cheese Unagi Roll",
      "en": "Salmon Cream Cheese Unagi Roll",
      "ja": "Salmon Cream Cheese Unagi Roll"
    },
    "desc": {
      "id": "Unagi, salmon, cream cheese, kyuri, dan aonori.",
      "en": "Unagi, salmon, cream cheese, kyuri, dan aonori.",
      "ja": "Unagi, salmon, cream cheese, kyuri, dan aonori."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-lovers-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-lovers-roll.jpg",
    "price": 125000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Lovers Roll",
      "en": "Salmon Lovers Roll",
      "ja": "Salmon Lovers Roll"
    },
    "desc": {
      "id": "Spicy salmon dan tobiko.",
      "en": "Spicy salmon dan tobiko.",
      "ja": "Spicy salmon dan tobiko."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "giant-salmon-maki",
    "cat": "sushi-roll",
    "img": "gion/giant-salmon-maki.jpg",
    "price": 125000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Giant Salmon Maki",
      "en": "Giant Salmon Maki",
      "ja": "Giant Salmon Maki"
    },
    "desc": {
      "id": "Salmon dan ikura.",
      "en": "Salmon dan ikura.",
      "ja": "Salmon dan ikura."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "hot-geisha-roll",
    "cat": "sushi-roll",
    "img": "gion/hot-geisha-roll.jpg",
    "price": 145000,
    "spicy": 2,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Hot Geisha Roll",
      "en": "Hot Geisha Roll",
      "ja": "Hot Geisha Roll"
    },
    "desc": {
      "id": "Ebi katsu, crab stick, beef, hot sauce, yumyum sauce, saus teriyaki, dan fried onion.",
      "en": "Ebi katsu, crab stick, beef, hot sauce, yumyum sauce, saus teriyaki, dan fried onion.",
      "ja": "Ebi katsu, crab stick, beef, hot sauce, yumyum sauce, saus teriyaki, dan fried onion."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "inari-lovers-roll",
    "cat": "sushi-roll",
    "img": "gion/inari-lovers-roll.jpg",
    "price": 85000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Inari Lovers Roll (6 pcs)",
      "en": "Inari Lovers Roll (6 pcs)",
      "ja": "Inari Lovers Roll (6 pcs)"
    },
    "desc": {
      "id": "Inari, salmon, cream cheese, spicy mayo, saus teriyaki, tobiko, dan wakame.",
      "en": "Inari, salmon, cream cheese, spicy mayo, saus teriyaki, tobiko, dan wakame.",
      "ja": "Inari, salmon, cream cheese, spicy mayo, saus teriyaki, tobiko, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "kiss-of-gion",
    "cat": "sushi-roll",
    "img": "gion/kiss-of-gion.jpg",
    "price": 115000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Kiss of Gion",
      "en": "Kiss of Gion",
      "ja": "Kiss of Gion"
    },
    "desc": {
      "id": "Crab stick, salmon, maguro, avocado, kyuri, spicy mayo, saus teriyaki, ikura, tobiko, dan wakame.",
      "en": "Crab stick, salmon, maguro, avocado, kyuri, spicy mayo, saus teriyaki, ikura, tobiko, dan wakame.",
      "ja": "Crab stick, salmon, maguro, avocado, kyuri, spicy mayo, saus teriyaki, ikura, tobiko, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "kenji-roll",
    "cat": "sushi-roll",
    "img": "gion/kenji-roll.jpg",
    "price": 90000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Kenji Roll",
      "en": "Kenji Roll",
      "ja": "Kenji Roll"
    },
    "desc": {
      "id": "Crab stick, salmon, avocado, ikura, wakame, dan ponzu.",
      "en": "Crab stick, salmon, avocado, ikura, wakame, dan ponzu.",
      "ja": "Crab stick, salmon, avocado, ikura, wakame, dan ponzu."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "negitoro-roll",
    "cat": "sushi-roll",
    "img": "gion/negitoro-roll.jpg",
    "price": 115000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Negitoro Roll",
      "en": "Negitoro Roll",
      "ja": "Negitoro Roll"
    },
    "desc": {
      "id": "Tuna belly, takuan, dan ikura.",
      "en": "Tuna belly, takuan, dan ikura.",
      "ja": "Tuna belly, takuan, dan ikura."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "spicy-aburi-salmon-kani",
    "cat": "sushi-roll",
    "img": "gion/spicy-aburi-salmon-kani.jpg",
    "price": 80000,
    "spicy": 2,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Spicy Aburi Salmon Kani",
      "en": "Spicy Aburi Salmon Kani",
      "ja": "Spicy Aburi Salmon Kani"
    },
    "desc": {
      "id": "Crab stick, salmon aburi, spicy mayo, tobiko, dan wakame.",
      "en": "Crab stick, salmon aburi, spicy mayo, tobiko, dan wakame.",
      "ja": "Crab stick, salmon aburi, spicy mayo, tobiko, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-garlic-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-garlic-roll.jpg",
    "price": 125000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Garlic Roll",
      "en": "Salmon Garlic Roll",
      "ja": "Salmon Garlic Roll"
    },
    "desc": {
      "id": "Salmon, crab stick, tamago, kyuri, tanuki, yumyum sauce, saus teriyaki, dan tobiko.",
      "en": "Salmon, crab stick, tamago, kyuri, tanuki, yumyum sauce, saus teriyaki, dan tobiko.",
      "ja": "Salmon, crab stick, tamago, kyuri, tanuki, yumyum sauce, saus teriyaki, dan tobiko."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-cheese-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-cheese-roll.jpg",
    "price": 130000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Cheese Roll",
      "en": "Salmon Cheese Roll",
      "ja": "Salmon Cheese Roll"
    },
    "desc": {
      "id": "Crab stick, tamago, salmon, mozzarella cheese, spicy mayo, dan ikura.",
      "en": "Crab stick, tamago, salmon, mozzarella cheese, spicy mayo, dan ikura.",
      "ja": "Crab stick, tamago, salmon, mozzarella cheese, spicy mayo, dan ikura."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-volcano-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-volcano-roll.jpg",
    "price": 125000,
    "spicy": 2,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Volcano Roll",
      "en": "Salmon Volcano Roll",
      "ja": "Salmon Volcano Roll"
    },
    "desc": {
      "id": "Ebi katsu, salmon, spicy mayo, tobiko, dan wakame.",
      "en": "Ebi katsu, salmon, spicy mayo, tobiko, dan wakame.",
      "ja": "Ebi katsu, salmon, spicy mayo, tobiko, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-killer-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-killer-roll.jpg",
    "price": 125000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Killer Roll",
      "en": "Salmon Killer Roll",
      "ja": "Salmon Killer Roll"
    },
    "desc": {
      "id": "Salmon, kyuri, spicy mayo, yumyum sauce, tanuki, dan tobiko.",
      "en": "Salmon, kyuri, spicy mayo, yumyum sauce, tanuki, dan tobiko.",
      "ja": "Salmon, kyuri, spicy mayo, yumyum sauce, tanuki, dan tobiko."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "kanitama-dynamite-roll",
    "cat": "sushi-roll",
    "img": "gion/kanitama-dynamite-roll.jpg",
    "price": 65000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Kanitama Dynamite Roll",
      "en": "Kanitama Dynamite Roll",
      "ja": "Kanitama Dynamite Roll"
    },
    "desc": {
      "id": "Cream cheese, crab stick, kyuri, tamago, yumyum sauce, spicy mayo, saus teriyaki, tobiko, dan wakame.",
      "en": "Cream cheese, crab stick, kyuri, tamago, yumyum sauce, spicy mayo, saus teriyaki, tobiko, dan wakame.",
      "ja": "Cream cheese, crab stick, kyuri, tamago, yumyum sauce, spicy mayo, saus teriyaki, tobiko, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-dynamite-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-dynamite-roll.jpg",
    "price": 105000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Dynamite Roll",
      "en": "Salmon Dynamite Roll",
      "ja": "Salmon Dynamite Roll"
    },
    "desc": {
      "id": "Cream cheese, crab stick, kyuri, salmon, scallop, tamago, yumyum sauce, spicy mayo, saus teriyaki, tobiko, dan wakame.",
      "en": "Cream cheese, crab stick, kyuri, salmon, scallop, tamago, yumyum sauce, spicy mayo, saus teriyaki, tobiko, dan wakame.",
      "ja": "Cream cheese, crab stick, kyuri, salmon, scallop, tamago, yumyum sauce, spicy mayo, saus teriyaki, tobiko, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "classic-unagi-roll",
    "cat": "sushi-roll",
    "img": "gion/classic-unagi-roll.jpg",
    "price": 165000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Classic Unagi Roll",
      "en": "Classic Unagi Roll",
      "ja": "Classic Unagi Roll"
    },
    "desc": {
      "id": "Unagi, crab stick, tamago, kyuri, saus teriyaki, dan biji wijen.",
      "en": "Unagi, crab stick, tamago, kyuri, saus teriyaki, dan biji wijen.",
      "ja": "Unagi, crab stick, tamago, kyuri, saus teriyaki, dan biji wijen."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "fried-roll-sushi",
    "cat": "sushi-roll",
    "img": "gion/fried-roll-sushi.jpg",
    "price": 75000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Fried Roll Sushi",
      "en": "Fried Roll Sushi",
      "ja": "Fried Roll Sushi"
    },
    "desc": {
      "id": "Salmon, spicy mayo, saus teriyaki, dan wakame.",
      "en": "Salmon, spicy mayo, saus teriyaki, dan wakame.",
      "ja": "Salmon, spicy mayo, saus teriyaki, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-goma-roll",
    "cat": "sushi-roll",
    "img": "gion/salmon-goma-roll.jpg",
    "price": 125000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Goma Roll",
      "en": "Salmon Goma Roll",
      "ja": "Salmon Goma Roll"
    },
    "desc": {
      "id": "Crab stick, kyuri, tamago, salmon, goma dressing, dan fried potato.",
      "en": "Crab stick, kyuri, tamago, salmon, goma dressing, dan fried potato.",
      "ja": "Crab stick, kyuri, tamago, salmon, goma dressing, dan fried potato."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "unagi-salmon-aburi-roll",
    "cat": "sushi-roll",
    "img": "gion/unagi-salmon-aburi-roll.jpg",
    "price": 125000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Unagi Salmon Aburi Roll",
      "en": "Unagi Salmon Aburi Roll",
      "ja": "Unagi Salmon Aburi Roll"
    },
    "desc": {
      "id": "Unagi, kyuri, tanuki, salmon aburi, saus mentai, spicy mayo, saus teriyaki, dan tobiko.",
      "en": "Unagi, kyuri, tanuki, salmon aburi, saus mentai, spicy mayo, saus teriyaki, dan tobiko.",
      "ja": "Unagi, kyuri, tanuki, salmon aburi, saus mentai, spicy mayo, saus teriyaki, dan tobiko."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "mushroom-roll",
    "cat": "sushi-roll",
    "img": "gion/mushroom-roll.jpg",
    "price": 95000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Mushroom Roll (8 pcs)",
      "en": "Mushroom Roll (8 pcs)",
      "ja": "Mushroom Roll (8 pcs)"
    },
    "desc": {
      "id": "Jamur Jepang tumis, saus teriyaki, dan biji wijen.",
      "en": "Jamur Jepang tumis, saus teriyaki, dan biji wijen.",
      "ja": "Jamur Jepang tumis, saus teriyaki, dan biji wijen."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "grilled-veggie-roll",
    "cat": "sushi-roll",
    "img": "gion/grilled-veggie-roll.jpg",
    "price": 65000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Grilled Veggie Roll (8 pcs)",
      "en": "Grilled Veggie Roll (8 pcs)",
      "ja": "Grilled Veggie Roll (8 pcs)"
    },
    "desc": {
      "id": "Paprika, wortel, bawang putih goreng, dan edamame.",
      "en": "Paprika, wortel, bawang putih goreng, dan edamame.",
      "ja": "Paprika, wortel, bawang putih goreng, dan edamame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "crusted-tofu-teriyaki",
    "cat": "sushi-roll",
    "img": "gion/crusted-tofu-teriyaki.jpg",
    "price": 85000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Crusted Tofu Teriyaki (6 pcs)",
      "en": "Crusted Tofu Teriyaki (6 pcs)",
      "ja": "Crusted Tofu Teriyaki (6 pcs)"
    },
    "desc": {
      "id": "Tahu goreng, negi, garlic chip, beni shoga, dan saus teriyaki.",
      "en": "Tahu goreng, negi, garlic chip, beni shoga, dan saus teriyaki.",
      "ja": "Tahu goreng, negi, garlic chip, beni shoga, dan saus teriyaki."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "crispy-rice-spicy-salmon",
    "cat": "sushi-roll",
    "img": "gion/crispy-rice-spicy-salmon.jpg",
    "price": 120000,
    "spicy": 2,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Crispy Rice Spicy Salmon",
      "en": "Crispy Rice Spicy Salmon",
      "ja": "Crispy Rice Spicy Salmon"
    },
    "desc": {
      "id": "Crispy rice, salmon, spicy mayo, tobiko, dan saus teriyaki.",
      "en": "Crispy rice, salmon, spicy mayo, tobiko, dan saus teriyaki.",
      "ja": "Crispy rice, salmon, spicy mayo, tobiko, dan saus teriyaki."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "crispy-rice-salmon-mentai",
    "cat": "sushi-roll",
    "img": "gion/crispy-rice-salmon-mentai.jpg",
    "price": 120000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Crispy Rice Salmon Mentai",
      "en": "Crispy Rice Salmon Mentai",
      "ja": "Crispy Rice Salmon Mentai"
    },
    "desc": {
      "id": "Crispy rice, salmon, saus mentai, tobiko, dan saus teriyaki.",
      "en": "Crispy rice, salmon, saus mentai, tobiko, dan saus teriyaki.",
      "ja": "Crispy rice, salmon, saus mentai, tobiko, dan saus teriyaki."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "avocado-maki",
    "cat": "maki",
    "img": "gion/avocado-maki.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Avocado Maki",
      "en": "Avocado Maki",
      "ja": "Avocado Maki"
    },
    "desc": {
      "id": "Alpukat dan nasi sushi dalam nori.",
      "en": "Alpukat dan nasi sushi dalam nori.",
      "ja": "Alpukat dan nasi sushi dalam nori."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "kani-maki",
    "cat": "maki",
    "img": "gion/kani-maki.jpg",
    "price": 30000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Kani Maki",
      "en": "Kani Maki",
      "ja": "Kani Maki"
    },
    "desc": {
      "id": "Crab stick dan nasi sushi.",
      "en": "Crab stick dan nasi sushi.",
      "ja": "Crab stick dan nasi sushi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "kani-mentai-maki",
    "cat": "maki",
    "img": "gion/kani-mentai-maki.jpg",
    "price": 50000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Kani Mentai Maki",
      "en": "Kani Mentai Maki",
      "ja": "Kani Mentai Maki"
    },
    "desc": {
      "id": "Crab stick, mentai mayo, dan tobiko.",
      "en": "Crab stick, mentai mayo, dan tobiko.",
      "ja": "Crab stick, mentai mayo, dan tobiko."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "kappa-maki",
    "cat": "maki",
    "img": "gion/kappa-maki.jpg",
    "price": 25000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Kappa Maki",
      "en": "Kappa Maki",
      "ja": "Kappa Maki"
    },
    "desc": {
      "id": "Timun kyuri dan nasi sushi.",
      "en": "Timun kyuri dan nasi sushi.",
      "ja": "Timun kyuri dan nasi sushi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-maki",
    "cat": "maki",
    "img": "gion/salmon-maki.jpg",
    "price": 42000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Maki",
      "en": "Salmon Maki",
      "ja": "Salmon Maki"
    },
    "desc": {
      "id": "Salmon dan nasi sushi.",
      "en": "Salmon dan nasi sushi.",
      "ja": "Salmon dan nasi sushi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "tamago-maki",
    "cat": "maki",
    "img": "gion/tamago-maki.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Tamago Maki",
      "en": "Tamago Maki",
      "ja": "Tamago Maki"
    },
    "desc": {
      "id": "Telur tamago dan nasi sushi.",
      "en": "Telur tamago dan nasi sushi.",
      "ja": "Telur tamago dan nasi sushi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "tuna-maki",
    "cat": "maki",
    "img": "gion/tuna-maki.jpg",
    "price": 36000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Tuna Maki",
      "en": "Tuna Maki",
      "ja": "Tuna Maki"
    },
    "desc": {
      "id": "Tuna dan nasi sushi.",
      "en": "Tuna dan nasi sushi.",
      "ja": "Tuna dan nasi sushi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "unagi-maki",
    "cat": "maki",
    "img": "gion/unagi-maki.jpg",
    "price": 60000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Unagi Maki",
      "en": "Unagi Maki",
      "ja": "Unagi Maki"
    },
    "desc": {
      "id": "Unagi bakar dan nasi sushi.",
      "en": "Unagi bakar dan nasi sushi.",
      "ja": "Unagi bakar dan nasi sushi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "ebi-tempura-maki",
    "cat": "maki",
    "img": "gion/ebi-tempura-maki.jpg",
    "price": 52000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ebi Tempura Maki",
      "en": "Ebi Tempura Maki",
      "ja": "Ebi Tempura Maki"
    },
    "desc": {
      "id": "Ebi tempura, kyuri, dan tobiko.",
      "en": "Ebi tempura, kyuri, dan tobiko.",
      "ja": "Ebi tempura, kyuri, dan tobiko."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "california-maki",
    "cat": "maki",
    "img": "gion/california-maki.jpg",
    "price": 45000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "California Maki",
      "en": "California Maki",
      "ja": "California Maki"
    },
    "desc": {
      "id": "Crab stick, avocado, kyuri, tanuki, dan tobiko.",
      "en": "Crab stick, avocado, kyuri, tanuki, dan tobiko.",
      "ja": "Crab stick, avocado, kyuri, tanuki, dan tobiko."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "chicken-teriyaki-maki",
    "cat": "maki",
    "img": "gion/chicken-teriyaki-maki.jpg",
    "price": 40000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chicken Teriyaki Maki",
      "en": "Chicken Teriyaki Maki",
      "ja": "Chicken Teriyaki Maki"
    },
    "desc": {
      "id": "Ayam teriyaki, kyuri, dan nasi sushi.",
      "en": "Ayam teriyaki, kyuri, dan nasi sushi.",
      "ja": "Ayam teriyaki, kyuri, dan nasi sushi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "negitoro-maki",
    "cat": "maki",
    "img": "gion/negitoro-maki.jpg",
    "price": 45000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Negitoro Maki",
      "en": "Negitoro Maki",
      "ja": "Negitoro Maki"
    },
    "desc": {
      "id": "Tuna belly cincang dan negi.",
      "en": "Tuna belly cincang dan negi.",
      "ja": "Tuna belly cincang dan negi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "spicy-salmon-maki",
    "cat": "maki",
    "img": "gion/spicy-salmon-maki.jpg",
    "price": 45000,
    "spicy": 2,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Spicy Salmon Maki",
      "en": "Spicy Salmon Maki",
      "ja": "Spicy Salmon Maki"
    },
    "desc": {
      "id": "Salmon, mayones, dan hot sauce.",
      "en": "Salmon, mayones, dan hot sauce.",
      "ja": "Salmon, mayones, dan hot sauce."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "torikawa-maki",
    "cat": "maki",
    "img": "gion/torikawa-maki.jpg",
    "price": 37000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Torikawa Maki",
      "en": "Torikawa Maki",
      "ja": "Torikawa Maki"
    },
    "desc": {
      "id": "Kulit ayam, kyuri, tanuki, saus mentai, tobiko, chicken floss, dan wakame.",
      "en": "Kulit ayam, kyuri, tanuki, saus mentai, tobiko, chicken floss, dan wakame.",
      "ja": "Kulit ayam, kyuri, tanuki, saus mentai, tobiko, chicken floss, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-skin-maki",
    "cat": "maki",
    "img": "gion/salmon-skin-maki.jpg",
    "price": 40000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Skin Maki",
      "en": "Salmon Skin Maki",
      "ja": "Salmon Skin Maki"
    },
    "desc": {
      "id": "Kulit salmon goreng, mentai mayo, tanuki, dan wakame.",
      "en": "Kulit salmon goreng, mentai mayo, tanuki, dan wakame.",
      "ja": "Kulit salmon goreng, mentai mayo, tanuki, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "fire-cracker",
    "cat": "maki",
    "img": "gion/fire-cracker.jpg",
    "price": 60000,
    "spicy": 3,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Fire Cracker",
      "en": "Fire Cracker",
      "ja": "Fire Cracker"
    },
    "desc": {
      "id": "Ebi tempura, salmon, spicy mayo, spicy cheetos, saus teriyaki, dan wakame.",
      "en": "Ebi tempura, salmon, spicy mayo, spicy cheetos, saus teriyaki, dan wakame.",
      "ja": "Ebi tempura, salmon, spicy mayo, spicy cheetos, saus teriyaki, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "chopped-salmon-maki",
    "cat": "maki",
    "img": "gion/chopped-salmon-maki.jpg",
    "price": 60000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chopped Salmon Maki",
      "en": "Chopped Salmon Maki",
      "ja": "Chopped Salmon Maki"
    },
    "desc": {
      "id": "Salmon cincang, kyuri, tanuki, ikura, dan wakame.",
      "en": "Salmon cincang, kyuri, tanuki, ikura, dan wakame.",
      "ja": "Salmon cincang, kyuri, tanuki, ikura, dan wakame."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "niku-meshi",
    "cat": "donburi",
    "img": "gion/niku-meshi.jpg",
    "price": 85000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Niku Meshi",
      "en": "Niku Meshi",
      "ja": "Niku Meshi"
    },
    "desc": {
      "id": "Daging sapi, telur, dan bayam di atas nasi.",
      "en": "Daging sapi, telur, dan bayam di atas nasi.",
      "ja": "Daging sapi, telur, dan bayam di atas nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "chicken-katsu-don",
    "cat": "donburi",
    "img": "gion/chicken-katsu-don.jpg",
    "price": 65000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chicken Katsu Don",
      "en": "Chicken Katsu Don",
      "ja": "Chicken Katsu Don"
    },
    "desc": {
      "id": "Chicken katsu, telur, bawang, dan nasi.",
      "en": "Chicken katsu, telur, bawang, dan nasi.",
      "ja": "Chicken katsu, telur, bawang, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "chicken-miso-katsu-don",
    "cat": "donburi",
    "img": "gion/chicken-miso-katsu-don.jpg",
    "price": 70000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chicken Miso Katsu Don",
      "en": "Chicken Miso Katsu Don",
      "ja": "Chicken Miso Katsu Don"
    },
    "desc": {
      "id": "Chicken katsu dengan saus miso, telur, dan nasi.",
      "en": "Chicken katsu dengan saus miso, telur, dan nasi.",
      "ja": "Chicken katsu dengan saus miso, telur, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "beef-yakiniku-don",
    "cat": "donburi",
    "img": "gion/beef-yakiniku-don.jpg",
    "price": 75000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Beef Yakiniku Don",
      "en": "Beef Yakiniku Don",
      "ja": "Beef Yakiniku Don"
    },
    "desc": {
      "id": "Sapi yakiniku, bawang, dan nasi.",
      "en": "Sapi yakiniku, bawang, dan nasi.",
      "ja": "Sapi yakiniku, bawang, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "chicken-teriyaki-don",
    "cat": "donburi",
    "img": "gion/chicken-teriyaki-don.jpg",
    "price": 65000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chicken Teriyaki Don",
      "en": "Chicken Teriyaki Don",
      "ja": "Chicken Teriyaki Don"
    },
    "desc": {
      "id": "Ayam teriyaki, telur, dan nasi.",
      "en": "Ayam teriyaki, telur, dan nasi.",
      "ja": "Ayam teriyaki, telur, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "gyutan-teriyaki-don",
    "cat": "donburi",
    "img": "gion/gyutan-teriyaki-don.jpg",
    "price": 85000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Gyutan Teriyaki Don",
      "en": "Gyutan Teriyaki Don",
      "ja": "Gyutan Teriyaki Don"
    },
    "desc": {
      "id": "Lidah sapi teriyaki, telur, dan nasi.",
      "en": "Lidah sapi teriyaki, telur, dan nasi.",
      "ja": "Lidah sapi teriyaki, telur, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "gyu-truffle-don",
    "cat": "donburi",
    "img": "gion/gyu-truffle-don.jpg",
    "price": 100000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": true,
    "halal": true,
    "name": {
      "id": "Gyu Truffle Don",
      "en": "Gyu Truffle Don",
      "ja": "Gyu Truffle Don"
    },
    "desc": {
      "id": "Sapi truffle, telur, dan nasi.",
      "en": "Sapi truffle, telur, dan nasi.",
      "ja": "Sapi truffle, telur, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "ishiyaki-salmon-butter-don",
    "cat": "donburi",
    "img": "gion/ishiyaki-salmon-butter-don.jpg",
    "price": 125000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ishiyaki Salmon Butter Don",
      "en": "Ishiyaki Salmon Butter Don",
      "ja": "Ishiyaki Salmon Butter Don"
    },
    "desc": {
      "id": "Salmon butter ishiyaki, ikura, dan nasi.",
      "en": "Salmon butter ishiyaki, ikura, dan nasi.",
      "ja": "Salmon butter ishiyaki, ikura, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "ishiyaki-beef-truffle-don",
    "cat": "donburi",
    "img": "gion/ishiyaki-beef-truffle-don.jpg",
    "price": 125000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ishiyaki Beef Truffle Don",
      "en": "Ishiyaki Beef Truffle Don",
      "ja": "Ishiyaki Beef Truffle Don"
    },
    "desc": {
      "id": "Sapi ishiyaki, saus truffle, telur, dan nasi.",
      "en": "Sapi ishiyaki, saus truffle, telur, dan nasi.",
      "ja": "Sapi ishiyaki, saus truffle, telur, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "oyako-don",
    "cat": "donburi",
    "img": "gion/oyako-don.jpg",
    "price": 65000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Oyako Don",
      "en": "Oyako Don",
      "ja": "Oyako Don"
    },
    "desc": {
      "id": "Ayam, telur, bawang bombai, dan nasi.",
      "en": "Ayam, telur, bawang bombai, dan nasi.",
      "ja": "Ayam, telur, bawang bombai, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "beef-curry-rice",
    "cat": "donburi",
    "img": "gion/beef-curry-rice.jpg",
    "price": 100000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Beef Curry Rice",
      "en": "Beef Curry Rice",
      "ja": "Beef Curry Rice"
    },
    "desc": {
      "id": "Kari sapi Jepang dan nasi.",
      "en": "Kari sapi Jepang dan nasi.",
      "ja": "Kari sapi Jepang dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "chicken-katsu-curry-rice",
    "cat": "donburi",
    "img": "gion/chicken-katsu-curry-rice.jpg",
    "price": 70000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Chicken Katsu Curry Rice",
      "en": "Chicken Katsu Curry Rice",
      "ja": "Chicken Katsu Curry Rice"
    },
    "desc": {
      "id": "Chicken katsu, kari Jepang, dan nasi.",
      "en": "Chicken katsu, kari Jepang, dan nasi.",
      "ja": "Chicken katsu, kari Jepang, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "beef-katsu-curry-rice",
    "cat": "donburi",
    "img": "gion/beef-katsu-curry-rice.jpg",
    "price": 95000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Beef Katsu Curry Rice",
      "en": "Beef Katsu Curry Rice",
      "ja": "Beef Katsu Curry Rice"
    },
    "desc": {
      "id": "Beef katsu, kari Jepang, dan nasi.",
      "en": "Beef katsu, kari Jepang, dan nasi.",
      "ja": "Beef katsu, kari Jepang, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "garlic-fried-rice",
    "cat": "donburi",
    "img": "gion/garlic-fried-rice.jpg",
    "price": 45000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Garlic Fried Rice",
      "en": "Garlic Fried Rice",
      "ja": "Garlic Fried Rice"
    },
    "desc": {
      "id": "Nasi goreng bawang putih.",
      "en": "Nasi goreng bawang putih.",
      "ja": "Nasi goreng bawang putih."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "yasai-fried-rice",
    "cat": "donburi",
    "img": "gion/yasai-fried-rice.jpg",
    "price": 45000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Yasai Fried Rice",
      "en": "Yasai Fried Rice",
      "ja": "Yasai Fried Rice"
    },
    "desc": {
      "id": "Nasi goreng sayuran.",
      "en": "Nasi goreng sayuran.",
      "ja": "Nasi goreng sayuran."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salmon-fried-rice",
    "cat": "donburi",
    "img": "gion/salmon-fried-rice.jpg",
    "price": 65000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salmon Fried Rice",
      "en": "Salmon Fried Rice",
      "ja": "Salmon Fried Rice"
    },
    "desc": {
      "id": "Nasi goreng salmon.",
      "en": "Nasi goreng salmon.",
      "ja": "Nasi goreng salmon."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "karubi-don",
    "cat": "donburi",
    "img": "gion/karubi-don.jpg",
    "price": 90000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Karubi Don",
      "en": "Karubi Don",
      "ja": "Karubi Don"
    },
    "desc": {
      "id": "Sapi karubi, telur, dan nasi.",
      "en": "Sapi karubi, telur, dan nasi.",
      "ja": "Sapi karubi, telur, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "hamburg-karubi-don",
    "cat": "donburi",
    "img": "gion/hamburg-karubi-don.jpg",
    "price": 115000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Hamburg Karubi Don",
      "en": "Hamburg Karubi Don",
      "ja": "Hamburg Karubi Don"
    },
    "desc": {
      "id": "Hamburg steak, karubi, telur, dan nasi.",
      "en": "Hamburg steak, karubi, telur, dan nasi.",
      "ja": "Hamburg steak, karubi, telur, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "tori-karubi-don",
    "cat": "donburi",
    "img": "gion/tori-karubi-don.jpg",
    "price": 75000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Tori Karubi Don",
      "en": "Tori Karubi Don",
      "ja": "Tori Karubi Don"
    },
    "desc": {
      "id": "Ayam karubi, telur, dan nasi.",
      "en": "Ayam karubi, telur, dan nasi.",
      "ja": "Ayam karubi, telur, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "kimchi-karubi-don",
    "cat": "donburi",
    "img": "gion/kimchi-karubi-don.jpg",
    "price": 95000,
    "spicy": 2,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Kimchi Karubi Don",
      "en": "Kimchi Karubi Don",
      "ja": "Kimchi Karubi Don"
    },
    "desc": {
      "id": "Sapi karubi, kimchi, telur, dan nasi.",
      "en": "Sapi karubi, kimchi, telur, dan nasi.",
      "ja": "Sapi karubi, kimchi, telur, dan nasi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "gion-tendon",
    "cat": "donburi",
    "img": "gion/gion-tendon.jpg",
    "price": 95000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Gion Tendon",
      "en": "Gion Tendon",
      "ja": "Gion Tendon"
    },
    "desc": {
      "id": "Tempura seafood dan sayuran di atas nasi dengan saus tendon.",
      "en": "Tempura seafood dan sayuran di atas nasi dengan saus tendon.",
      "ja": "Tempura seafood dan sayuran di atas nasi dengan saus tendon."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "ebi-tendon",
    "cat": "donburi",
    "img": "gion/ebi-tendon.jpg",
    "price": 85000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ebi Tendon",
      "en": "Ebi Tendon",
      "ja": "Ebi Tendon"
    },
    "desc": {
      "id": "Tempura ebi di atas nasi dengan saus tendon.",
      "en": "Tempura ebi di atas nasi dengan saus tendon.",
      "ja": "Tempura ebi di atas nasi dengan saus tendon."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "ishikawa-beef",
    "cat": "ishiyaki",
    "img": "gion/ishikawa-beef.jpg",
    "price": 75000,
    "spicy": 0,
    "veg": false,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ishikawa Beef",
      "en": "Ishikawa Beef",
      "ja": "Ishikawa Beef"
    },
    "desc": {
      "id": "Ishikawa beef panggang dengan saus truffle.",
      "en": "Ishikawa beef panggang dengan saus truffle.",
      "ja": "Ishikawa beef panggang dengan saus truffle."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "burnt-cheese-cake",
    "cat": "dessert",
    "img": "gion/burnt-cheese-cake.jpg",
    "price": 56000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Burnt Cheese Cake",
      "en": "Burnt Cheese Cake",
      "ja": "Burnt Cheese Cake"
    },
    "desc": {
      "id": "Cheesecake panggang dengan permukaan karamel.",
      "en": "Cheesecake panggang dengan permukaan karamel.",
      "ja": "Cheesecake panggang dengan permukaan karamel."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "warabi-mochi",
    "cat": "dessert",
    "img": "gion/warabi-mochi.jpg",
    "price": 26000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Warabi Mochi",
      "en": "Warabi Mochi",
      "ja": "Warabi Mochi"
    },
    "desc": {
      "id": "Mochi warabi dengan kuromitsu dan kinako.",
      "en": "Mochi warabi dengan kuromitsu dan kinako.",
      "ja": "Mochi warabi dengan kuromitsu dan kinako."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "warabi-mochi-ogura",
    "cat": "dessert",
    "img": "gion/warabi-mochi-ogura.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Warabi Mochi Ogura",
      "en": "Warabi Mochi Ogura",
      "ja": "Warabi Mochi Ogura"
    },
    "desc": {
      "id": "Mochi warabi dengan pasta kacang merah ogura.",
      "en": "Mochi warabi dengan pasta kacang merah ogura.",
      "ja": "Mochi warabi dengan pasta kacang merah ogura."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "matcha-lava-cake",
    "cat": "dessert",
    "img": "gion/matcha-lava-cake.jpg",
    "price": 66000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Matcha Lava Cake",
      "en": "Matcha Lava Cake",
      "ja": "Matcha Lava Cake"
    },
    "desc": {
      "id": "Kue matcha dengan lelehan matcha di dalamnya.",
      "en": "Kue matcha dengan lelehan matcha di dalamnya.",
      "ja": "Kue matcha dengan lelehan matcha di dalamnya."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "anmitsu",
    "cat": "dessert",
    "img": "gion/anmitsu.jpg",
    "price": 40000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Anmitsu",
      "en": "Anmitsu",
      "ja": "Anmitsu"
    },
    "desc": {
      "id": "Jelly, kacang merah, buah, mochi, dan es krim.",
      "en": "Jelly, kacang merah, buah, mochi, dan es krim.",
      "ja": "Jelly, kacang merah, buah, mochi, dan es krim."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "strawberry-panna-cotta",
    "cat": "dessert",
    "img": "gion/strawberry-panna-cotta.jpg",
    "price": 35000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Strawberry Panna Cotta Regal",
      "en": "Strawberry Panna Cotta Regal",
      "ja": "Strawberry Panna Cotta Regal"
    },
    "desc": {
      "id": "Panna cotta stroberi dengan crumble.",
      "en": "Panna cotta stroberi dengan crumble.",
      "ja": "Panna cotta stroberi dengan crumble."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "mochi-ice-cream",
    "cat": "dessert",
    "img": "gion/mochi-ice-cream.jpg",
    "price": 35000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Mochi Ice Cream (1 pc)",
      "en": "Mochi Ice Cream (1 pc)",
      "ja": "Mochi Ice Cream (1 pc)"
    },
    "desc": {
      "id": "Mochi es krim; pilihan mango, vanilla, matcha, chocolate, atau ogura.",
      "en": "Mochi es krim; pilihan mango, vanilla, matcha, chocolate, atau ogura.",
      "ja": "Mochi es krim; pilihan mango, vanilla, matcha, chocolate, atau ogura."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "salted-matcha-ogura",
    "cat": "drinks",
    "img": "gion/salted-matcha-ogura.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Salted Matcha Ogura",
      "en": "Salted Matcha Ogura",
      "ja": "Salted Matcha Ogura"
    },
    "desc": {
      "id": "Smoothie matcha dengan ogura dan sedikit garam.",
      "en": "Smoothie matcha dengan ogura dan sedikit garam.",
      "ja": "Smoothie matcha dengan ogura dan sedikit garam."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "mango-ice-blend",
    "cat": "drinks",
    "img": "gion/mango-ice-blend.jpg",
    "price": 38000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Mango Ice Blend",
      "en": "Mango Ice Blend",
      "ja": "Mango Ice Blend"
    },
    "desc": {
      "id": "Blended mangga dingin.",
      "en": "Blended mangga dingin.",
      "ja": "Blended mangga dingin."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "strawberry-smoothies",
    "cat": "drinks",
    "img": "gion/strawberry-smoothies.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Strawberry Smoothies",
      "en": "Strawberry Smoothies",
      "ja": "Strawberry Smoothies"
    },
    "desc": {
      "id": "Smoothie stroberi.",
      "en": "Smoothie stroberi.",
      "ja": "Smoothie stroberi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "orange-tea",
    "cat": "drinks",
    "img": "gion/orange-tea.jpg",
    "price": 29000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Orange Tea",
      "en": "Orange Tea",
      "ja": "Orange Tea"
    },
    "desc": {
      "id": "Teh dingin dengan jeruk.",
      "en": "Teh dingin dengan jeruk.",
      "ja": "Teh dingin dengan jeruk."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "lemon-peel-tea",
    "cat": "drinks",
    "img": "gion/lemon-peel-tea.jpg",
    "price": 29000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Lemon Peel Tea",
      "en": "Lemon Peel Tea",
      "ja": "Lemon Peel Tea"
    },
    "desc": {
      "id": "Teh dingin dengan kulit lemon.",
      "en": "Teh dingin dengan kulit lemon.",
      "ja": "Teh dingin dengan kulit lemon."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "strawberry-tea",
    "cat": "drinks",
    "img": "gion/strawberry-tea.jpg",
    "price": 29000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Strawberry Tea",
      "en": "Strawberry Tea",
      "ja": "Strawberry Tea"
    },
    "desc": {
      "id": "Teh dingin stroberi.",
      "en": "Teh dingin stroberi.",
      "ja": "Teh dingin stroberi."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "lychee-stick-berry",
    "cat": "drinks",
    "img": "gion/lychee-stick-berry.jpg",
    "price": 35000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Lychee Stick Berry",
      "en": "Lychee Stick Berry",
      "ja": "Lychee Stick Berry"
    },
    "desc": {
      "id": "Mocktail leci dan berry.",
      "en": "Mocktail leci dan berry.",
      "ja": "Mocktail leci dan berry."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "orange-fiber-juice",
    "cat": "drinks",
    "img": "gion/orange-fiber-juice.jpg",
    "price": 32000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Orange Fiber Juice",
      "en": "Orange Fiber Juice",
      "ja": "Orange Fiber Juice"
    },
    "desc": {
      "id": "Jus jeruk dengan serat.",
      "en": "Jus jeruk dengan serat.",
      "ja": "Jus jeruk dengan serat."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "so-lychee",
    "cat": "drinks",
    "img": "gion/so-lychee.jpg",
    "price": 35000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "So-Lychee",
      "en": "So-Lychee",
      "ja": "So-Lychee"
    },
    "desc": {
      "id": "Mocktail leci dengan soda.",
      "en": "Mocktail leci dengan soda.",
      "ja": "Mocktail leci dengan soda."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "calamansi-kyuri-juice",
    "cat": "drinks",
    "img": "gion/calamansi-kyuri-juice.jpg",
    "price": 38000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Calamansi Kyuri Juice",
      "en": "Calamansi Kyuri Juice",
      "ja": "Calamansi Kyuri Juice"
    },
    "desc": {
      "id": "Jus calamansi dan timun.",
      "en": "Jus calamansi dan timun.",
      "ja": "Jus calamansi dan timun."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "strawberry-rosemary-calamansi-water",
    "cat": "drinks",
    "img": "gion/strawberry-rosemary-calamansi-water.jpg",
    "price": 48000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Strawberry Rosemary Calamansi Water",
      "en": "Strawberry Rosemary Calamansi Water",
      "ja": "Strawberry Rosemary Calamansi Water"
    },
    "desc": {
      "id": "Air calamansi dengan stroberi dan rosemary.",
      "en": "Air calamansi dengan stroberi dan rosemary.",
      "ja": "Air calamansi dengan stroberi dan rosemary."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "ocha",
    "cat": "drinks",
    "img": "gion/ocha.jpg",
    "price": 12000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ocha",
      "en": "Ocha",
      "ja": "Ocha"
    },
    "desc": {
      "id": "Teh hijau Jepang panas.",
      "en": "Teh hijau Jepang panas.",
      "ja": "Teh hijau Jepang panas."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "coca-cola",
    "cat": "drinks",
    "img": "gion/coca-cola.jpg",
    "price": 26000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Coca Cola",
      "en": "Coca Cola",
      "ja": "Coca Cola"
    },
    "desc": {
      "id": "Minuman cola dingin.",
      "en": "Minuman cola dingin.",
      "ja": "Minuman cola dingin."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "sweet-iced-tea",
    "cat": "drinks",
    "img": "gion/sweet-iced-tea.jpg",
    "price": 19000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Sweet Iced Tea",
      "en": "Sweet Iced Tea",
      "ja": "Sweet Iced Tea"
    },
    "desc": {
      "id": "Teh manis dingin.",
      "en": "Teh manis dingin.",
      "ja": "Teh manis dingin."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "pristine",
    "cat": "drinks",
    "img": "gion/pristine.jpg",
    "price": 14000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Pristine",
      "en": "Pristine",
      "ja": "Pristine"
    },
    "desc": {
      "id": "Air mineral.",
      "en": "Air mineral.",
      "ja": "Air mineral."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "iced-tea",
    "cat": "drinks",
    "img": "gion/iced-tea.jpg",
    "price": 19000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Iced Tea",
      "en": "Iced Tea",
      "ja": "Iced Tea"
    },
    "desc": {
      "id": "Teh dingin.",
      "en": "Teh dingin.",
      "ja": "Teh dingin."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "lychee-tea",
    "cat": "drinks",
    "img": "gion/lychee-tea.jpg",
    "price": 29000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Lychee Tea",
      "en": "Lychee Tea",
      "ja": "Lychee Tea"
    },
    "desc": {
      "id": "Teh dingin leci.",
      "en": "Teh dingin leci.",
      "ja": "Teh dingin leci."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  },
  {
    "id": "ice-cream-vanilla",
    "cat": "dessert",
    "img": "gion/ice-cream-vanilla.jpg",
    "price": 18000,
    "spicy": 0,
    "veg": true,
    "nuts": false,
    "cal": 0,
    "popular": false,
    "halal": true,
    "name": {
      "id": "Ice Cream Vanilla",
      "en": "Ice Cream Vanilla",
      "ja": "Ice Cream Vanilla"
    },
    "desc": {
      "id": "Es krim vanila.",
      "en": "Es krim vanila.",
      "ja": "Es krim vanila."
    },
    "story": {
      "id": "Menu halal — tanpa babi dan tanpa alkohol.",
      "en": "Halal menu — no pork and no alcohol.",
      "ja": "ハラルメニュー — 豚肉・アルコール不使用。"
    },
    "pairing": "miso-soup"
  }
];

export const chefs: Chef[] = [
  {
    "name": "Chef Haruto Tanaka",
    "outlet": "KZ-GI",
    "role": "Head Chef",
    "years": 18,
    "specialty": "Shoyu ramen & dashi",
    "sig": "Kizuna Shoyu Ramen",
    "quote": "Kuah yang baik tidak bisa diburu. Ia harus sabar."
  },
  {
    "name": "Chef Aiko Rahmawati",
    "outlet": "KZ-SC",
    "role": "Sushi Master",
    "years": 12,
    "specialty": "Edomae sushi halal",
    "sig": "Kizuna Roll",
    "quote": "Satu potongan harus bercerita tentang laut dan tangan yang membuatnya."
  },
  {
    "name": "Chef Bima Prasetyo",
    "outlet": "KZ-KOKAS",
    "role": "Kitchen Lead",
    "years": 10,
    "specialty": "Donburi & tare",
    "sig": "Chicken Katsu Don",
    "quote": "Kehangatan adalah bumbu yang paling sering terlupakan."
  },
  {
    "name": "Chef Naomi Sato",
    "outlet": "KZ-PP",
    "role": "Pastry Chef",
    "years": 9,
    "specialty": "Matcha patisserie",
    "sig": "Matcha Chiffon",
    "quote": "Manis yang baik harus punya jeda."
  },
  {
    "name": "Chef Rizky Hidayat",
    "outlet": "KZ-AEON",
    "role": "Tempura Specialist",
    "years": 8,
    "specialty": "Tempura & fryer",
    "sig": "Ebi Tempura",
    "quote": "Adonan yang dingin, minyak yang sabar."
  },
  {
    "name": "Chef Sari Wulandari",
    "outlet": "KZ-BOT",
    "role": "Sous Chef",
    "years": 11,
    "specialty": "Dashi nabati",
    "sig": "Vegetarian Shio Ramen",
    "quote": "Rasa sayur bisa dalam, kalau kita mau mendengarkan."
  }
];

export const reviews = [
  {
    "name": "Dinda",
    "text": "Ramen halalnya juara, kuahnya hangat dan tidak berat. Anak-anak suka mochi-nya.",
    "outlet": "KZ-KOKAS"
  },
  {
    "name": "Fajar",
    "text": "Pesan bareng 6 orang, split bill-nya gampang. Pelayanannya ramah banget.",
    "outlet": "KZ-GI"
  },
  {
    "name": "Mei",
    "text": "Kizuna Circle bikin balik lagi. Baru 3 kunjungan, poinnya sudah lumayan.",
    "outlet": "KZ-SC"
  },
  {
    "name": "Rangga",
    "text": "Desain tempatnya tenang, cocok buat makan siang kerja. Tempura-nya renyah.",
    "outlet": "KZ-PP"
  }
];

export const glossary = [
  {
    "term": "Umami",
    "body": "Rasa gurih kelima yang muncul dari glutamat alami — dashi, jamur, dan kaldu ayam."
  },
  {
    "term": "Dashi",
    "body": "Kaldu dasar Jepang dari kombu dan katsuobushi. Di Kizuna kami juga membuat versi nabati dari kombu dan shiitake."
  },
  {
    "term": "Shio-koji",
    "body": "Bumbu fermentasi garam dan beras koji yang melembutkan protein dan menambah kedalaman rasa."
  },
  {
    "term": "Ajitama",
    "body": "Telur rebus setengah matang yang dimarinasi dalam tare, menghasilkan kuning creamy dan putih beraroma."
  }
];

export const tierBenefits = [
  {
    "tier": "Tomodachi 友達",
    "points": "0–999",
    "perks": [
      "1 poin per Rp10.000",
      "Kartu member digital",
      "Promo member bulanan"
    ]
  },
  {
    "tier": "Nakama 仲間",
    "points": "1.000–4.999",
    "perks": [
      "Semua benefit Tomodachi",
      "Minuman ulang tahun gratis",
      "Prioritas antrean reservasi"
    ]
  },
  {
    "tier": "Kazoku 家族",
    "points": "5.000+",
    "perks": [
      "Semua benefit Nakama",
      "Dessert gratis tiap kunjungan",
      "Akses demo masak eksklusif"
    ]
  }
];

export const OPEN_MINUTES = 10 * 60;
export const CLOSE_MINUTES = 22 * 60;
export const TAX_RATE = 0.1;
export const SERVICE_RATE = 0.05;
export const POINT_VALUE_IDR = 200;
export const POINTS_PER_RUPIAH = 10_000;

// Extra dishes for categories that had fewer than five items.
menus.push(...extraMenus);
