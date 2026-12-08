/*
  Silica Thai: product catalogue and gallery order.

  • `products` holds the copy shown in each product's detail panel
    (source: the .rtf / .rtfd files in products/).
  • `gallery` is the left-to-right order of the Products section.
      size:  'big' | 'medium' | 'small'. Big pieces lead; smaller ones sit above,
             below or beyond them.
      ratio: crop for photos, e.g. '3/4' (portrait), '1/1', '3/2' (wide).
             Videos are always 16:9.
      focus: optional crop position, e.g. '45% 60%'.
      row:   optional 'top' or 'bottom' to pin a piece high or low.
    The first item, when it is a video, opens the site full screen.
  • Media paths point at assets/media/. After adding or replacing files in products/,
    run:  swift scripts/prepare-media.swift
*/
window.SILICA = {
  products: {
    'silica-gel': {
      name: 'Silica Gel',
      thai: 'ซิลิก้าเจล',
      summary:
        'Porous beads of synthetic silicon dioxide that draw moisture out of sealed packaging, so goods arrive exactly as they left the factory.',
      highlights: [
        'About 800 m² of surface area in every gram',
        'Absorbs roughly 40% of its own weight in moisture',
        'Most effective below 25 °C',
      ],
      sections: [
        {
          title: 'Types',
          items: [
            'Clear white beads, about 2–5 mm across',
            'Blue indicating beads: blue while active, turning light purple or pink when saturated and ready to replace',
          ],
        },
        { title: 'Used in', chips: ['Leather', 'Electronics', 'Packaging', 'Dried food', 'Export'] },
        {
          title: 'Packaging',
          note: 'Sachets in plastic, paper or non-woven, plus bulk drums.',
          chips: ['1 g', '2 g', '3 g', '5 g', '20 g', '50 g', '100 g', '200 g', '500 g', '25 kg drum'],
        },
      ],
      tables: [
        {
          title: 'Composition',
          head: ['Component', 'Content (%)'],
          rows: [
            ['SiO₂', '99.71'], ['Al₂O₃', '0.1'], ['Fe₂O₃', '0.03'], ['CaO', '0.01'],
            ['Na₂O', '0.02'], ['TiO₂', '0.09'], ['ZnO₂', '0.02'], ['Ig. loss', '0.02'],
          ],
        },
        {
          title: 'Physical properties',
          head: ['Description', 'Specification', 'Result'],
          rows: [
            ['Qualified size ratio', '94% min', '96.70%'],
            ['Absorption at RH 20%', '11% min', '13.30%'],
            ['Absorption at RH 50%', '22% min', '24.86%'],
            ['Absorption at RH 90%', '34% min', '37.11%'],
            ['Bulk density', '720 min', '770'],
            ['Loss on heating', '2% max', '1.56%'],
          ],
        },
      ],
    },

    'anti-mold-sticker': {
      name: 'Anti-Mold Sticker',
      thai: 'ผลิตภัณฑ์ป้องกันเชื้อราในสินค้ารูปแบบสติกเกอร์',
      summary:
        'Safe, effective, easy to use and unobtrusive. Micro-Pak® Stickers keep footwear and other box-packed goods mold-free.',
      highlights: [
        'Anti-microbial: actively eliminates mold',
        'Safe: EPA registered, BPR & REACH compliant',
        'Made for box-packed items',
      ],
      sections: [
        {
          title: 'How it works',
          items: [
            'As humidity inside the box nears the danger zone, the sticker releases an anti-microbial atmosphere that eliminates mold spores.',
            'Supplied in foil-sealed pouches that keep each sticker fresh until it is used.',
            'Place one or more stickers inside each box during final packing.',
            'Available in a range of colours to blend with your packaging, with an illustrated dispenser box for packing lines.',
          ],
        },
      ],
    },

    'ethylene-absorber': {
      name: 'Ethylene Absorber',
      thai: 'ซองดูดซับก๊าซเอทิลีน',
      summary:
        'Sachets that absorb the ethylene gas ripening produce gives off, extending the shelf life of fresh fruit and vegetables.',
      highlights: ['For fresh fruits and vegetables', 'Slows ripening of climacteric fruit'],
      sections: [
        { title: 'Fruit', chips: ['Apples', 'Kiwifruit', 'Apricots', 'Bananas', 'Mangoes', 'Cucumbers', 'Tomatoes', 'Avocados'] },
        { title: 'Vegetables', chips: ['Carrots', 'Potatoes', 'Asparagus'] },
      ],
    },

    'construction-adhesive': {
      name: 'Maxbond Adhesive',
      thai: 'ผลิตภัณฑ์กาวตะปู',
      summary:
        'A multi-purpose construction adhesive that replaces nails, for use indoors and outdoors. It bonds two different materials firmly together.',
      highlights: [
        'Thick, wood-coloured paste that won’t sag on walls',
        'Cures within 24 hours in a ventilated space',
        'Meets Australian standard AS-2392',
      ],
      sections: [
        {
          title: 'Bonds',
          chips: ['Glass', 'Wood', 'Steel', 'Plastic', 'Aluminium', 'Concrete', 'Foam', 'Brick', 'Plywood', 'Hardwood', 'Gypsum board', 'Ceramic'],
        },
        {
          title: 'Application',
          items: [
            'Apply and press the materials together straight away, or coat both sides and join them like contact cement.',
            'Grips firmly on every kind of surface.',
          ],
        },
        { title: 'Packaging', chips: ['320 g tube', '20 tubes per box'] },
      ],
      tables: [
        {
          title: 'Physical properties',
          head: ['Property', 'Value'],
          rows: [
            ['Appearance', 'Thick beige paste'],
            ['Melting point', 'Not established'],
            ['Boiling point', '> 87 °C (heptane)'],
            ['Vapour pressure', '16.6 kPa at 15 °C (heptane)'],
            ['Specific gravity', 'approx. 1.07'],
            ['Flashpoint', '< −12 °C (heptane)'],
            ['Flammability limits', 'Not established'],
            ['Solubility in water', 'Not soluble'],
          ],
        },
      ],
    },

    'dri-clay-kraft': {
      name: 'Dri Clay® Kraft',
      thai: 'ผลิตภัณฑ์สารดูดความชื้นที่ทำจากดินธรรมชาติ',
      summary:
        'A plastic-free desiccant made from natural bentonite clay, packed in biodegradable FSC-certified Kraft paper.',
      highlights: [
        'Natural, plastic-free and biodegradable',
        'Outperforms silica gel and calcium chloride',
        'REACH exempt',
      ],
      sections: [
        {
          title: 'Why clay',
          items: [
            'Never changes size, shape or texture, even at full capacity, so there is no risk of leakage.',
            'Protects metal parts with no risk of corrosion.',
            'Suits textiles, home furnishings, wood, paper, electronics, food, pharmaceuticals, medical devices and metal components.',
          ],
        },
        { title: 'Sizes', chips: ['2 g', '6 g', '17 g', '33 g', '66 g'] },
      ],
    },

    'oil-absorbent-pad': {
      name: 'Oil Absorbent Pad',
      thai: 'แผ่นดูดซับน้ำมัน',
      summary:
        'Polypropylene pads for oil, lubricant and petrochemical leaks and spills in factories, warehouses, walkways and drains.',
      highlights: [
        'Absorbs more than 10× its own weight in oil',
        'Many times more absorbent than rags or sawdust',
        'Repels water and water-based chemicals',
      ],
      sections: [
        {
          title: 'Properties',
          items: [
            'Controls the spread of spilled oil.',
            'Lint-free: leaves no fibres, dust or grit to damage parts or machinery.',
            'Will not spread fire or burn with a flame.',
            'Lightweight, easy to store and dispose of, and kind to the environment.',
          ],
        },
      ],
    },

    'container-desiccant': {
      name: 'Container Desiccant',
      thai: 'สารกันชื้น สำหรับตู้คอนเทนเนอร์ในการส่งออก',
      summary:
        'Removes moisture from the air inside shipping containers, protecting cargo from container rain, moisture damage and mold in transit.',
      highlights: [
        'Absorbs up to 300% of its own weight',
        '2× more moisture than comparative products',
        'Use 25% less desiccant',
      ],
      sections: [
        {
          title: 'Details',
          items: [
            'Strips of desiccant in a highly absorbent non-woven sleeve.',
            'Integrated hook for quick installation.',
            'Works with the wider Micro-Pak® range for protection from the factory to your customer.',
          ],
        },
      ],
    },

    'pe-sheets': {
      name: 'PE Sheets',
      thai: 'แผ่นป้องกันเชื้อรา',
      summary:
        'Keep polybag-packed products mold-free with a solution that is safe, easy to use and cost-effective.',
      highlights: [
        'Anti-microbial: actively eliminates mold',
        'Safe: EPA registered, BPR & REACH compliant',
        'Made for polybag-packed items',
      ],
      sections: [
        {
          title: 'How it works',
          items: [
            'Suits items of every size, from handbags to furniture.',
            'Activates as relative humidity nears unsafe levels.',
            'Foil-sealed pouches keep sheets fresh; place one or more in each polybag during final packing.',
          ],
        },
        { title: 'Sizes', chips: ['16 × 8 cm', '25 × 25 cm', '40 × 30 cm', '60 × 40 cm', '160 × 60 cm'] },
      ],
    },

    'silica-sand': {
      name: 'Silica Sand',
      thai: 'ผลิตภัณฑ์ทรายอบดอกไม้',
      summary:
        'Silica gel powder for drying fresh flowers. Blooms keep their original colour and last for more than three years.',
      highlights: ['Keeps natural flower colour', 'Dried flowers last more than 3 years', 'Product name: Silica Gel Powder'],
      sections: [
        { title: 'Works with', chips: ['Orchids', 'Roses', 'Carnations', 'Crown of thorns', 'Ixora', 'Many more'] },
        { title: 'Packaging', chips: ['25 kg sack'] },
      ],
      tables: [
        {
          title: 'Composition',
          head: ['Component', 'Content (%)'],
          rows: [['SiO₂', '99.71'], ['Al₂O₃', '0.1'], ['Fe₂O₃', '0.03'], ['CaO', '0.01'], ['Na₂O', '0.02'], ['TiO₂', '0.09'], ['ZnO₂', '0.02']],
        },
        {
          title: 'Absorbing ability at 30 °C',
          head: ['Relative humidity', 'Absorbing ability'],
          rows: [['20%', '11% min'], ['50%', '22% min'], ['90%', '34% min']],
        },
      ],
    },
  },

  // Left-to-right order. Videos sit at irregular intervals so the next format is hard to guess.
  gallery: [
    { product: 'silica-gel', type: 'video', size: 'big', src: 'assets/media/silica-gel-1.mp4', poster: 'assets/media/silica-gel-1-poster.jpg', caption: 'Silica Gel', tag: 'Sachets' },
    { product: 'anti-mold-sticker', type: 'image', size: 'small', ratio: '1/1', src: 'assets/media/anti-mold-sticker.jpg', caption: 'Anti-Mold Sticker' },
    { product: 'ethylene-absorber', type: 'image', size: 'big', ratio: '6/5', src: 'assets/media/food-desiccant.jpg', caption: 'Ethylene Absorber' },
    { product: 'silica-gel', type: 'video', size: 'big', src: 'assets/media/silica-gel-3.mp4', poster: 'assets/media/silica-gel-3-poster.jpg', caption: 'Silica Gel', tag: 'Dry food' },
    { product: 'construction-adhesive', type: 'image', size: 'small', ratio: '3/4', src: 'assets/media/construction-adhesives.jpg', caption: 'Maxbond Adhesive', focus: '47% 50%' },
    { product: 'container-desiccant', type: 'image', size: 'small', row: 'bottom', ratio: '4/5', src: 'assets/media/container-desiccant.jpg', caption: 'Container Desiccant', focus: '42% 60%' },
    { product: 'dri-clay-kraft', type: 'image', size: 'medium', ratio: '1/1', src: 'assets/media/dri-clay-kraft.jpg', caption: 'Dri Clay® Kraft', focus: '45% 50%' },
    { product: 'oil-absorbent-pad', type: 'image', size: 'small', row: 'top', ratio: '3/2', src: 'assets/media/oil-absorbent-pad.jpg', caption: 'Oil Absorbent Pad', focus: '50% 55%' },
    { product: 'silica-gel', type: 'video', size: 'big', src: 'assets/media/silica-gel-2.mp4', poster: 'assets/media/silica-gel-2-poster.jpg', caption: 'Silica Gel', tag: 'Electronics' },
    { product: 'pe-sheets', type: 'image', size: 'medium', ratio: '4/3', src: 'assets/media/pe-sheets.jpg', caption: 'PE Sheets', focus: '50% 56%' },
    { product: 'silica-sand', type: 'image', size: 'small', ratio: '3/4', src: 'assets/media/silica-sand.jpg', caption: 'Silica Sand', tag: 'Flower drying' },
  ],
};
