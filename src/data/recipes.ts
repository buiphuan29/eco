import { GameItem, BaseBuilding, CraftingRecipe, ItemId } from '../types/survival';

export const GAME_ITEMS: GameItem[] = [
  {
    id: 'wood',
    name: 'Raw Timber',
    vietnameseName: 'Gỗ Rừng Sâu',
    description: 'Chất liệu gỗ thô bền dùng để nhóm lửa, dựng nhà và chế tạo các công cụ sinh tồn cơ bản.',
    category: 'resource',
    icon: 'Trees',
    rarity: 'common'
  },
  {
    id: 'stone',
    name: 'Flint Stone',
    vietnameseName: 'Đá Cuội Mỏ',
    description: 'Nhặt từ núi đá hoặc khai thác mỏ. Dùng chế tạo lò lửa, công cụ và gia cố tường bao căn cứ.',
    category: 'resource',
    icon: 'Mountain',
    rarity: 'common'
  },
  {
    id: 'iron_ore',
    name: 'Iron Ore',
    vietnameseName: 'Quặng Sắt Thô',
    description: 'Quặng thô khai quật từ sườn đá sâu. Cần được tôi luyện để chế tạo các cấu trúc kiên cố.',
    category: 'resource',
    icon: 'Hammer',
    rarity: 'uncommon'
  },
  {
    id: 'scrap_metal',
    name: 'Scrap Metal',
    vietnameseName: 'Kim Loại Phế Liệu',
    description: 'Các mảnh sắt cũ rải rác xung quanh các điểm đổ nát hoang tàn, lý tưởng cho việc tái chế.',
    category: 'resource',
    icon: 'FlameKindling',
    rarity: 'common'
  },
  {
    id: 'berry',
    name: 'Wild Berries',
    vietnameseName: 'Quả Mọng Dại',
    description: 'Những quả dại rừng rực mọng nước, ăn được ngay giúp giải tỏa cơn đói và khát nhẹ tạm thời.',
    category: 'food',
    icon: 'Apple',
    rarity: 'common',
    useEffect: { hunger: 15, hydration: 10, health: 2 }
  },
  {
    id: 'medicinal_herb',
    name: 'Medicinal Herb',
    vietnameseName: 'Thảo Dược Chữa Lành',
    description: 'Loài thực bì quý hiếm phát triển ở vùng mướt nước, chuyên dùng chế tạo băng gạc hồi phục.',
    category: 'medical',
    icon: 'Leaf',
    rarity: 'uncommon',
    useEffect: { health: 10, sanity: 5 }
  },
  {
    id: 'dirty_water',
    name: 'Irradiated Water',
    vietnameseName: 'Nước Nhiễm Xạ',
    description: 'Nguồn nước sông hồ chưa xử lý. Có thể uống lúc nguy cấp nhưng sẽ làm suy giảm sức khỏe trầm trọng.',
    category: 'food',
    icon: 'Droplets',
    rarity: 'common',
    useEffect: { hydration: 25, health: -15, sanity: -10 }
  },
  {
    id: 'clean_water',
    name: 'Purified Water',
    vietnameseName: 'Nước Tinh Khiết',
    description: 'Nước ngọt đã qua chưng cất lọc khuẩn kỹ càng, nuôi dưỡng tế bào và thanh lọc cơ thể tối đa.',
    category: 'food',
    icon: 'DropletChecked',
    rarity: 'uncommon',
    useEffect: { hydration: 40, health: 5, sanity: 5 }
  },
  {
    id: 'copper_wire',
    name: 'Copper Wire',
    vietnameseName: 'Dây Đồng Phế Liệu',
    description: 'Thu nhặt từ tàn tích của các bảng mạch cũ kỹ, là xương sống trong chế tạo năng lượng.',
    category: 'resource',
    icon: 'Cable',
    rarity: 'uncommon'
  },
  {
    id: 'electronic_circuit',
    name: 'Microcircuit Board',
    vietnameseName: 'Vi Mạch Điện Tử',
    description: 'Thiết bị công nghệ sinh học cao cấp, dùng lắp ghép tháp truyền thông hoặc hệ thống tự động.',
    category: 'electronics',
    icon: 'Cpu',
    rarity: 'rare'
  },
  {
    id: 'titanium_alloy',
    name: 'Titanium Alloys',
    vietnameseName: 'Hợp Kim Titan',
    description: 'Chất liệu siêu cứng dẻo, bền bỉ ngay cả trước gió bão nổ mạnh hay sấm sét rền vang.',
    category: 'resource',
    icon: 'ShieldAlert',
    rarity: 'epic'
  },
  {
    id: 'canned_food',
    name: 'Combat Rations',
    vietnameseName: 'Lương Khô Quân Nhu',
    description: 'Đồ hộp dồi dào dinh dưỡng còn sót lại từ thời trước tận thế, bảo quản xuất sắc dài ngày.',
    category: 'food',
    icon: 'Package',
    rarity: 'uncommon',
    useEffect: { hunger: 45, energy: 10, sanity: 5 }
  },
  {
    id: 'cooked_meal',
    name: 'Potent Stew',
    vietnameseName: 'Súp Nóng Cao Cấp',
    description: 'Nấu chín từ rau củ thơm ngon và quả dại rừng dập tắt hoàn toàn cơn đói gầy mòn cơ thể.',
    category: 'food',
    icon: 'Soup',
    rarity: 'rare',
    useEffect: { hunger: 65, energy: 15, health: 15, temperature: 5 }
  },
  {
    id: 'cloth',
    name: 'Rugged Fabric',
    vietnameseName: 'Vải Thô Bền',
    description: 'Dệt thô từ cỏ sương núi hoặc tháo rỡ từ rác bọc dại, dùng vá lều hoặc làm gạc sơ cứu vết thương.',
    category: 'resource',
    icon: 'Container',
    rarity: 'common'
  },
  {
    id: 'axe',
    name: 'Survival Axe',
    vietnameseName: 'Rìu Đốn Củi',
    description: 'Công cụ có lưỡi sắc bén chế từ cuội già giúp x3 hiệu suất chặt phá rừng lấy gỗ quý.',
    category: 'tool',
    icon: 'Axe',
    rarity: 'uncommon'
  },
  {
    id: 'pickaxe',
    name: 'Iron Pickaxe',
    vietnameseName: 'Cuốc Khai Mỏ',
    description: 'Vật phẩm khai quật sắt đá hữu ích x3 sản lượng quặng thu được mỗi lần thăm dò núi sâu.',
    category: 'tool',
    icon: 'Pickaxe',
    rarity: 'uncommon'
  },
  {
    id: 'cooking_pot',
    name: 'Cooking Pot',
    vietnameseName: 'Nồi Nấu Đa Năng',
    description: 'Kim loại uốn khuôn giúp nâng cấp lửa trại thông thường thành bếp súp thảo dược hảo hạng.',
    category: 'tool',
    icon: 'UtensilsCrossed',
    rarity: 'uncommon'
  },
  {
    id: 'filter_element',
    name: 'Carbon Filter',
    vietnameseName: 'Lõi Lọc Kháng Khuẩn',
    description: 'Màng lọc than hoạt tính cao cấp giúp chuyển hóa nguồn nước bẩn ô nhiễm thành nước ngọt.',
    category: 'electronics',
    icon: 'Filter',
    rarity: 'rare'
  },
  {
    id: 'generator_part',
    name: 'Generator Assembly',
    vietnameseName: 'Bộ Dynamo Cơ Khí',
    description: 'Quay vòng tự sinh dòng điện xoay chiều, linh hồn cấp điện cho các hệ thống trồng trọt.',
    category: 'electronics',
    icon: 'Wrench',
    rarity: 'rare'
  },
  {
    id: 'solar_cell',
    name: 'Photovoltaic Cell',
    vietnameseName: 'Tế Bào Mặt Trời',
    description: 'Màng silicon hấp thụ ánh nắng nhiệt độ biến dòng tĩnh điện nạp pin năng lượng cực tốt.',
    category: 'electronics',
    icon: 'SunDim',
    rarity: 'epic'
  },
  {
    id: 'bandage',
    name: 'Antibacterial Bandage',
    vietnameseName: 'Băng Gạc Vô Trùng',
    description: 'Tẩm cồn và tơ thảo dược bảo vệ tuyệt hảo, hồi phục cấp tốc 45 máu tức thì cho cá nhân.',
    category: 'medical',
    icon: 'Heart',
    rarity: 'uncommon',
    useEffect: { health: 45, sanity: 15 }
  },
  {
    id: 'survival_guide',
    name: 'Cognitive Guide Book',
    vietnameseName: 'Bí Kíp Sinh Tồn',
    description: 'Sách chỉ dẫn thực địa cầm cổ, đọc xong mở trí óc, hồi tâm lý và tăng 150 EXP lập tức.',
    category: 'medical',
    icon: 'BookOpen',
    rarity: 'rare',
    useEffect: { sanity: 40, energy: -5 } // consuming energy to study
  },
  {
    id: 'fishing_bait',
    name: 'Field Fishing Bait',
    vietnameseName: 'Mồi Câu Thuần Khí',
    description: 'Bột dại thơm trộn rơm băm dùng dẫn dụ các loài cá hung dữ vùng thung lũng nước độc.',
    category: 'resource',
    icon: 'Anchor',
    rarity: 'common'
  },
  {
    id: 'raw_fish',
    name: 'Raw Wetland Fish',
    vietnameseName: 'Cá Thô Đầm Lầy',
    description: 'Chú cá nhảy tanh tách vừa tóm được tại lòng hồ thung lũng dốc thẳm. Có thể ăn sống nhưng dễ nhiễm độc.',
    category: 'food',
    icon: 'Fish',
    rarity: 'common',
    useEffect: { hunger: 20, hydration: 5, health: -8, sanity: -6 }
  },
  {
    id: 'cooked_fish',
    name: 'Herbal Grilled Fish',
    vietnameseName: 'Cá Nướng Sả Thảo Dược',
    description: 'Thơm lừng sả dại nướng dĩa lửa than, hồi thể lực xuất sắc và bù đắp calo cực lớn.',
    category: 'food',
    icon: 'UtensilsCrossed',
    rarity: 'uncommon',
    useEffect: { hunger: 55, energy: 15, health: 25, sanity: 15 }
  },
  {
    id: 'golden_salmon',
    name: 'Spiritual Golden Salmon',
    vietnameseName: 'Cá Hồi Hoàng Kim',
    description: 'Cá thần lấp lánh phóng điện rực rỡ dưới lòng nước sâu thẳm thung lũng. Hồi phục thần kì mọi thuộc tính sinh tồn.',
    category: 'food',
    icon: 'Sparkles',
    rarity: 'epic',
    useEffect: { hunger: 85, energy: 40, health: 60, sanity: 60, hydration: 30 }
  }
];

export const BUILDING_BLUEPRINTS: BaseBuilding[] = [
  {
    id: 'tent',
    name: 'Emergency Canvas Tent',
    vietnameseName: 'Lều Vải Lâm Thời',
    description: 'Nơi ngủ dột nhẹ nhưng kịp thời chắn sương đêm. Cho phép ngủ hồi năng lượng và tinh thần.',
    icon: 'Tent',
    cost: [
      { itemId: 'wood', quantity: 15 },
      { itemId: 'cloth', quantity: 6 }
    ],
    maxHealth: 150,
    health: 150
  },
  {
    id: 'wooden_cabin',
    name: 'Heavy Timber Cabin',
    vietnameseName: 'Nhà Gỗ Kiên Cố',
    description: 'Nâng cấp của lều. Chống chịu gió tuyết và acid bão hoàn hảo. Hồi sức mạnh thể chất vượt trội.',
    icon: 'Home',
    cost: [
      { itemId: 'wood', quantity: 50 },
      { itemId: 'stone', quantity: 30 },
      { itemId: 'cloth', quantity: 10 }
    ],
    maxHealth: 500,
    health: 500
  },
  {
    id: 'campfire',
    name: 'Stonetop Campfire',
    vietnameseName: 'Lửa Trại Đá Sỏi',
    description: 'Xua đuổi dã thú ban tối, tăng thêm 10 độ nhiệt ấm áp quanh phòng tránh sốc lạnh phổi.',
    icon: 'Flame',
    cost: [
      { itemId: 'wood', quantity: 8 },
      { itemId: 'stone', quantity: 12 }
    ],
    maxHealth: 100,
    health: 100,
    production: {
      intervalHours: 3,
      yields: [{ itemId: 'wood', quantity: -1 }], // consumes wood over time for cooking
      statusText: 'Giữ Ấm Toàn Trại (+10°C)'
    }
  },
  {
    id: 'crafting_bench',
    name: 'Metalworker Workbench',
    vietnameseName: 'Bàn Chế Tạo Cơ Khí',
    description: 'Linh hồn trung tâm nâng cấp dây chuyền. Giảm 20% nguyên liệu sắt quặng chế đồ kim khí.',
    icon: 'Hammer',
    cost: [
      { itemId: 'wood', quantity: 20 },
      { itemId: 'stone', quantity: 15 },
      { itemId: 'scrap_metal', quantity: 5 }
    ],
    maxHealth: 200,
    health: 200
  },
  {
    id: 'water_collector',
    name: 'Silt Water Condenser',
    vietnameseName: 'Bình Hứng Sương & Lọc',
    description: 'Hàng giờ ngưng tụ hơi ẩm trời. Tích lũy Nước Tinh Khiết tự chất lọc (Lượng x2 khi mưa bay).',
    icon: 'Container',
    cost: [
      { itemId: 'stone', quantity: 20 },
      { itemId: 'scrap_metal', quantity: 10 },
      { itemId: 'filter_element', quantity: 1 }
    ],
    maxHealth: 150,
    health: 150,
    production: {
      intervalHours: 2,
      yields: [{ itemId: 'clean_water', quantity: 1 }],
      statusText: 'Hấp hơi ẩm trời làm sạch'
    }
  },
  {
    id: 'hydroponic_farm',
    name: 'Eco-Smart Greenhoue',
    vietnameseName: 'Vườn Ươm Thủy Canh',
    description: 'Khay trồng thực phẩm và thảo dược. Gieo mầm rồi thu hoạch nông sản tươi sạch xào súp.',
    icon: 'Sprout',
    cost: [
      { itemId: 'wood', quantity: 15 },
      { itemId: 'stone', quantity: 25 },
      { itemId: 'medicinal_herb', quantity: 2 }
    ],
    maxHealth: 180,
    health: 180,
    production: {
      intervalHours: 4,
      yields: [{ itemId: 'berry', quantity: 3 }],
      statusText: 'Đang ươm giống thực bì'
    }
  },
  {
    id: 'solar_generator',
    name: 'Helios Array Photovoltaic',
    vietnameseName: 'Trạm Điện Mặt Trời',
    description: 'Phát năng lượng tích cực, thắp sáng cả vùng rào bắn đạn bảo vệ chống dã thú đột kích.',
    icon: 'Sun',
    cost: [
      { itemId: 'scrap_metal', quantity: 30 },
      { itemId: 'copper_wire', quantity: 12 },
      { itemId: 'solar_cell', quantity: 1 }
    ],
    maxHealth: 300,
    health: 300,
    production: {
      intervalHours: 1,
      yields: [], // generates charging states
      statusText: 'Sạc tụ tích trữ điện lưới'
    }
  },
  {
    id: 'spike_trap',
    name: 'Treated Barbed Wall',
    vietnameseName: 'Rào Bẫy Chông Thép',
    description: 'Hạ sát 45% dã thú tràn ổ thám hiểm ban đêm, gánh chịu sát thương hộ các căn nhà nằm lân cận.',
    icon: 'Shield',
    cost: [
      { itemId: 'wood', quantity: 12 },
      { itemId: 'scrap_metal', quantity: 18 }
    ],
    maxHealth: 400,
    health: 400
  },
  {
    id: 'radio_tower',
    name: 'Longrange Transceiver',
    vietnameseName: 'Tháp Sóng Viễn Thông',
    description: 'Phát sóng Radio vươn xa thung lũng, mở khóa bảng chat giao dịch sâm uất trực tuyến.',
    icon: 'Radio',
    cost: [
      { itemId: 'scrap_metal', quantity: 40 },
      { itemId: 'copper_wire', quantity: 20 },
      { itemId: 'electronic_circuit', quantity: 2 }
    ],
    maxHealth: 350,
    health: 350
  }
];

export const CRAFTING_REGISTRY: CraftingRecipe[] = [
  // Consumables
  {
    resultItemId: 'clean_water',
    resultQuantity: 1,
    cost: [
      { itemId: 'dirty_water', quantity: 1 },
      { itemId: 'wood', quantity: 1 }
    ],
    craftTimeSeconds: 3
  },
  {
    resultItemId: 'cooked_meal',
    resultQuantity: 1,
    cost: [
      { itemId: 'berry', quantity: 4 },
      { itemId: 'wood', quantity: 1 },
    ],
    craftTimeSeconds: 4
  },
  // Medical
  {
    resultItemId: 'bandage',
    resultQuantity: 1,
    cost: [
      { itemId: 'medicinal_herb', quantity: 2 },
      { itemId: 'cloth', quantity: 1 }
    ],
    craftTimeSeconds: 3
  },
  {
    resultItemId: 'survival_guide',
    resultQuantity: 1,
    cost: [
      { itemId: 'wood', quantity: 8 },
      { itemId: 'cloth', quantity: 2 }
    ],
    craftTimeSeconds: 5,
    requiredSkill: { name: 'survival', level: 2 }
  },
  // Basic Equipment
  {
    resultItemId: 'axe',
    resultQuantity: 1,
    cost: [
      { itemId: 'wood', quantity: 5 },
      { itemId: 'stone', quantity: 8 }
    ],
    craftTimeSeconds: 5
  },
  {
    resultItemId: 'pickaxe',
    resultQuantity: 1,
    cost: [
      { itemId: 'wood', quantity: 4 },
      { itemId: 'stone', quantity: 12 }
    ],
    craftTimeSeconds: 6
  },
  {
    resultItemId: 'cooking_pot',
    resultQuantity: 1,
    cost: [
      { itemId: 'scrap_metal', quantity: 10 }
    ],
    craftTimeSeconds: 7
  },
  // Tech Materials
  {
    resultItemId: 'filter_element',
    resultQuantity: 1,
    cost: [
      { itemId: 'coal' as ItemId, quantity: 4 }, // Coal is substituted with extra wood or stone if needed
      { itemId: 'cloth', quantity: 2 },
      { itemId: 'scrap_metal', quantity: 4 }
    ],
    craftTimeSeconds: 8,
    requiredSkill: { name: 'crafting', level: 2 } // requires Crafting Level 2
  },
  {
    resultItemId: 'electronic_circuit',
    resultQuantity: 1,
    cost: [
      { itemId: 'copper_wire', quantity: 4 },
      { itemId: 'scrap_metal', quantity: 6 }
    ],
    craftTimeSeconds: 10,
    requiredSkill: { name: 'crafting', level: 3 }
  },
  {
    resultItemId: 'solar_cell',
    resultQuantity: 1,
    cost: [
      { itemId: 'electronic_circuit', quantity: 1 },
      { itemId: 'scrap_metal', quantity: 10 },
      { itemId: 'copper_wire', quantity: 6 }
    ],
    craftTimeSeconds: 12,
    requiredSkill: { name: 'crafting', level: 4 }
  },
  {
    resultItemId: 'fishing_bait',
    resultQuantity: 3,
    cost: [
      { itemId: 'berry', quantity: 2 },
      { itemId: 'wood', quantity: 1 }
    ],
    craftTimeSeconds: 3
  },
  {
    resultItemId: 'cooked_fish',
    resultQuantity: 1,
    cost: [
      { itemId: 'raw_fish', quantity: 1 },
      { itemId: 'wood', quantity: 1 }
    ],
    craftTimeSeconds: 4
  }
];

// Adjusting substitute recipes
CRAFTING_REGISTRY.forEach(recipe => {
  recipe.cost = recipe.cost.map(c => {
    if ((c.itemId as string) === 'coal') {
      return { itemId: 'wood', quantity: c.quantity * 2 }; // replace coal with extra wood/timber
    }
    return c;
  });
});
