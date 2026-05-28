import { StoryEvent } from '../types/survival';

export const STORY_POOL: StoryEvent[] = [
  {
    id: 'sentry_drone',
    title: 'Cracked Patrol Drone',
    vietnameseTitle: 'Tuần Tra Drone Rạn Nứt',
    description: 'A smoking patrol drone lies half-buried in the soil, its optical sensors pulsing a dying amber light. It is a leftover of the old quarantine forces.',
    vietnameseDescription: 'Một chú robot trinh sát (drone) đang xì khói nghi ngút nằm chúi mình trong sình lầy, ống kính quang học chớp nháy màu cam hấp hối. Đây có vẻ là tàn tích chiến tranh xưa cũ.',
    choices: [
      {
        text: 'Salvage the core circuits with a Pickaxe',
        vietnameseText: 'Dùng Cuốc Khai Mỏ cậy lấy bộ vi mạch trung tâm',
        requires: { itemId: 'pickaxe', quantity: 1 },
        result: {
          text: 'Success! You carefully unscrewed the chassis and extracted pristine scrap and microcurrent wires.',
          vietnameseText: 'Thành công rực rỡ! Bạn nhẹ nhàng lậy nắp vỏ thép, rút gọn gàng bo mạch quý giá cùng đống dây đồng bền bỉ.',
          statsChange: { energy: -10 },
          itemsAwarded: [
            { itemId: 'electronic_circuit', quantity: 1 },
            { itemId: 'copper_wire', quantity: 3 },
            { itemId: 'scrap_metal', quantity: 4 }
          ]
        }
      },
      {
        text: 'Smash it open with raw strength',
        vietnameseText: 'Dùng đá đập nát mạnh để bới vụn',
        result: {
          text: 'You smashed it, triggering a short circuit! A small explosion scorched your hands.',
          vietnameseText: 'Bạn giáng lực đập phá bừa bãi khiến tụ điện chập mạch! Tiếng nổ bén lửa gây sém da lòng bàn tay.',
          healthDamage: 15,
          statsChange: { energy: -15, sanity: -10 },
          itemsAwarded: [{ itemId: 'scrap_metal', quantity: 3 }]
        }
      },
      {
        text: 'Ignore and bypass carefully',
        vietnameseText: 'Đi vòng qua, tránh xa mối họa',
        result: {
          text: 'You left the drone alone. Safe, but you gained no tech components.',
          vietnameseText: 'Bạn bình thản bước qua vật thể lạ. An toàn tối đa nhưng bỏ lỡ cơ hội bứt phá công nghệ.',
          statsChange: { sanity: 5 }
        }
      }
    ]
  },
  {
    id: 'wandering_nomad',
    title: 'A Dehydrated Wanderer',
    vietnameseTitle: 'Người Lữ Hành Đói Lả',
    description: 'You spot a ragged survivor leaning against a radioactive ruin, whispering for clean water. Their lips are cracked, bleeding.',
    vietnameseDescription: 'Dưới gầm bê tông rệu rã, bạn bắt gặp một phụ nữ lếch thếch, môi khô nứt nẻ rỉ máu, đang lầm bầm xin chút giọt nước tinh khiết cứu rỗi mạng sống.',
    choices: [
      {
        text: 'Give them Purified Water',
        vietnameseText: 'Tặng 1 bình Nước Tinh Khiết cứu người',
        requires: { itemId: 'clean_water', quantity: 1 },
        result: {
          text: 'The wanderer drinks eagerly! Hugging you in gratitude, she hands you an old military manual and some warm berries she gathered.',
          vietnameseText: 'Người phụ nữ nốc ừng ực bình nước trong nước mắt! Để tri ân nghĩa cử cao đẹp, cô gửi lại bạn cuốn sổ huấn luyện thực địa cùng ít dâu mọng vừa tìm được.',
          statsChange: { sanity: 20, energy: 5 },
          itemsAwarded: [
            { itemId: 'survival_guide', quantity: 1 },
            { itemId: 'berry', quantity: 4 }
          ],
          itemsLost: [{ itemId: 'clean_water', quantity: 1 }]
        }
      },
      {
        text: 'Barter: Ask for scraps for water',
        vietnameseText: 'Giao dịch: Đổi lấy sắt vụn phế liệu mới trao nước',
        requires: { itemId: 'clean_water', quantity: 1 },
        result: {
          text: 'She reluctantly trades a copper coil and titanium plate. You feel uneasy inside.',
          vietnameseText: 'Cô ấy rơm rớm nước mắt trao lại một đoạn dây dòng rỉ và tơ titan mỏng để lấy ngụm nước. Bụng dạ bạn ái ngại vô ngần.',
          statsChange: { sanity: -5 },
          itemsAwarded: [
            { itemId: 'copper_wire', quantity: 2 },
            { itemId: 'titanium_alloy', quantity: 1 }
          ],
          itemsLost: [{ itemId: 'clean_water', quantity: 1 }]
        }
      },
      {
        text: 'Rob her scant belongings',
        vietnameseText: 'Cướp bóc: Lột sạch hành lý dã thú của cô ấy',
        result: {
          text: 'You push her aside and rummage her bag. You find dry fabric and metal pieces, but the mental cost of committing such monstrosity degrades your spirit.',
          vietnameseText: 'Bạn thô bạo đẩy ngã lữ khách gầy còm để chiếm túi đồ. Bạn tìm được vải thô và sắt miếng, nhưng lương tâm tự cắn rứt thấu xương tủy, giảm cực mạnh sự thanh thản.',
          statsChange: { sanity: -35, energy: -10 },
          itemsAwarded: [
            { itemId: 'cloth', quantity: 3 },
            { itemId: 'scrap_metal', quantity: 2 }
          ]
        }
      }
    ]
  },
  {
    id: 'locked_vault',
    title: 'The Digital Safe pod',
    vietnameseTitle: 'Két Hòm Khóa Chữ Số',
    description: 'An metal container from an old supply drop sits partially submerged in dirt. Its electronic display requests a reboot signal.',
    vietnameseDescription: 'Một hòm kim loại dày dặn bị lấp nửa thân dưới lớp rễ cây rậm rạp. Màn hình LED yêu cầu nạp dòng điện kích điện tử để xả khóa khẩn cấp.',
    choices: [
      {
        text: 'Use 2 Copper Wire to jumpstart the circuit',
        vietnameseText: 'Kết nối 2 Dây Đồng để đấu tắt nối tiếp nguồn diện',
        requires: { itemId: 'copper_wire', quantity: 2 },
        result: {
          text: 'Zap! The panel blinks green and pops open. Inside are sterilized bandages and military canned meat!',
          vietnameseText: 'Cạch! Hệ thống đấu nối phát nổ tẹt lửa nhỏ rồi nhảy đèn xanh lá. Cánh hòm mở bung lộ ra cơ man băng gạc vô trùng và súp hộp thơm phức!',
          statsChange: { energy: -5, sanity: 10 },
          itemsAwarded: [
            { itemId: 'bandage', quantity: 2 },
            { itemId: 'canned_food', quantity: 3 }
          ],
          itemsLost: [{ itemId: 'copper_wire', quantity: 2 }]
        }
      },
      {
        text: 'Force pry it using raw wood levers',
        vietnameseText: 'Dùng đòn bẩy gỗ cậy phá khóa cưỡng chế',
        requires: { itemId: 'wood', quantity: 6 },
        result: {
          text: 'Weapons-grade lock holds. Your wooden levers snap! You only gather splintered wood debris and hurt your muscles.',
          vietnameseText: 'Khóa tiêu chuẩn quốc phòng cứng ngắc. Đòn bẩy gỗ gãy rắc thành từng mảnh bắn vào người gây nhức tay, phí hoài tài nguyên.',
          healthDamage: 5,
          statsChange: { energy: -15, sanity: -5 },
          itemsLost: [{ itemId: 'wood', quantity: 6 }]
        }
      },
      {
        text: 'Move along',
        vietnameseText: 'Bỏ qua tủ sắt',
        result: {
          text: 'You step away, letting the mysteries remain buried.',
          vietnameseText: 'Bạn gác lại tò mò, tiếp tục rảo bước thám hiểm sườn núi lạnh.',
          statsChange: { energy: 5 }
        }
      }
    ]
  },
  {
    id: 'mysterious_greenhouse',
    title: 'Forgotten Eco-Smart Greenhouse',
    vietnameseTitle: 'Vườn Ươm Thủy Biến Hoang Phế',
    description: 'An overgrown biodome with synthetic glass shields. High-tech fertilizer pipes still contain liquid cultures.',
    vietnameseDescription: 'Nhà vòm sinh thái cổ bọc kính cường lực đóng kín đầy rong rêu dại. Ống dưỡng ẩm rỉ nước rỏ lộ ra dịch sinh học kích thích nông canh hữu ích.',
    choices: [
      {
        text: 'Extract herbs with deep botanical care',
        vietnameseText: 'Cẩn thận nhổ rễ tỉ mỉ lấy dâu rừng và thảo dược quý',
        result: {
          text: 'Using sterile precision, you yield highly potent medicinal herbs and abundant succulent berries.',
          vietnameseText: 'Vô cùng điệu nghệ, bạn hái gặt được cơ man thảo dược quý hiếm mọng nước cùng dâu ngọt dạt dào sảng khoái.',
          statsChange: { energy: -10, sanity: 15 },
          itemsAwarded: [
            { itemId: 'medicinal_herb', quantity: 4 },
            { itemId: 'berry', quantity: 6 }
          ]
        }
      },
      {
        text: 'Harvest the structural glass & tubing with an Axe',
        vietnameseText: 'Dùng Rìu đập phá lấy tơ sợi vỏ kính và kim loại cốt',
        requires: { itemId: 'axe', quantity: 1 },
        result: {
          text: 'Crash! You smash the greenhouse sheets. While harvesting plentiful scraps and fabrics, the glass dust irritates your lungs slightly.',
          vietnameseText: 'Xoảng! Kính vỡ vụn. Bạn cào sạch thu về hằng hà mảnh sắt dập dẻo cùng vải bố, song hít phải bụi mica khiến lồng ngực ho khục khặc.',
          healthDamage: 10,
          statsChange: { energy: -20, sanity: -5 },
          itemsAwarded: [
            { itemId: 'scrap_metal', quantity: 8 },
            { itemId: 'cloth', quantity: 5 }
          ]
        }
      }
    ]
  },
  {
    id: 'radioactive_vent',
    title: 'Steam Chimney Vent',
    vietnameseTitle: 'Miệng Phun Khói Nhiễm Xạ',
    description: 'Hot, hissing fumes rise from a crack in the tectonic plates. The steam is slightly radioactive but highly thermal.',
    vietnameseDescription: 'Làn sương khói nóng rực xì ra từ một vết nứt sâu hoắm lòng địa chất. Khói mang bột tàn tích phóng xạ nhưng chứa năng lượng nhiệt lớn sưởi ấm.',
    choices: [
      {
        text: 'Warm up near the vent (Restores body warmth)',
        vietnameseText: 'Ngồi sát bục sưởi nhờ luồng khí ấm (Hồi ấm cơ thể)',
        result: {
          text: 'You thoroughly warm your freezing hands (+25 warmth). However, breathing the toxic sulfur gases drains your mental fortitude.',
          vietnameseText: 'Người bạn ấm bừng, xua tan hoàn toàn cảm giác buốt cóng tủy xương đầu đông. Dù vậy, hơi lưu huỳnh làm đầu bạn đau nhói âm ỉ.',
          statsChange: { temperature: 15, sanity: -15, energy: 10 }
        }
      },
      {
        text: 'Funnel steam into empty bottles for condensed liquid',
        vietnameseText: 'Hứng hơi nóng đọng bình lấy nước ngọt',
        result: {
          text: 'You condense enough liquid to obtain water bottles. But wait, this water contains high sediment particles (irradiated).',
          vietnameseText: 'Bạn cất công ghé bình hứng hơi ngưng tụ đọng giọt. Bạn chắt được vài bình nước nhưng sặc mùi kim loại và chứa tạp chất nhiễm xạ nặng.',
          statsChange: { energy: -15 },
          itemsAwarded: [
            { itemId: 'dirty_water', quantity: 2 }
          ]
        }
      }
    ]
  }
];
