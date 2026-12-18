-- seed.sql
-- Migrated authentic content from Anojan Rasalingam's original static portfolio (legacy/portfolio_Anojan_R.html)
-- Idempotent seed script: safe to run on a fresh database.

-- 1. Profile
INSERT INTO public.profile (
  id,
  full_name,
  initials,
  professional_title,
  hero_tagline,
  short_intro,
  biography,
  career_objectives,
  interests,
  profile_image_url,
  email,
  phone,
  location,
  availability_status,
  is_available,
  study_year_label
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Anojan Rasalingam',
  'AR // CSE',
  'Computer Systems Engineering Undergraduate | Embedded Systems | IoT | Hardware Design',
  'Building Intelligent Systems Through Hardware, Embedded Software & Engineering Innovation',
  'BSc (Hons) Computer Systems Engineering undergraduate at SLIIT with a passion for Embedded Systems, IoT, Hardware Design, Control Engineering, and Network Infrastructure. Transforming engineering concepts into practical systems through hardware prototyping, firmware development, and system integration.',
  E'I am currently pursuing a BSc (Hons) in Computer Systems Engineering at Sri Lanka Institute of Information Technology (SLIIT), currently in Year 3 – Semester 2.\n\nMy engineering focus sits at the intersection of hardware and software — designing embedded systems that interact with the physical world, building IoT platforms, and developing control systems that demand real-time precision.\n\nI enjoy building projects that combine hardware and software to solve real-world engineering challenges, from autonomous robotics and UAV design to enterprise network infrastructure and MATLAB-based signal processing systems.',
  'Seeking internships and graduate engineering roles in Embedded Systems, IoT, Robotics, Hardware Design, and Control Engineering.',
  ARRAY[
    'Embedded Systems',
    'IoT Development',
    'Hardware Design',
    'PCB Design',
    'Robotics',
    'Control Systems',
    'Network Infrastructure',
    'Linux Systems',
    'Aerospace',
    'Autonomous Platforms'
  ],
  '/images/profile.jpg',
  'anojrasan02@gmail.com',
  NULL,
  'Sri Lanka',
  'Available for Internships & Graduate Roles',
  true,
  'Year 3 — Semester 2'
) ON CONFLICT (id) DO NOTHING;

-- 2. Site Settings
INSERT INTO public.site_settings (
  id,
  site_title,
  site_description,
  brand_name,
  default_theme,
  accent_color,
  footer_text,
  seo_keywords
) VALUES (
  '00000000-0000-0000-0000-000000000002',
  'Anojan Rasalingam — Computer Systems Engineering',
  'Portfolio of Anojan Rasalingam, BSc (Hons) Computer Systems Engineering undergraduate at SLIIT specializing in Embedded Systems, IoT, Robotics, Hardware Design, and Control Engineering.',
  'AR // CSE',
  'dark',
  '#00d4ff',
  'Anojan Rasalingam · Computer Systems Engineering · SLIIT',
  ARRAY['Anojan Rasalingam', 'Computer Systems Engineering', 'Embedded Systems', 'IoT', 'Hardware Design', 'Control Engineering', 'SLIIT', 'Robotics', 'PCB Design']
) ON CONFLICT (id) DO NOTHING;

-- 3. Social Links
INSERT INTO public.social_links (platform, label, url, icon, display_order, is_visible) VALUES
  ('Email', 'anojrasan02@gmail.com', 'mailto:anojrasan02@gmail.com', 'mail', 1, true),
  ('LinkedIn', 'linkedin.com/in/anojan-rasalingam', 'https://linkedin.com/in/anojan-rasalingam', 'linkedin', 2, true),
  ('GitHub', 'github.com/anojan02', 'https://github.com/anojan02', 'github', 3, true);

-- 4. Education
INSERT INTO public.education (
  institution,
  short_name,
  degree,
  specialization,
  start_date,
  end_date,
  is_current,
  status_label,
  coursework,
  achievements,
  display_order,
  is_published
) VALUES (
  'Sri Lanka Institute of Information Technology (SLIIT)',
  'SLIIT',
  'BSc (Hons) Computer Systems Engineering',
  'Embedded Systems, Control Engineering, Computer Networks & Hardware Design',
  '2022',
  NULL,
  true,
  'Year 3 — Semester 2 · Active',
  ARRAY[
    'Embedded Systems Design',
    'Control Systems Engineering',
    'Computer Networks',
    'Analog Electronics',
    'Advanced Computer Architecture',
    'Systems Modeling & Prototyping',
    'IoT Systems',
    'Signal Processing'
  ],
  ARRAY[]::TEXT[],
  1,
  true
);

-- 5. Skill Categories & Skills
WITH cats AS (
  INSERT INTO public.skill_categories (name, slug, icon, display_order, is_visible) VALUES
    ('Programming Languages', 'programming-languages', 'code-2', 1, true),
    ('Embedded Platforms', 'embedded-platforms', 'cpu', 2, true),
    ('Embedded Concepts', 'embedded-concepts', 'circuit-board', 3, true),
    ('Hardware & Electronics', 'hardware-electronics', 'zap', 4, true),
    ('Networking', 'networking', 'network', 5, true),
    ('Tools & Platforms', 'tools-platforms', 'wrench', 6, true)
  RETURNING id, slug
)
INSERT INTO public.skills (category_id, name, proficiency, display_order, is_visible, is_published)
SELECT c.id, s.name, s.proficiency, s.ord, true, true
FROM cats c
JOIN (VALUES
  -- Programming Languages
  ('programming-languages', 'C', 90, 1),
  ('programming-languages', 'AVR Assembly', 75, 2),
  ('programming-languages', 'Python', 80, 3),
  ('programming-languages', 'MATLAB', 72, 4),
  -- Embedded Platforms
  ('embedded-platforms', 'Arduino / ATmega328P', 92, 1),
  ('embedded-platforms', 'ESP32', 80, 2),
  ('embedded-platforms', 'Raspberry Pi', 78, 3),
  -- Embedded Concepts (no fabricated percentages)
  ('embedded-concepts', 'FSM', NULL, 1),
  ('embedded-concepts', 'PWM', NULL, 2),
  ('embedded-concepts', 'ADC', NULL, 3),
  ('embedded-concepts', 'Interrupts', NULL, 4),
  ('embedded-concepts', 'Real-Time Systems', NULL, 5),
  ('embedded-concepts', 'Register Programming', NULL, 6),
  ('embedded-concepts', 'PID Control', NULL, 7),
  ('embedded-concepts', 'Sensor Interfacing', NULL, 8),
  -- Hardware & Electronics
  ('hardware-electronics', 'PCB Design', NULL, 1),
  ('hardware-electronics', 'Circuit Design', NULL, 2),
  ('hardware-electronics', 'Motor Drivers', NULL, 3),
  ('hardware-electronics', 'Power Supply', NULL, 4),
  ('hardware-electronics', 'Signal Conditioning', NULL, 5),
  ('hardware-electronics', 'BJT Amplifiers', NULL, 6),
  ('hardware-electronics', 'Filter Design', NULL, 7),
  -- Networking
  ('networking', 'TCP/IP & Routing', 78, 1),
  ('networking', 'VLANs & Switching', 72, 2),
  ('networking', 'Wireless Networking', 68, 3),
  -- Tools & Platforms
  ('tools-platforms', 'MATLAB', NULL, 1),
  ('tools-platforms', 'Simulink', NULL, 2),
  ('tools-platforms', 'Proteus', NULL, 3),
  ('tools-platforms', 'EasyEDA', NULL, 4),
  ('tools-platforms', 'Git / GitHub', NULL, 5),
  ('tools-platforms', 'Cisco Packet Tracer', NULL, 6),
  ('tools-platforms', 'Linux / Ubuntu', NULL, 7),
  ('tools-platforms', 'AWS Fundamentals', NULL, 8)
) AS s(slug, name, proficiency, ord) ON c.slug = s.slug;

-- 6. Project Categories
WITH pcats AS (
  INSERT INTO public.project_categories (name, slug, display_order) VALUES
    ('Embedded & Robotics', 'embedded-robotics', 1),
    ('Control Systems', 'control-systems', 2),
    ('IoT Systems', 'iot-systems', 3),
    ('Aerospace & UAV', 'aerospace-uav', 4),
    ('Hardware & Electronics', 'hardware-electronics', 5),
    ('Networking & Architecture', 'networking-architecture', 6)
  RETURNING id, slug
)
-- 7. Projects (P01 - P11)
INSERT INTO public.projects (
  code, slug, title, category_id, short_description,
  hardware_components, software_technologies, highlights,
  status, is_featured, is_published, display_order
)
SELECT
  p.code, p.slug, p.title, pc.id, p.short_desc,
  p.hw, p.sw, p.hl,
  'completed', p.featured, true, p.ord
FROM (VALUES
  ('P01', 'line-following-arduino-car-autonomous-parking', 'Line Following Arduino Car with Autonomous Parking', 'embedded-robotics',
   'Designed and developed a battery-powered autonomous robotic vehicle capable of line following and autonomous parking using Arduino Uno and AVR Assembly. Integrated IR sensors, L298N motor drivers, and real-time embedded control algorithms for navigation and parking functionality.',
   ARRAY['Arduino Uno', 'ATmega328P', 'L298N', 'IR Sensors'],
   ARRAY['AVR Assembly'],
   ARRAY['Autonomous Navigation', 'Real-Time Control', 'Sensor Fusion', 'Embedded Programming'],
   true, 1),

  ('P02', 'pid-controlled-dc-motor-stabilisation', 'PID Controlled DC Motor Stabilisation System', 'control-systems',
   'Closed-loop DC motor speed control using Raspberry Pi, PID control algorithms, PWM motor control, and encoder feedback. Custom PCB and GUI monitoring application.',
   ARRAY['Raspberry Pi', 'Encoder', 'Custom PCB'],
   ARRAY['PID Control', 'Python'],
   ARRAY['Closed Loop Control', 'Custom PCB', 'Real-Time Monitor'],
   false, 2),

  ('P03', 'clims-iot-surveillance-system', 'CLIMS IoT Surveillance System', 'iot-systems',
   'IoT-based surveillance platform using ESP32, PIR sensors, and camera modules for motion detection and remote monitoring.',
   ARRAY['ESP32', 'PIR Sensors', 'Camera'],
   ARRAY['IoT'],
   ARRAY['IoT Integration', 'Motion Detection'],
   false, 3),

  ('P04', 'agni-wing-uav-fixed-wing-prototype', 'Agni Wing UAV Project — Fixed-Wing Prototype', 'aerospace-uav',
   'Designed and tested a manually controlled fixed-wing aircraft prototype as the foundation for future autonomous flight systems. Successfully achieved controlled flight after iterative aerodynamic analysis, CAD design, and testing cycles. Platform: A2212 1125KV BLDC Motor, 3S 2200mAh LiPo, ESC 40A.',
   ARRAY['BLDC Motor', 'LiPo', 'Fixed-Wing', 'ESC'],
   ARRAY['CAD'],
   ARRAY['Aerodynamic Analysis', 'Flight Testing', 'Weight Optimisation', 'Stability Analysis'],
   true, 4),

  ('P05', '1-digit-decimal-up-counter-d-flip-flops', '1-Digit Decimal Up Counter (D Flip-Flops)', 'hardware-electronics',
   'Designed, simulated, fabricated, and tested a decimal up-counter using D Flip-Flops, seven-segment display, and PCB fabrication.',
   ARRAY['74HC74', '74LS48', 'PCB'],
   ARRAY['EasyEDA'],
   ARRAY['Digital Logic', 'PCB Fabrication'],
   false, 5),

  ('P06', 'traffic-light-control-system', 'Traffic Light Control System', 'hardware-electronics',
   'Designed a traffic light controller using dual IC555 timers in astable mode with adjustable timing control for signal sequencing.',
   ARRAY['IC555', 'Analog Electronics'],
   ARRAY[]::TEXT[],
   ARRAY['Timer Design', 'Analog Circuit'],
   false, 6),

  ('P07', 'enterprise-network-infrastructure-design', 'Enterprise Network Infrastructure Design', 'networking-architecture',
   'Designed a complete enterprise network architecture for a Pharmacy and Medical Centre — logical and physical network design, routing, switching, wireless infrastructure, firewall planning, and structured cabling systems.',
   ARRAY['Firewall', 'VLANs'],
   ARRAY['Cisco Packet Tracer', 'TCP/IP'],
   ARRAY['Network Architecture', 'Routing & Switching', 'Wireless', 'Structured Cabling'],
   true, 7),

  ('P08', 'audio-output-circuit-am-receiver', 'Audio Output Circuit for AM Receiver', 'hardware-electronics',
   'Designed a discrete BJT-based audio amplifier with filtering stages for AM receiver output processing and signal amplification.',
   ARRAY['BJT Amplifier', 'Filter Design', 'Analog'],
   ARRAY[]::TEXT[],
   ARRAY['Signal Amplification', 'Filter Stages'],
   false, 8),

  ('P09', 'adaptive-modulation-system', 'Adaptive Modulation System', 'networking-architecture',
   'MATLAB-based wireless communication simulation with adaptive modulation selection under fading channel conditions.',
   ARRAY[]::TEXT[],
   ARRAY['MATLAB', 'Wireless Comms', 'Signal Processing'],
   ARRAY['Adaptive Modulation', 'Fading Channels'],
   false, 9),

  ('P10', 'cache-memory-hierarchy-analysis', 'Cache & Memory Hierarchy Analysis', 'networking-architecture',
   'Performance analysis of cache mapping, replacement policies, and multi-level memory hierarchies to optimise Average Memory Access Time.',
   ARRAY[]::TEXT[],
   ARRAY['Computer Architecture', 'Cache Design'],
   ARRAY['AMAT Optimisation', 'Replacement Policies'],
   false, 10),

  ('P11', 'edge-computing-5g-architecture-review', 'Edge Computing & 5G Architecture Review', 'networking-architecture',
   'Technical review on low-latency edge computing architectures and optimisation strategies for 5G environments.',
   ARRAY[]::TEXT[],
   ARRAY['Edge Computing', '5G', 'Low Latency'],
   ARRAY['5G Architecture', 'Latency Optimisation'],
   false, 11)
) AS p(code, slug, title, cat_slug, short_desc, hw, sw, hl, featured, ord)
JOIN pcats pc ON pc.slug = p.cat_slug;

-- 8. Technologies & Project Technologies
WITH tech_names AS (
  SELECT DISTINCT unnest(hardware_components || software_technologies) AS name
  FROM public.projects
),
inserted_techs AS (
  INSERT INTO public.technologies (name, slug)
  SELECT
    name,
    regexp_replace(lower(trim(name)), '[^a-z0-9]+', '-', 'g')
  FROM tech_names
  ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
  RETURNING id, name
)
INSERT INTO public.project_technologies (project_id, technology_id)
SELECT pr.id, t.id
FROM public.projects pr
CROSS JOIN LATERAL unnest(pr.hardware_components || pr.software_technologies) AS tag_name
JOIN inserted_techs t ON t.name = tag_name
ON CONFLICT DO NOTHING;

-- 9. Milestones (Timeline + Stat records from original portfolio)
INSERT INTO public.milestones (year_label, title, description, icon, metric_value, metric_label, milestone_type, display_order, is_published) VALUES
  ('2022 — Present', 'BSc (Hons) Computer Systems Engineering · SLIIT', 'Specialising in embedded systems, control engineering, computer networks, and hardware design. Currently Year 3 Semester 2.', 'graduation-cap', NULL, NULL, 'timeline', 1, true),
  ('2023', 'Embedded Systems & Robotics Projects', 'Developed autonomous robotic vehicles, PID motor control systems, and IoT surveillance platforms using Arduino, Raspberry Pi, and ESP32.', 'cpu', NULL, NULL, 'timeline', 2, true),
  ('2024', 'Agni Wing UAV Project', 'Designed and tested a fixed-wing UAV prototype achieving controlled flight after iterative aerodynamic analysis and design refinement.', 'plane', NULL, NULL, 'timeline', 3, true),
  ('2024 — 2025', 'Advanced Systems Engineering', 'Enterprise network design, adaptive modulation simulation in MATLAB, cache architecture analysis, and 5G edge computing research.', 'network', NULL, NULL, 'timeline', 4, true),

  -- Achievement stat cards from original portfolio
  ('2022–2025', 'UAV Platform Developed & Flight-Tested', NULL, 'plane', 1, 'UAV Platform Developed & Flight-Tested', 'stat', 5, true),
  ('2022–2025', 'Custom PCBs Designed', NULL, 'circuit-board', 4, 'Custom PCBs Designed', 'stat', 6, true),
  ('2022–2025', 'IoT Systems Deployed', NULL, 'radio', 3, 'IoT Systems Deployed', 'stat', 7, true),
  ('2022–2025', 'Enterprise Networks Designed', NULL, 'network', 1, 'Enterprise Networks Designed', 'stat', 8, true),
  ('2022–2025', 'Control Systems Projects', NULL, 'settings', 2, 'Control Systems Projects', 'stat', 9, true),
  ('2022–2025', 'Technical Research Reports', NULL, 'file-text', 3, 'Technical Research Reports', 'stat', 10, true);
