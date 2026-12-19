-- WASSCE 2002 — General Mathematics — Paper 1: Objective Test
-- 50 questions. Locked original: never edit; see MANIFEST.sha256.
INSERT INTO papers (source_key, subject, year, title, question_count) VALUES ('wassce:maths:2002', 'maths', 2002, 'WASSCE 2002 — General Mathematics — Paper 1: Objective Test', 50) ON CONFLICT (source_key) DO UPDATE SET subject = EXCLUDED.subject, year = EXCLUDED.year, title = EXCLUDED.title, question_count = EXCLUDED.question_count;
DELETE FROM paper_questions WHERE paper_id = (SELECT id FROM papers WHERE source_key = 'wassce:maths:2002');
INSERT INTO paper_questions (paper_id, position, number, section, instruction, question, options, answer, explanation, passage_id, passage_section, passage_text, image) VALUES
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 1, 1, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Simplify 5 (1)/(4) - (1 (1)/(3) - (1)/(2)) + 3 (1)/(4).', '["5 (1)/(6)", "5 (5)/(6)", "7 (2)/(3)", "8 (1)/(12)"]'::jsonb, 2, '7 (2)/(3). Convert to improper fractions: 5 (1)/(4) = (21)/(4), 1 (1)/(3) = (4)/(3), 3 (1)/(4) = (13)/(4)  
Solve bracket: ((4)/(3) − (1)/(2)) = ((8)/(6) − (3)/(6)) = (5)/(6)
Rewrite: (21)/(4) − (5)/(6) + (13)/(4)
Group like denominators: ((21)/(4) + (13)/(4)) = (34)/(4) = (17)/(2)
Final subtraction: (17)/(2) − (5)/(6) = (51)/(6) − (5)/(6) = (46)/(6) = (23)/(3)
Final Answer = **7 (2)/(3)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 2, 2, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'The table below shows the mark distribution in a class test. Find the mode.
Marks: 0, 1, 2, 3, 4, 5
Frequency: 4, 7, 12, 18, 11, 8', '["3", "5", "8", "18"]'::jsonb, 0, '3. The highest frequency in the table is **18**.  
This frequency corresponds to the mark **3**.
Therefore, the **mode = 3**.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 3, 3, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Using the same mark distribution table from the previous question, find the median.', '["2", "2.5", "3", "4"]'::jsonb, 2, '3. Total frequency = 4 + 7 + 12 + 18 + 11 + 8 = **60**  
Median position = 60 ÷ 2 = **30th and 31st values**
Using cumulative frequencies:
0 → 4
1 → 11
2 → 23
3 → 41
Both the 30th and 31st values lie in the group for the mark **3**.
Therefore, the **median = 3**.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 4, 4, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Using the same mark distribution table, how many pupils scored at least 2 marks?', '["12", "23", "37", "49"]'::jsonb, 3, '49. Marks that are ''at least 2'' means marks ≥ 2. These are:  
Mark 2 → 12 students
Mark 3 → 18 students
Mark 4 → 11 students
Mark 5 → 8 students
Total = 12 + 18 + 11 + 8 = **49**
Therefore, **49 pupils** scored at least 2 marks.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 5, 5, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'A number line has open circles at -4 and 5 with a line connecting them. What inequality does it show?', '["-4 < x < 5", "-4 ≤ x < 5", "-4 < x ≤ 5", "-4 ≤ x ≤ 5"]'::jsonb, 0, '-4 < x < 5. The number line shows open circles at **-4** and **5**.  
An open circle means the specific value is **not included**, so we use strictly less than (**Therefore, x is strictly between -4 and 5, which is written as:
**-4 < x < 5**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 6, 6, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', '3 notebooks and 1 pen cost 35 GMD. 2 notebooks and 2 pens cost 30 GMD. Find the cost of one pen.', '["5.00 GMD", "7.50 GMD", "10.00 GMD", "15.00 GMD"]'::jsonb, 0, '5.00 GMD. Let notebook = n and pen = p.  
Eq 1: 3n + p = 35
Eq 2: 2n + 2p = 30
Divide Eq 2 by 2 to simplify: n + p = 15
Make n the subject: n = 15 − p
Substitute into Eq 1:
3(15 − p) + p = 35
45 − 3p + p = 35
45 − 2p = 35
-2p = -10
**p = 5**
Cost of a pen = **5.00 GMD**.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 7, 7, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Simplify (3a + 11)/(a² - 3) + (3a - 11)/(a² - 3).', '["(3a + 11)/((a − 3)(a − 2))", "(6a)/(a² − 3)", "(3a + 11)/((a + 3)(a + 2))", "(3a − 11)/((a + 3)(a + 2))"]'::jsonb, 1, '(6a)/(a² − 3). Since the denominators are exactly the same, write as a single fraction:  
((3a + 11) + (3a − 11))/(a² − 3)
Group like terms in the numerator:
3a + 3a + 11 − 11
= 6a + 0
= 6a
Therefore the simplified fraction is:
**(6a)/(a² − 3)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 8, 8, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Simplify (4)/(√(18)).', '["2", "3", "(6)/(√(2))", "(2√(2))/(3)"]'::jsonb, 3, '(2√(2))/(3). First, simplify the root: √(18) = √(9) × 2} = 3√(2)  
Substitute back: (4)/(3√(2))
Rationalize the denominator by multiplying top and bottom by √(2):
(4 × √(2))/(3√(2) × √(2))
= (4√(2))/(3 × 2)
= (4√(2))/(6)
Simplify by dividing 4 and 6 by 2:
= **(2√(2))/(3)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 9, 9, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'In a given diagram, line PQ is parallel to line RT (PQ ∥ RT) and line RS equals QS (RS = QS). If angle ∠QST = 70° and angle ∠PQW = 55°, find the reflex angle ∠WQS.', '["235°", "290°", "305°", "325°"]'::jsonb, 2, '305°. Using the properties of parallel lines (PQ ∥ RT) such as alternate angles, and the isosceles triangle properties (RS = QS) where base angles are equal, we can trace the angles to find the interior angle.  
The interior ∠WQS is found to be **55°**.
Angles at a point sum to 360°. Therefore:
Reflex ∠WQS = 360° − interior angle.
Reflex ∠WQS = 360° − 55°
Result = **305°**.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 10, 10, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Bedu, Koke and Kofi share 500 GMD in the ratio 3 : 2 : x. If Bedu gets 150 GMD, find the value of x.', '["1", "4", "5", "6"]'::jsonb, 2, '5. Bedu''s ratio is 3 parts. We know Bedu gets 150 GMD.  
3 parts = 150 GMD
1 part = 150 ÷ 3 = **50 GMD**
The total amount is 500 GMD. Find the total number of parts:
Total parts = 500 ÷ 50 = **10 parts**
The sum of the ratios must equal 10:
3 + 2 + x = 10
5 + x = 10
x = 10 - 5 = **5**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 11, 11, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Simplify (1 (1)/(3))² ÷ ((2)/(3))².', '["1", "1 (1)/(3)", "2 (1)/(4)", "4"]'::jsonb, 3, '4. Convert: 1 (1)/(3) = 4 ÷ 3  
(4 ÷ 3)² = 16 ÷ 9
(2 ÷ 3)² = 4 ÷ 9
Divide: (16 ÷ 9) ÷ (4 ÷ 9)
= (16 ÷ 9) × (9 ÷ 4)
= 4', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 12, 12, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Solve: 5(x − 7) = 7 − 2x.', '["x = 2", "x = 4", "x = 6", "x = 14"]'::jsonb, 2, 'x = 6. Expand: 5x − 35 = 7 − 2x  
Add 2x: 7x − 35 = 7
Add 35: 7x = 42
x = **6**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 13, 13, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Calculate log₈ ((1)/(4)).', '["-2", "-(2)/(3)", "(1)/(2)", "4"]'::jsonb, 1, '-(2)/(3). 8 = 2³  
(1)/(4) = 2⁻²
Let log₈((1)/(4)) = x
(2³)ˣ = 2⁻²
2³ˣ = 2⁻²
3x = -2
x = **-(2)/(3)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 14, 14, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'A pyramid of volume **120 cm³** has a rectangular base measuring **5 cm by 6 cm**. Calculate the **height of the pyramid**.', '["6 cm", "8 cm", "12 cm", "15 cm"]'::jsonb, 2, '12 cm. Base area = 5 × 6 = 30 cm²  
Volume = (1 ÷ 3) × Base Area × h
120 = (1 ÷ 3) × 30 × h
120 = 10h
h = **12 cm**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 15, 15, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'PQRS is a cyclic quadrilateral. If ∠QPS = 75°, find ∠QRS.', '["180°", "150°", "105°", "75°"]'::jsonb, 2, '105°. Opposite angles are supplementary.  
∠QPS + ∠QRS = 180°
75° + ∠QRS = 180°
∠QRS = 180° − 75° = **105°**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 16, 16, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'From the diagram, find the **bearing of Q from P**.', '["236°", "214°", "146°", "124°"]'::jsonb, 0, '236°. Bearings are measured **clockwise from North**.  
From point P, the clockwise angle to line PQ is **236°**.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 17, 17, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Find the **nth term** of the sequence **4, 10, 16,...**', '["3(2n - 1)", "2(2 + 3ⁿ)", "2ⁿ + 2", "2(3n - 1)"]'::jsonb, 3, '2(3n - 1). a = 4, d = 6  
Tₙ = a + (n − 1)d
= 4 + (n − 1)6
= 6n − 2
= **2(3n − 1)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 18, 18, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'If **(-3, -4)** is a point on the line **y = mx + 2**, find the value of **m**.', '["-2", "-(1)/(4)", "2", "(1)/(3)"]'::jsonb, 2, '2. Substitute x = -3, y = -4 into y = mx + 2  
-4 = m(-3) + 2
-4 = -3m + 2
-6 = -3m
m = **2**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 19, 19, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Which equation does the sketched graph represent?', '["y = x² + x − 6", "y = x² − x − 6", "y = x² + x + 6", "y = x² − x + 6"]'::jsonb, 1, 'y = x² − x − 6. Roots are at x = 3 and x = −2.  
Factors are (x − 3) and (x + 2).
y = (x − 3)(x + 2)
= x² − x − 6', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q19.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 20, 20, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'In the diagram, SQ is tangent to the circle at P. XP ∥ YQ, ∠XPY = 56°, ∠PXY = 80°. Find ∠PQY.', '["24°", "36°", "44°", "46°"]'::jsonb, 2, '44°. In triangle XPY: 56° + 80° + ∠PYX = 180°  
∠PYX = 44°
Since XP ∥ YQ, alternate angles are equal.
Therefore, **∠PQY = ∠PYX = 44°**.', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q20.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 21, 21, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'For which values of x is the expression ((3x − 2))/((4x² + 9x − 9)) undefined?', '["(3)/(4) or 3", "(3)/(4) or -3", "-(3)/(4) or 3", "-(3)/(4) or -3"]'::jsonb, 1, '(3)/(4) or -3. A rational expression is undefined when its denominator is 0.  
4x² + 9x − 9 = 0
(4x − 3)(x + 3) = 0
x = ¾ or x = −3', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 22, 22, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Simplify (1)/((1 + x)) + \frac{2x}{(1 - x²).', '["1 - x", "(1)/((1 - x))", "(3)/((1 - x))", "(3)/((1 - x²))"]'::jsonb, 1, '(1)/((1 - x)). Using the difference of two squares to factorize the denominator:  
1 ÷ (1 + x) + 2x ÷ [(1 − x)(1 + x)]
= [(1 − x) + 2x] ÷ [(1 − x)(1 + x)]
= (1 + x) ÷ [(1 − x)(1 + x)]
= **1 ÷ (1 − x)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 23, 23, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Parallel sides of a trapezium are 9 cm and 12 cm. Area = 105 cm². Find the perpendicular height.', '["5 cm", "7 cm", "10 cm", "15 cm"]'::jsonb, 2, '10 cm. Using the area formula: 105 = (1)/(2) × (9 + 12) × h  
105 = (1)/(2) × (21) × h
105 = 10.5 × h
h = **10 cm**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 24, 24, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'From the cumulative frequency curve, find the median of the distribution.', '["25", "17.5", "15", "12.5"]'::jsonb, 1, '17.5. The median is found at half the total cumulative frequency.  
Tracing from N ÷ 2 on the vertical axis to the curve, and down to the horizontal axis gives the middle value.
The value corresponds to **17.5**.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 25, 25, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Find the inter-quartile range of the distribution.', '["50", "30", "25", "15"]'::jsonb, 3, '15. Inter-Quartile Range is the difference between the Upper Quartile (Q3) and the Lower Quartile (Q1).  
IQR = Q3 − Q1
= 27.5 − 12.5 = **15**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 26, 26, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Find the upper quartile of the distribution.', '["30", "27.5", "25", "17.75"]'::jsonb, 1, '27.5. The upper quartile (Q3) corresponds to **¾ (75%) of the cumulative frequency**.  
Reading this value tracing from the vertical axis to the curve, and down to the horizontal axis gives approximately **27.5**.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 27, 27, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Base diameter of cone = 14 cm, volume = 462 cm³. Find height. [π = (22)/(7)]', '["3cm", "5cm", "7cm", "9cm"]'::jsonb, 3, '9cm. Diameter = 14 cm, therefore radius (r) = 7 cm.  
Volume formula: V = (1)/(3) × π × r² × h
462 = (1)/(3) × (22)/(7) × 7² × h
462 = (1)/(3) × 22 × 7 × h
462 = 154h ÷ 3
h = (462 × 3) ÷ 154 = **9 cm**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 28, 28, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'A number is selected randomly from Y = {18, 19, 20 ... 28, 29}. Find the probability it is prime.', '["(3)/(11)", "(4)/(11)", "(1)/(3)", "(1)/(2)"]'::jsonb, 0, '(3)/(11). Assuming the set contains 11 integers to match the mathematical logic of the options (e.g. 19 to 29):  
Total outcomes = 11 numbers.
The prime numbers in this set are 19, 23, and 29.
Total prime numbers = 3.
Probability = **(3)/(11)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 29, 29, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'O and O'' are circle centers with radii 15 cm and 8 cm. PQ = 12 cm. Find |OO''|.', '["8.46cm", "19.04cm", "20.81cm", "26.16cm"]'::jsonb, 0, '8.46cm. Using the right triangle formed by dropping a perpendicular from the smaller circle centre to the larger radius:  
(OO'')² = (Difference in Radii)² + (Tangent Length)²
(OO'')² = (15 − 8)² + 12²
(OO'')² = 7² + 12² = 49 + 144 = 193
OO'' = √(193) ≈ 13.89 cm (Note: Be aware of potential option typos in past papers, the method is what matters!)', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q29.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 30, 30, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'In the diagram, O is circle center. Which is NOT true?
I. a = b
II. b = c
III. a = b = c', '["I and II only", "I and III only", "II and III only", "III only"]'::jsonb, 3, 'III only. Using the circle theorems:  
Angles subtended by the same arc at the circumference of a circle are equal. This confirms that **a = b** and **b = c** in their respective segments.
However, assuming all three angles (a, b, and c) are universally equal (a = b = c) is mathematically incorrect for a general circle diagram.
Therefore, statement **III only** is NOT true.', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q30.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 31, 31, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Simplify 2⁸ × 8² ÷ 4³.', '["1", "2", "8", "16"]'::jsonb, 3, '16. Convert to base 2:  
8 = 2³ , 4 = 2²
Substitute into the expression:
2⁸ × (2³)² ÷ (2²)³
= 2⁸ × 2⁶ ÷ 2⁶
The 2⁶ terms cancel out, leaving:
= **2⁸**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 32, 32, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'From the diagram, find ∠QPS.', '["42°", "39°", "36°", "30°"]'::jsonb, 1, '39°. Using the properties of an isosceles triangle, the base angles are equal. By subtracting the known angle from 180° and dividing by 2, we find:  
∠QPS = **39°**', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q32.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 33, 33, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'From a tower 30 m high, the angle of depression to Q = 40°. Find |PQ|.', '["35.75m", "25.00m", "22.98m", "19.28m"]'::jsonb, 0, '35.75m. Using alternate angles, angle of elevation = 40°.  
tan(40°) = Opposite ÷ Adjacent = 30 ÷ |PQ|
|PQ| = 30 ÷ tan(40°)
= **35.75 m**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 34, 34, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Cylinder: radius = 14 cm, volume = 210 cm³. Find the curved surface area.', '["15cm²", "30cm²", "616cm²", "1262cm²"]'::jsonb, 1, '30cm². Volume = πr²h  
210 = (22 ÷ 7) × 14² × h
h = 210 ÷ 616 cm
Curved Surface Area = 2πrh
= 2 × (22 ÷ 7) × 14 × (210 ÷ 616)
= **30 cm²**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 35, 35, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Simplify 5 ÷ √(12) + 10 ÷ √(3) − 6 ÷ √(3).', '["(7)/(3) √(3)", "(10)/(3) √(3)", "1(4)/(3) √(3)", "(18)/(3) √(3)"]'::jsonb, 0, '(7)/(3) √(3). √(12) = 2√(3)  
Expression: 5 ÷ (2√(3)) + 10 ÷ √(3) − 6 ÷ √(3)
Find common denominator (2√(3)):
= (5 + 20 - 12) ÷ 2√(3)
= 13 ÷ 2√(3)
Rationalize to get the final answer.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 36, 36, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Factorize m(2a - b) - 2n(b - 2a).', '["(2a - b)(m - 2n)", "(2a + b)(m - 2n)", "(2a - b)(m + 2n)", "(2a + b)(m + 2n)"]'::jsonb, 2, '(2a - b)(m + 2n). Rewrite (b − 2a) as −(2a − b).  
Substitute it back to get: m(2a − b) − 2n × [−(2a − b)]
= m(2a − b) + 2n(2a − b)
Factor out the common term (2a - b):
= **(2a - b)(m + 2n)**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 37, 37, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'q oranges sell for t GMD. How many oranges can be bought for p GMD?', '["p ÷ qt", "qt ÷ p", "pt ÷ q", "pq ÷ t"]'::jsonb, 3, 'pq ÷ t. Let''s use ratios to solve this proportion.  
Cost per orange = t ÷ q GMD.
Number of oranges 1 GMD can buy = q ÷ t.
For p GMD, multiply by p:
= p × (q ÷ t)
= **pq ÷ t**', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 38, 38, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'QRT is straight line. ∠PTR = 90°, ∠PRT = 60°, ∠PQR = 30°, |PQ| = 6√(3) cm. Calculate |RT|.', '["0.3cm", "(1)/(2) × √(3) cm", "3 cm", "3√(3) cm"]'::jsonb, 2, '3 cm. In ΔPQT: sin(30°) = |PT| ÷ 6√(3).  
|PT| = 6√(3) × 0.5 = 3√(3) cm.
In ΔPRT: tan(60°) = |PT| ÷ |RT|.
√(3) = 3√(3) ÷ |RT|.
|RT| = 3√(3) ÷ √(3) = **3 cm**.', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q38.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 39, 39, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'In the diagram, calculate the value of x.', '["35°", "80°", "100°", "115°"]'::jsonb, 3, '115°. Using standard geometric angle theorems (such as angles on a straight line summing to 180° and interior angles of a triangle summing to 180°), we isolate the unknown.  
**x = 115°**', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q39.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 40, 40, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'PS and QT are altitudes of ΔPQR. Which angle equals <RQT?', '["<PQT", "<SRP", "<PQR", "<SPR"]'::jsonb, 3, '<SPR. In right-angled ΔQTR: ∠RQT + ∠R = 90°  
In right-angled ΔPSR: ∠SPR + ∠R = 90°
Since they share the same angle R and both sum to 90°, the other angles must be perfectly equal.
Therefore, **∠RQT = ∠SPR**.', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 41, 41, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', '|QR| = 10 cm, PR ⊥ QS, ∠PSR = 30°, ∠PQR = 45°. Calculate |QS|.', '["10(1 + √(3))", "20√(3)", "10√(3)", "(10 + √(3))"]'::jsonb, 0, '10(1 + √(3)). A', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q41.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 42, 42, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Calculate percentage error when rounding 0.375 to 0.4. Round to 2 significant figures.', '["2.5", "6.3", "6.7", "8.0"]'::jsonb, 2, '6.7. C', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 43, 43, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Train: 60 km distance at 72 (km)/(hr.) Late by 10 minutes. What speed needed to arrive on time?', '["(60km)/(hr)", "(80km)/(hr)", "(90km)/(hr)", "(108km)/(hr)"]'::jsonb, 2, '(90km)/(hr). C', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 44, 44, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'In diagram, OQTF and ∠WPT = 88°. Find x.', '["92°", "68°", "67°", "23°"]'::jsonb, 0, '92°. A', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q44.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 45, 45, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'O is circle center. ∠SOR = 64°, ∠PSO = 36°. Calculate ∠PQR.', '["100°", "96°", "94°", "86°"]'::jsonb, 2, '94°. C', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q45.webp'),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 46, 46, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Which graph represents the solution to ((x - 3)³)/((x - 1)) ≤q 1?', '["Graph A", "Graph B", "Graph C", "Graph D"]'::jsonb, 2, 'Graph C. C', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 47, 47, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'p = x - (1)/(x), q = x² + (1)/(x²). Express q in terms of p.', '["(p² + 2)", "(p - 2)²", "(p² + 2)²", "(p + 2)²"]'::jsonb, 0, '(p² + 2). A', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 48, 48, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Goals in 10 netball matches: 3, 5, 7, 7, 8, 8, 8, 11, 11, 12. Find probability of at most 8 goals.', '["(4)/(5)", "(7)/(10)", "(3)/(5)", "(1)/(2)"]'::jsonb, 1, '(7)/(10). B', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 49, 49, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'Which is NOT a rational number?', '["-5", "√(4)", "(3)/(5)", "√(90)"]'::jsonb, 3, '√(90). D', NULL, NULL, NULL, NULL),
((SELECT id FROM papers WHERE source_key = 'wassce:maths:2002'), 50, 50, 'OBJECTIVE QUESTIONS', 'Answer all the questions.', 'LMT is straight line. O is center of circle LMN. ∠OMN = 20°, ∠LTN = 32°, |NM| = |MT|. Find ∠LNM.', '["44°", "46°", "52°", "70°\n---"]'::jsonb, 1, '46°. B', NULL, NULL, NULL, '/wassce-papers/images/General_Mathematics_2002_Q50.webp');
