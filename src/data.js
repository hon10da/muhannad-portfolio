const shots=import.meta.glob('./shots/*.webp',{eager:true,import:'default'})
const gh=r=>'https://github.com/hon10da/'+r
const p=(id,title,tags,color,text,live,code)=>({id,title,tags,color,text,live,code,shot:shots[`./shots/${id}.webp`]})
// To add a project: put its picture in src/shots, then add one line here.
export const projects=[
p('abaya','Abaya','Next.js, Three.js','#ffb0c8','An Arabic abaya boutique with the piece itself in 3D at the centre of the page, Arabic and English, and a full admin panel behind it.','https://abaya-shop-web.vercel.app/ar',gh('abaya-shop-web')),
p('voltify','Voltify','React, Context, Framer Motion','#6fd8c6','A responsive electronics store: product pages, cart, wishlist and smooth motion, with cart state kept in React Context.','https://voltify-gray.vercel.app',gh('VOLTIFY')),
p('flowtic','Flowtic','Next.js, dashboards','#ff8fa8','A business management platform concept for Flowtic, a certified Odoo partner: sales, accounting, HR and inventory in one place.','https://flowtic-app-beige.vercel.app',gh('flowtic-app')),
p('rawad','Rawad Academy','React 19, Vite, Tailwind','#ffc766','An Arabic academy site for Rawad Al-Majal: courses, gallery, the institution, and booking a free consultation.','https://rawad-academy-demo.vercel.app',gh('rawad-academy-demo')),
p('khatwa','Khatwa','HTML, CSS, JavaScript','#a78bff','A support platform for children with autism: specialist doctors, appointment booking, donations, dark mode and Arabic and English switching.','https://hon10da.github.io/Khatwa-Autism-Support/',gh('Khatwa-Autism-Support')),
p('puzzle','Puzzle Cam','MediaPipe, JavaScript, WASM','#7fd4ff','A 3x3 picture puzzle you solve with your hand in front of the webcam. Pinch to grab a tile, drop it where it belongs. No mouse, no keyboard.','https://github.com/hon10da/hand-tracking-puzzle',gh('hand-tracking-puzzle')),
p('stylish','Stylish','UI/UX, mobile app','#ff9ad5','A fashion app case study, from wireframes and flows to the final screens. On Behance with Abdelrahman and Yasmen.','https://www.behance.net/gallery/234126023/Stylish'),
p('notsteam','Not Steam','UI/UX, web','#7d8bff','A game store redesign: browsing, game pages and library, rebuilt around the way people actually pick a game.','https://www.behance.net/gallery/234062815/Not-Steam'),
p('vodafone','Ana Vodafone','UI/UX, mobile app','#ff5c62','A redesign of the My Vodafone app, from research and user flows to a new home screen and service pages.','https://www.behance.net/gallery/233898525/Ana-Vodafone-Redesign'),
p('media','Media Stars','React, Vite, admin panel','#8fe07a','A full Arabic academy platform with its own dashboard: media, mental health, family counselling and training tracks.',null,gh('media-stars-academy')),
p('ddi','DDI Detection','Python, Scikit-learn, TensorFlow','#ff9f7a','My graduation project: finding potential drug-drug interactions in clinical data with machine learning, to support safer prescriptions.'),
p('monns','monns','React, Three.js','#9fd6ff','A 3D virtual office: departments, a task board, handoffs between teams, role permissions and a 2D view for phones.'),
]
export const skills=[['Design','Photoshop, Illustrator, Canva, Figma, wireframes, UI and UX'],['Front end','HTML, CSS, JavaScript, TypeScript, React, Next.js, Tailwind, Three.js, Framer Motion'],['Back end and AI','Node.js, Express, PHP, MySQL, MongoDB, REST APIs, Python, Scikit-learn, TensorFlow'],['Tools','Git, GitHub, Vercel, Docker, Linux, testing']]
export const journey=[['2022 to 2026','BSc Computer Science','New Cairo Academy, Cairo'],['Dec 2024 to Jan 2026','Graphic designer','Prime Graphic, Sheraton, Cairo'],['Dec 2025','ISTQB certified tester','Foundation level, CTFL v4.0'],['Aug to Sep 2025','UI/UX Design training','NTI and ITIDA, Digital Egypt Youth'],['Jul to Aug 2025','Data analysis and web apps','Ministry of Communications and IT']]
export const about={lead:'I take a website from the first sketch to the live link.',
text:'I am Muhannad, a software developer and UI/UX designer from Cairo. I plan the screens, write the code, set up the database and put it online, so one person looks after the whole thing.',
rows:[['Experience',[['Prime Graphic','Graphic designer, Dec 2024 to Jan 2026'],['Vodafone Egypt','IT help desk, 3 months']]],
['Studying',[['New Cairo Academy','BSc Computer Science, 2022 to 2026']]],
['Certificates',[['ISTQB','CTFL v4.0, Dec 2025'],['NTI and ITIDA','UI/UX design, 2025'],['MCIT','Data analysis, 2025'],['Huawei','HCCDA, cloud essentials']]],
['Trained in',[['UI/UX design','NTI and ITIDA, Digital Egypt Youth, with real projects built.'],['Artificial intelligence','Zewail City, introduction to AI, 2023']],'Training']]}
export const links=[['LinkedIn','https://www.linkedin.com/in/muhannad-salah-320709435'],['GitHub','https://github.com/hon10da'],['Behance','https://www.behance.net/muhannadsalah1']]
export const email='muhannadsalah433@gmail.com'
export const FIRST=2, LAST=FIRST+projects.length-1
export const chapters=[['About',1],['The work',FIRST],['Skills',LAST+1],['Journey',LAST+2],['Contact',LAST+3]]
export const STOPS=LAST+4
