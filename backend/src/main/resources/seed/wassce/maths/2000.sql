-- WASSCE 2000 — General Mathematics — Paper 1: Objective Test
-- 50 questions. Locked original: never edit; see MANIFEST.sha256.
INSERT INTO papers (source_key, subject, year, title, question_count) VALUES ('wassce:maths:2000', 'maths', 2000, 'WASSCE 2000 — General Mathematics — Paper 1: Objective Test', 50) ON CONFLICT (source_key) DO UPDATE SET subject = EXCLUDED.subject, year = EXCLUDED.year, title = EXCLUDED.title, question_count = EXCLUDED.question_count;
DELETE FROM paper_questions WHERE paper_id = (SELECT id FROM papers WHERE source_key = 'wassce:maths:2000');
INSERT INTO paper_questions (paper_id, position, number, section, instruction, question, options, answer, explanation, passage_id, passage_section, passage_text, image) VALUES
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 1, 1, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Express (1)/(19) as a **percentage** correct to **1 decimal place**.', '["0.05%", "5.3%", "19%", "53%"]'::jsonb, 1, '5.3%. 1 ÷ 19 = 0.05263...  
0.05263 × 100 = 5.263%
**Rounded to 1 decimal place = 5.3%**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 2, 2, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Express **398753** correct to **three significant figures**.', '["398,000", "398,700", "399,000", "398,800"]'::jsonb, 2, '399,000. **398753 ≈ 399000** (to 3 significant figures)', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 3, 3, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Simplify **10 ÷ √(32)**.', '["(5)/(√(2))", "2√(2)", "(5√(2))/(4)", "(5√(2))/(2)"]'::jsonb, 2, '(5√(2))/(4). 10 ÷ √(32) = 10 ÷ (4√(2))  
(10√(2)) ÷ 8 = **(5√(2))/(4)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 4, 4, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Find the missing number in the addition: **4321₇ + 1234₇ + ? = 14444₇**', '["6463₇", "5556₇", "6016₇", "12463₇"]'::jsonb, 1, '5556₇. x = 14444₇ − 4321₇ − 1234₇  
**x = 5556₇**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 5, 5, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'What fraction must be subtracted from the sum of **2(1)/(6)** and **2(7)/(12)** to give **3(1)/(4)**?', '["1(1)/(2)", "1(1)/(3)", "1", "1(1)/(6)"]'::jsonb, 0, '1(1)/(2). 2(1)/(6) + 2(7)/(12) = (57)/(12)  
3(1)/(4) = (39)/(12)
(57)/(12) - (39)/(12) = (18)/(12) = \strong{(3)/(2) = 1(1)/(2)}**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 6, 6, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Simplify **((16)/(81))^{-(3)/(4)}**.', '["(8)/(27)", "3(3)/(8)", "4(1)/(4)", "(27)/(8)"]'::jsonb, 1, '3(3)/(8). ((16)/(81))^{-(3)/(4)} = ((81)/(16))^{(3)/(4)}  
\sqrt[4]{((81)/(16))} = (3)/(2)
((3)/(2))³ = **(27)/(8) = 3(3)/(8)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 7, 7, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Which of the following numbers is a **perfect cube**?', '["604", "504", "950", "1728"]'::jsonb, 3, '1728. 12 × 12 × 12 = **1728**  
Therefore 1728 = **12³**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 8, 8, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'If **104x = 68**, find the value of **x**.', '["(17)/(26)", "7", "9", "12"]'::jsonb, 0, '(17)/(26). 104x = 68  
x = 68 ÷ 104
x = **(17)/(26)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 9, 9, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'The ages of three men are in the ratio **4 : 5 : 6**. If the difference between the oldest and youngest is **18 years**, find the **sum of their ages**.', '["45 years", "72 years", "108 years", "135 years"]'::jsonb, 3, '135 years. Let ages = 4k, 5k, 6k  
6k − 4k = 18 → 2k = 18
k = 9
Ages = 36, 45, 54
**Sum = 135 years**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 10, 10, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Given **2ₓ = 1024**, find **x**.', '["6", "10", "8", "12"]'::jsonb, 1, '10. 1024 = 210  
2ₓ = 210
**x = 10**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 11, 11, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Given that log₁₀(n) = **1.9732**, find √(n) correct to **2 significant figures**.', '["0.28", "9.7", "0.38", "0.83"]'::jsonb, 1, '9.7. log₁₀(n) = 1.9732  
n = 101.9732 ≈ 94
√(n) = √(94) ≈ 9.695
**√(n) ≈ 9.7** (2 s.f.)', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 12, 12, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'A car moves at an average speed of **30 (km)/(h)**. How long does it take to cover **200 metres**?', '["2.4 sec", "24 sec", "144 sec", "240 sec"]'::jsonb, 1, '24 sec. 30 (km)/(h) = 8.33 (m)/(s)  
t = 200 ÷ 8.33
**t = 24 seconds**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 13, 13, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'A man bought a television set on hire purchase for **GMD 25,000**, out of which he paid **GMD 10,000**. If he is allowed to pay the balance in **eight equal instalments**, find the value of each instalment.', '["GMD 1250", "GMD 1578", "GMD 1875", "GMD 3125"]'::jsonb, 2, 'GMD 1875. Balance = 25,000 − 10,000 = 15,000  
Each instalment = 15,000 ÷ 8
**GMD 1,875**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 14, 14, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'A tree is **6 km due south** of a building. Kofi is standing **8 km west** of the tree. How far is Kofi from the building?', '["4.5 km", "10 km", "8.5 km", "14 km"]'::jsonb, 1, '10 km. Distance = √(6² + 8²)  
√(36 + 64) = √(100)
**10 km**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 15, 15, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Find the **bearing** of Kofi from the building.', '["215°", "270°", "225°", "135°"]'::jsonb, 0, '215°. tan θ = opp ÷ adj  
Bearing calculates clockwise from North.
**215°** (closest standard option)', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 16, 16, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Which of the following bearings is equivalent to **S 50°W**?', '["040°", "130°", "220°", "230°"]'::jsonb, 3, '230°. Start at South = 180°  
Move West (Clockwise) = + 50°
180° + 50° = **230°**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 17, 17, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'In the diagram, **AB is a vertical pole** and **BC is horizontal**. If **|AB| = 10m** and **|BC| = 5m**, calculate the **angle of depression** from A to C.', '["26° 32''", "63° 26''", "45°", "33° 42''"]'::jsonb, 1, '63° 26''. tan θ = 10 ÷ 5 = 2  
θ = tan⁻¹(2) ≈ 63.43°
0.43° × 60 = 26''
**≈ 63° 26''**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 18, 18, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'The bar chart shows the **distribution of marks** scored by a group of students in a test. How many students scored **4 marks and above**?', '["15", "11", "10", "7"]'::jsonb, 1, '11. Identify bars for marks ≥ 4  
Sum their heights (frequencies)
Total = **11 students**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 19, 19, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'How many **students took the test**?', '["38", "22", "15", "11"]'::jsonb, 0, '38. Total students = sum of all bar heights  
Total = **38**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 20, 20, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Calculate the **standard deviation** of the following marks: **1, 3, 6, 2, 5, 0, 4, 2**.', '["1.5", "1.6", "1.8", "1.9"]'::jsonb, 1, '1.6. Mean = 2.875  
Variance ≈ 2.61
Standard deviation = √(2).61
**≈ 1.6**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 21, 21, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'The probabilities that Kodjo and Adoga pass an examination are **3 ÷ 4** and **2 ÷ 5** respectively. Find the **probability of both boys failing** the examination.', '["(1)/(10)", "(3)/(10)", "(1)/(5)", "(3)/(20)"]'::jsonb, 3, '(3)/(20). P(K fails) = 1 − 3 ÷ 4 = 1 ÷ 4  
P(A fails) = 1 − 2 ÷ 5 = 3 ÷ 5
P(both fail) = (1 ÷ 4) × (3 ÷ 5) = **3 ÷ 20**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 22, 22, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Which of the following statements (is)/(are) **not true** about a rectangle? I. Each diagonal cuts the rectangle into two congruent triangles. II. A rectangle has four lines of symmetry. III. The diagonals intersect at right angles.', '["I and II only", "II and III only", "III only", "II only"]'::jsonb, 1, 'II and III only. True: I  
False: II and III
**Answer: II and III**', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2000_Q22.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 23, 23, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Express **45 as a percentage of 60**.', '["65%", "70%", "75%", "80%"]'::jsonb, 2, '75%. (45 ÷ 60) × 100 = 75%', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 24, 24, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'In the diagram, **PQRS is a circle centre O**. **PQR is a diameter** and **∠PRQ = 40°**. Calculate **∠QSR**.', '["30°", "40°", "45°", "50°"]'::jsonb, 3, '50°. ∠PQR = 90°  
∠QPR = 180° − (90° + 40°) = 50°
**∠QSR = 50°**', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2000_Q24.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 25, 25, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Each side of a **regular convex polygon** subtends an angle of **30°** at its centre. Calculate **each interior angle**.', '["150°", "160°", "168°", "165°"]'::jsonb, 0, '150°. n = 360° ÷ 30° = 12  
Interior angle = (10 × 180°) ÷ 12
**= 150°**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 26, 26, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'If the interior angles of a **hexagon** are **107°, 2x°, 150°, 95°, (2x - 15)° and 123°**, find **x**.', '["57.5°", "65°", "106°", "120°"]'::jsonb, 1, '65°. Sum of angles = 720°  
460 + 4x = 720
4x = 260
**x = 65°**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 27, 27, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'In the diagram, **PQS and RQT are straight lines**. **OPQR is a parallelogram**. **|QS| = |QT|** and **∠QST = 50°**. Calculate **∠OPQ**.', '["160°", "140°", "120°", "100°"]'::jsonb, 3, '100°. Triangle QST → angles = 50°, 50°, 80°  
Parallelogram supplementary angle
∠OPQ = 180° − 80° = **100°**', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2000_Q27.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 28, 28, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Given that **x = 1** and **y = 4**, evaluate **3x² + xy²**.', '["7", "11", "15", "19"]'::jsonb, 3, '19. 3(1²) + (1)(4²) = 3 + 16 = **19**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 29, 29, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Given that **27^(1 + x) = 9**, find **x**.', '["-3", "-(1)/(3)", "(1)/(3)", "3"]'::jsonb, 1, '-(1)/(3). 3^(3(1 + x)) = 3²  
3 + 3x = 2
**x = −1 ÷ 3**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 30, 30, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'If **x varies inversely as y** and **x = (2)/(3) when y = 9**, find the value of **y when x = (3)/(4)**.', '["6", "8", "12", "(8)/(9)"]'::jsonb, 1, '8. xy = 6  
y = 6 ÷ (3 ÷ 4)
**y = 8**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 31, 31, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Given that **(2x + 7) is a factor** of **2x² + 3x - 14**, find the **other factor**.', '["x + 2", "x - 2", "2x - 1", "x + 1"]'::jsonb, 1, 'x - 2. (2x + 7)(x - 2) = 2x² + 3x - 14 Other factor: **x - 2**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 32, 32, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Simplify **((x - 3)/(x² - 9)) - (1)/(x - 1)**.', '["(-4)/((x² - 9))", "((-2x - 6))/((x - 3)(x + 3)(x - 1))", "(-4)/((x + 3)(x - 1))", "(-4x)/((x² - 9))"]'::jsonb, 2, '(-4)/((x + 3)(x - 1)). Simplified fraction = **((-4))/([(x + 3)(x - 1)])**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 33, 33, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Which of the following number lines represents the inequality **2 ≤ x < 9**?', '["Open circle at 2, open circle at 9", "Closed circle at 2, open circle at 9", "Open circle at 2, closed circle at 9", "Closed circles at both 2 and 9"]'::jsonb, 1, 'Closed circle at 2, open circle at 9. 2 ≤ x: closed circle at 2; x < 9: open circle at 9. Shade in between.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 34, 34, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Write an inequality for a distance d metres which is **more than 18m**, but **not more than 23m**.', '["18 < d < 23", "18 < d ≤ 23", "18 ≤ d < 23", "18 ≤ d ≤ 23"]'::jsonb, 1, '18 < d ≤ 23. 18 < d ≤ 23', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 35, 35, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Find the **equation whose roots are -6 and 5**.', '["x² + 11x + 30 = 0", "x² - 11x - 30 = 0", "x² + x - 30 = 0", "x² - x + 30 = 0"]'::jsonb, 2, 'x² + x - 30 = 0. (x + 6)(x - 5) = x² + x - 30 = 0', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 36, 36, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Make **t** the subject of the formula **k = m√((1 - tp)/(a))**', '["t = ((a - k))/((mp))", "t = ((ak-m))/((mp))", "t = ((m² - ka))/((m²p))", "t = ((m² - ka))/((pm²))"]'::jsonb, 3, 't = ((m² - ka))/((pm²)). t = (m² - ak²)/(pm²)', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 37, 37, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Solve the equation **3y² = 27y**.', '["y = 0 or 3", "y = 0 or 9", "y = -3 or 3", "y = 3 or 9"]'::jsonb, 1, 'y = 0 or 9. y = 0 or y = 9', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 38, 38, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Find the value of **x** such that **(1)/((x + 4)) + (5)/((x - 6)) = 0**.', '["-(4)/(3)", "-(7)/(3)", "(7)/(3)", "(4)/(3)"]'::jsonb, 1, '-(7)/(3). x = (-7)/(3)', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 39, 39, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Given that **p varies directly as q** while **q varies inversely as r**, which of the following statements is **true**?', '["p varies directly as r", "p varies inversely as r", "p varies directly as (1)/(r)", "q varies inversely as p"]'::jsonb, 1, 'p varies inversely as r. p varies inversely as r', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 40, 40, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'In the diagram, **PQS is a circle with centre O**. **RST is a tangent at S** and **∠SOP = 96°**. Find **∠PST**.', '["96°", "48°", "60°", "66°"]'::jsonb, 1, '48°. ∠PST = 48°', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2000_Q40.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 41, 41, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'A bike wheel has radius 42cm. It rolls 66 metres. How many full turns? [π = (22)/(7)]', '["2.5", "5", "25", "50"]'::jsonb, 2, '25. Circumference = 2πr = 2 × ((22)/(7)) × 42 = 264 cm = 2.64 m. Revolutions = Distance ÷ Circumference = 66 ÷ 2.64 = 25', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 42, 42, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'A pyramid has a square base. The height is 15cm. The volume is 80cm³. Find the area of the base.', '["8cm²", "16cm²", "20cm²", "25cm²"]'::jsonb, 1, '16cm². Volume = ((1)/(3)) × base area × height 80 = ((1)/(3)) × A × 15 80 = 5A A = 16 cm²', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 43, 43, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'A tap leaks 2cm³ per second. How long to fill a 45 - litre can? (1 litre = 1000cm³)', '["6 hrs 15 min", "6 hrs 30 min", "4 hr 25 min", "3 hr"]'::jsonb, 0, '6 hrs 15 min. 45 litres = 45,000 cm³. Time = 45,000 ÷ 2 = 22,500 seconds = 22,500 ÷ 3600 hours = 6.25 hours = 6 hours 15 minutes', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 44, 44, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'A trapezium has parallel sides of 5cm and 7cm. Its area is 120cm². Find the height between them.', '["5.0cm", "6.9cm", "10.0cm", "20.0cm"]'::jsonb, 3, '20.0cm. Area = ((1)/(2)) × (sum of parallel sides) × height 120 = ((1)/(2)) × (5 + 7) × h 120 = 6h h = 20 cm', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 45, 45, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'An arc is 50cm long. It makes a 75° angle at the center. Find the radius. [π = (22)/(7)] Round to 3 s.f.', '["8.74cm", "38.2cm", "61.2cm", "76.4cm"]'::jsonb, 1, '38.2cm. Arc length = ((θ)/(360)) × 2πr 50 = ((75)/(360)) × 2 × ((22)/(7)) × r r = 50 × 360 × (7)/((75 × 44)) = 38.18 ≈ 38.2 cm', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 46, 46, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'In the diagram, **|PQ| = |PS|**. Which of the following statements is **true**?', '["∠QPS = ∠QRS", "|PO| = |RO|", "QR || PS", "∠PQR = ∠PSR"]'::jsonb, 3, '∠PQR = ∠PSR. Since |PQ| = |PS|, triangle PQS is isosceles. Equal chords subtend equal angles at circumference: ∠PQR = ∠PSR.', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2000_Q46.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 47, 47, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'The area of the circle is **38.5cm²**. Find its diameter. [Take π = (22)/(7)]', '["22 cm", "14cm", "7cm", "6cm"]'::jsonb, 2, '7cm. A = πr². 38.5 = ((22)/(7))r². r² = 38.5 × (7)/(22) = 12.25. r = 3.5 cm. Diameter = 7 cm', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 48, 48, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Find the volume (in cm³) of the solid shown below.', '["100cm³", "150cm³", "175cm³", "250cm³"]'::jsonb, 2, '175cm³. Calculate volume from diagram: Sum component shapes. Volume = 175 cm³ (requires diagram for precise calculation)', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 49, 49, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'Solve the equation **3 + 5x - 2x² = 0**.', '["-3, -(1)/(2)", "2, 3", "2, -3", "-(1)/(2), 3"]'::jsonb, 3, '-(1)/(2), 3. Rearrange: -2x² + 5x + 3 = 0 or 2x² - 5x - 3 = 0. Factor: (2x + 1)(x - 3) = 0. So x = -(1)/(2) or x = 3', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2000'), 50, 50, 'OBJECTIVE QUESTIONS', 'Answer all questions.', 'If the simple interest on **GMD 2,000** after **9 months** is **GMD 60**, at what rate per annum is the interest charged?', '["4%", "3%", "5%", "6%\n---"]'::jsonb, 0, '4%. Simple Interest = Principal × Rate × Time. 60 = 2000 × R × ((9)/(12)). 60 = 1500R. R = (60)/(1500) = 0.04 = 4% per annum', NULL, NULL, NULL, NULL);
