export interface MapNode {
  id: string;
  x: number;
  y: number;
  name: string;
  vietnameseName: string;
  description: string;
  biomeType: 'forest' | 'mine' | 'river' | 'desert' | 'military';
  colorHex: string;
  energyCost: number;
  threatLevel: 'low' | 'medium' | 'high' | 'deadly';
  possibleLoot: { itemId: string; name: string; chance: number; maxQty: number }[];
}

export const OPEN_WORLD_MAP: MapNode[] = [
  {
    id: 'camp_center',
    x: 3,
    y: 3,
    name: 'Home Sanctuary',
    vietnameseName: 'Căn Cứ Đầu Não của Bạn',
    description: 'Nơi duy nhất an toàn tuyệt đối, sưởi ấm tâm hồn bạn giữa đại ngàn giá rét.',
    biomeType: 'forest',
    colorHex: '#10b981',
    energyCost: 0,
    threatLevel: 'low',
    possibleLoot: []
  },
  {
    id: 'pine_meadow',
    x: 2,
    y: 3,
    name: 'Evergreen Canopy',
    vietnameseName: 'Rừng Thông Đỏ Rậm Rạp',
    description: 'Bạt ngàn cây cối xum xuê. Điểm du khảo dồi dào tài nguyên Gỗ thô, Quả dại tươi mát và Thảo dược mộc.',
    biomeType: 'forest',
    colorHex: '#047857',
    energyCost: 15,
    threatLevel: 'low',
    possibleLoot: [
      { itemId: 'wood', name: 'Gỗ Rừng Sâu', chance: 0.9, maxQty: 6 },
      { itemId: 'berry', name: 'Quả Mọng Dại', chance: 0.7, maxQty: 4 },
      { itemId: 'medicinal_herb', name: 'Thảo Dược', chance: 0.4, maxQty: 2 },
      { itemId: 'cloth', name: 'Vải Thô Bền', chance: 0.3, maxQty: 1 }
    ]
  },
  {
    id: 'forgotten_quarry',
    x: 4,
    y: 2,
    name: 'Forgotten Quarry',
    vietnameseName: 'Mỏ Khai Thác Bỏ Hoang',
    description: 'Vực sâu chất chồng xỉ sỏi nứt nẻ. Thích hợp nhất cho tìm kiếm Cuội già cứng cáp và Quặng sắt thô rỉ sét.',
    biomeType: 'mine',
    colorHex: '#4b5563',
    energyCost: 20,
    threatLevel: 'medium',
    possibleLoot: [
      { itemId: 'stone', name: 'Đá Cuội Mỏ', chance: 0.85, maxQty: 8 },
      { itemId: 'iron_ore', name: 'Quặng Sắt Thô', chance: 0.6, maxQty: 4 },
      { itemId: 'scrap_metal', name: 'Kim Loại Phế Liệu', chance: 0.5, maxQty: 3 }
    ]
  },
  {
    id: 'murky_deltas',
    x: 3,
    y: 1,
    name: 'Acidic Delta Rapids',
    vietnameseName: 'Sông Nguồn Chết Ô Nhiễm',
    description: 'Dòng nước đục ngầu cuồn cuộn bùn sương thải. Nguồn dồi dào nước nhiễm xạ, dây cáp đồng và vỏ nhôm phế tích.',
    biomeType: 'river',
    colorHex: '#06b6d4',
    energyCost: 18,
    threatLevel: 'medium',
    possibleLoot: [
      { itemId: 'dirty_water', name: 'Nước Nhiễm Xạ', chance: 0.95, maxQty: 5 },
      { itemId: 'copper_wire', name: 'Dây Đồng Cũ', chance: 0.5, maxQty: 3 },
      { itemId: 'scrap_metal', name: 'Mảnh Sắt', chance: 0.6, maxQty: 4 }
    ]
  },
  {
    id: 'scorch_dunes',
    x: 5,
    y: 4,
    name: 'Irradiated Scorched Dunes',
    vietnameseName: 'Hoang Mạc Cát Nhiệt Xạ',
    description: 'Cát bay lốc vàng chói tai. Áp lực mất nước cực cao nhưng đổi lại nhiều linh kiện Pin năng lượng hóa cổ phát tích cực quý.',
    biomeType: 'desert',
    colorHex: '#d97706',
    energyCost: 25,
    threatLevel: 'high',
    possibleLoot: [
      { itemId: 'stone', name: 'Đá Lửa', chance: 0.7, maxQty: 4 },
      { itemId: 'copper_wire', name: 'Dây Đồng Phế Liệu', chance: 0.6, maxQty: 4 },
      { itemId: 'solar_cell', name: 'Mảnh Pin Mặt Trời', chance: 0.15, maxQty: 1 },
      { itemId: 'electronic_circuit', name: 'Vi Mạch Cổ', chance: 0.1, maxQty: 1 }
    ]
  },
  {
    id: 'bunker_99',
    x: 1,
    y: 5,
    name: 'Bunker 099 Command Core',
    vietnameseName: 'Ngoại Vi Quân Khu Bunker 099',
    description: 'Khu trại rào gai rụng đầy vỏ đạn súng trường, ẩn chứa lương khô cấp quân, băng gạc vô trùng và hợp kim titan hiếm thấy.',
    biomeType: 'military',
    colorHex: '#b91c1c',
    energyCost: 35,
    threatLevel: 'deadly',
    possibleLoot: [
      { itemId: 'canned_food', name: 'Lương Khô', chance: 0.75, maxQty: 3 },
      { itemId: 'bandage', name: 'Băng Gạc', chance: 0.5, maxQty: 2 },
      { itemId: 'titanium_alloy', name: 'Hợp Kim Titan', chance: 0.35, maxQty: 1 },
      { itemId: 'electronic_circuit', name: 'Vi Mạch Sợi', chance: 0.4, maxQty: 2 }
    ]
  },
  {
    id: 'red_swamps',
    x: 5,
    y: 1,
    name: 'Bloodrust Swamplands',
    vietnameseName: 'Đầm Lầy Rỉ Máu',
    description: 'Vùng đầm lầy rỉ sét chứa nhiều phế tích của nền văn minh cũ, thảo mộc chữa trị siêu tốt.',
    biomeType: 'river',
    colorHex: '#701a75',
    energyCost: 22,
    threatLevel: 'high',
    possibleLoot: [
      { itemId: 'medicinal_herb', name: 'Thảo Dược', chance: 0.8, maxQty: 4 },
      { itemId: 'cloth', name: 'Vải Sợi', chance: 0.6, maxQty: 3 },
      { itemId: 'scrap_metal', name: 'Sắt Vụn', chance: 0.6, maxQty: 4 }
    ]
  },
  {
    id: 'crystal_peak',
    x: 1,
    y: 2,
    name: 'Prismatic Mountain Peak',
    vietnameseName: 'Cửa Ải Đỉnh Sương Giá',
    description: 'Gió bão quét sạch không khí. Khai quật cực tốt mỏ đá phong ấn chứa quặng dồi dào chất dẫn.',
    biomeType: 'mine',
    colorHex: '#6366f1',
    energyCost: 28,
    threatLevel: 'high',
    possibleLoot: [
      { itemId: 'iron_ore', name: 'Quặng Sắt', chance: 0.85, maxQty: 6 },
      { itemId: 'titanium_alloy', name: 'Hợp Kim Titan', chance: 0.2, maxQty: 1 },
      { itemId: 'stone', name: 'Sỏi Trắng', chance: 0.9, maxQty: 5 }
    ]
  },
  {
    id: 'nuclear_power_plant',
    x: 6,
    y: 5,
    name: 'Radioactive Reactor Husk',
    vietnameseName: 'Vỏ Lò Phản Ứng Hạt Nhân Rò Rỉ',
    description: 'Nơi bê tông nứt nẻ lấp lánh bức xạ lục lam huyền bí. Cực kì nguy hiểm nhưng chứa đựng vô vàn phế tích mạch công nghệ cao của thế giới cũ.',
    biomeType: 'military',
    colorHex: '#dc2626',
    energyCost: 38,
    threatLevel: 'deadly',
    possibleLoot: [
      { itemId: 'electronic_circuit', name: 'Vi Mạch Sợi', chance: 0.65, maxQty: 3 },
      { itemId: 'solar_cell', name: 'Mảnh Pin Mặt Trời', chance: 0.5, maxQty: 2 },
      { itemId: 'generator_part', name: 'Linh Kiện Máy Phát', chance: 0.3, maxQty: 1 },
      { itemId: 'titanium_alloy', name: 'Hợp Kim Titan', chance: 0.4, maxQty: 1 }
    ]
  },
  {
    id: 'sunken_shipwreck',
    x: 0,
    y: 3,
    name: 'Sunken Rust Shipwreck',
    vietnameseName: 'Phế Tích Xác Tàu Đắm Lòng Sông',
    description: 'Chiếc xà lan rỉ sét chìm một nửa dưới bùn nước độc súng sỏi hồ thung lũng. Rất thích hợp để lượm đồ câu cá dại và mồi dại dồi dào dâng tràn.',
    biomeType: 'river',
    colorHex: '#0284c7',
    energyCost: 24,
    threatLevel: 'medium',
    possibleLoot: [
      { itemId: 'fishing_bait', name: 'Mồi Câu Thuần Khí', chance: 0.8, maxQty: 5 },
      { itemId: 'raw_fish', name: 'Cá Thô Đầm Lầy', chance: 0.7, maxQty: 3 },
      { itemId: 'copper_wire', name: 'Dây Đồng Cũ', chance: 0.6, maxQty: 4 },
      { itemId: 'scrap_metal', name: 'Sắt Vụn', chance: 0.6, maxQty: 4 }
    ]
  },
  {
    id: 'deep_jungle',
    x: 2,
    y: 0,
    name: 'Mutated Primeval Jungle',
    vietnameseName: 'Mật Lâm Nguyên Sinh Đột Biến Gen',
    description: 'Thực vật khổng lồ tỏa phấn hoa huỳnh quang xanh rờn. Đất rừng mục nát nở bạt ngàn nấm dược liệu hảo hạng và sâm gai.',
    biomeType: 'forest',
    colorHex: '#15803d',
    energyCost: 26,
    threatLevel: 'high',
    possibleLoot: [
      { itemId: 'medicinal_herb', name: 'Thảo Dược', chance: 0.9, maxQty: 6 },
      { itemId: 'berry', name: 'Quả Mọng Đột Biến', chance: 0.85, maxQty: 5 },
      { itemId: 'wood', name: 'Gỗ Mềm', chance: 0.7, maxQty: 4 },
      { itemId: 'survival_guide', name: 'Sáp Học Cẩm Nang', chance: 0.15, maxQty: 1 }
    ]
  },
  {
    id: 'subterranean_bunker',
    x: 6,
    y: 1,
    name: 'Frozen Obsidian Chasm',
    vietnameseName: 'Khe Nứt Đá Obsidian Đen Huyền',
    description: 'Vực thẳm của dòng nham thạch nguội lạnh hóa tinh thể đen góc cạnh. Nguồn cung cấp tài nguyên tinh quặng thô và thạch đá cực sắc lạnh.',
    biomeType: 'mine',
    colorHex: '#3730a3',
    energyCost: 30,
    threatLevel: 'high',
    possibleLoot: [
      { itemId: 'stone', name: 'Đá Obsidian', chance: 0.9, maxQty: 8 },
      { itemId: 'iron_ore', name: 'Quặng Sắt Đậm Đặc', chance: 0.75, maxQty: 5 },
      { itemId: 'titanium_alloy', name: 'Hợp Kim Titan', chance: 0.25, maxQty: 1 }
    ]
  }
];
