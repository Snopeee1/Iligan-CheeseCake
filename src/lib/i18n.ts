/**
 * Site languages: English (default), Filipino and Bisaya (Cebuano, as spoken in Iligan).
 *
 * The English text itself is the key, so components keep reading naturally:
 *   t("Send message")  →  "Ipadala ang mensahe" (fil) / "Ipadala ang mensahe" (ceb)
 * A missing translation falls back to English. {name}-style placeholders are filled from `vars`.
 *
 * DRAFT translations: have a native Filipino speaker and a native Bisaya speaker from
 * Iligan read them before launch, and fix any line here.
 */
export type Lang = "en" | "fil" | "ceb";
export const LANGS: { id: Lang; short: string; label: string }[] = [
  { id: "en", short: "EN", label: "English" },
  { id: "fil", short: "FIL", label: "Filipino" },
  { id: "ceb", short: "BIS", label: "Bisaya" },
];
export const LANG_COOKIE = "ich_lang";
export const isLang = (v: unknown): v is Lang => v === "en" || v === "fil" || v === "ceb";

type Entry = { fil: string; ceb: string };

const D: Record<string, Entry> = {
  /* ---------- header & footer ---------- */
  Menu: { fil: "Menu", ceb: "Menu" },
  "Order a cake": { fil: "Umorder ng cake", ceb: "Pag-order og cake" },
  "VIP & Events": { fil: "VIP at Events", ceb: "VIP ug Events" },
  "Our Story": { fil: "Ang Aming Kuwento", ceb: "Among Istorya" },
  Reviews: { fil: "Mga Review", ceb: "Mga Review" },
  Contact: { fil: "Kontak", ceb: "Kontak" },
  Home: { fil: "Home", ceb: "Home" },
  "How it works": { fil: "Paano ito gumagana", ceb: "Unsaon kini" },
  "Quick links": { fil: "Mabilisang link", ceb: "Dali nga mga link" },
  "Order or Ask Us": { fil: "Umorder o Magtanong", ceb: "Pag-order o Pangutana" },
  "Member sign in": { fil: "Mag-sign in (miyembro)", ceb: "Sign in sa miyembro" },
  "Call {phone}": { fil: "Tumawag sa {phone}", ceb: "Tawag sa {phone}" },
  "Tue–Sun · 11:30am–9:30pm · Closed Mondays": { fil: "Martes–Linggo · 11:30am–9:30pm · Sarado tuwing Lunes", ceb: "Martes–Domingo · 11:30am–9:30pm · Sirado kada Lunes" },
  "Tue–Sun · 11:30am–9:30pm": { fil: "Martes–Linggo · 11:30am–9:30pm", ceb: "Martes–Domingo · 11:30am–9:30pm" },
  "Closed Mondays": { fil: "Sarado tuwing Lunes", ceb: "Sirado kada Lunes" },
  "Open menu": { fil: "Buksan ang menu", ceb: "Ablihi ang menu" },
  "Close menu": { fil: "Isara ang menu", ceb: "Sirad-i ang menu" },
  Language: { fil: "Wika", ceb: "Pinulongan" },
  Explore: { fil: "Tuklasin", ceb: "Susiha" },
  Visit: { fil: "Bumisita", ceb: "Bisita" },
  "Order a whole cake": { fil: "Umorder ng buong cake", ceb: "Pag-order og tibuok cake" },
  "VIP Rooms": { fil: "VIP Rooms", ceb: "VIP Rooms" },
  "Book the whole place": { fil: "I-book ang buong lugar", ceb: "I-book ang tibuok lugar" },
  "All rights reserved.": { fil: "Lahat ng karapatan ay nakalaan.", ceb: "Tanang katungod gitagana." },
  Privacy: { fil: "Privacy", ceb: "Privacy" },
  Terms: { fil: "Mga Tuntunin", ceb: "Mga Lagda" },
  "Message us on Messenger": { fil: "Mag-message sa amin sa Messenger", ceb: "I-message mi sa Messenger" },
  Call: { fil: "Tumawag", ceb: "Tawag" },
  "Handcrafted Signature Cheesecakes, Artisan Pastas and Signature Rice Entrées. Exquisite flavors. Premium experience. Proudly Iligan.": {
    fil: "Gawang-kamay na Signature Cheesecakes, Artisan Pastas at Signature Rice Entrées. Napakasarap na lasa. Premium na karanasan. Proudly Iligan.",
    ceb: "Hinimo sa kamot nga Signature Cheesecakes, Artisan Pastas ug Signature Rice Entrées. Lami kaayo nga lami. Premium nga kasinatian. Proudly Iligan.",
  },

  /* ---------- how it works ---------- */
  "Easy as": { fil: "Kasindali ng", ceb: "Sayon ra sama sa" },
  "What would you like to do today? Tap one to see the steps.": { fil: "Ano ang gusto mong gawin ngayon? Pindutin ang isa para makita ang mga hakbang.", ceb: "Unsa may gusto nimong buhaton karon? Pindota ang usa aron makita ang mga lakang." },
  "What would you like to do?": { fil: "Ano ang gusto mong gawin?", ceb: "Unsa may gusto nimong buhaton?" },
  "Eat with us": { fil: "Kumain sa amin", ceb: "Kaon uban kanamo" },
  "Coming to eat? Here’s how.": { fil: "Kakain ka ba rito? Ganito lang.", ceb: "Mokaon ka diri? Mao ni ang buhaton." },
  "Come visit": { fil: "Bumisita", ceb: "Bisita mi" },
  "We’re open Tuesday to Sunday, 11:30 AM to 9:30 PM. We’re closed on Mondays.": { fil: "Bukas kami Martes hanggang Linggo, 11:30 AM hanggang 9:30 PM. Sarado kami tuwing Lunes.", ceb: "Abri mi Martes hangtod Domingo, 11:30 AM hangtod 9:30 PM. Sirado mi kada Lunes." },
  "Find us on the map": { fil: "Hanapin kami sa mapa", ceb: "Pangitaa mi sa mapa" },
  "Pick your food": { fil: "Pumili ng pagkain", ceb: "Pili og pagkaon" },
  "Choose from cheesecakes, pasta, rice meals, coffee and other drinks.": { fil: "Pumili mula sa cheesecakes, pasta, rice meals, kape at iba pang inumin.", ceb: "Pili gikan sa cheesecakes, pasta, rice meals, kape ug uban pang ilimnon." },
  "See the menu": { fil: "Tingnan ang menu", ceb: "Tan-awa ang menu" },
  "Eat here or take it home": { fil: "Kumain dito o iuwi", ceb: "Kaon diri o dad-a sa balay" },
  "Dine in with us, take it out, or get it delivered by Grab, Maxim or Foodpanda.": { fil: "Kumain dito, mag-take out, o ipa-deliver sa Grab, Maxim o Foodpanda.", ceb: "Kaon diri, i-take out, o ipa-deliver sa Grab, Maxim o Foodpanda." },
  "Enjoy every bite!": { fil: "Sarapan ang bawat kagat!", ceb: "Lamian ang matag paak!" },
  "Have a Black Card? Show your QR code for a discount and a free drink.": { fil: "May Black Card ka? Ipakita ang iyong QR code para sa discount at libreng inumin.", ceb: "Naa kay Black Card? Ipakita ang imong QR code para sa discount ug libreng ilimnon." },
  "Book a private room": { fil: "Mag-book ng private room", ceb: "Pag-book og private room" },
  "Having a party or meeting? Book a room.": { fil: "May party o meeting? Mag-book ng kwarto.", ceb: "Naa kay party o meeting? Pag-book og kwarto." },
  "Pick a room": { fil: "Pumili ng kwarto", ceb: "Pili og kwarto" },
  "Family Room (up to 10 people), Corporate Room (up to 16), Seminar Room (up to 30), or the whole place for 50 to 60.": { fil: "Family Room (hanggang 10 tao), Corporate Room (hanggang 16), Seminar Room (hanggang 30), o ang buong lugar para sa 50 hanggang 60.", ceb: "Family Room (hangtod 10 ka tawo), Corporate Room (hangtod 16), Seminar Room (hangtod 30), o ang tibuok lugar para sa 50 hangtod 60." },
  "Look at the rooms": { fil: "Tingnan ang mga kwarto", ceb: "Tan-awa ang mga kwarto" },
  "Send a booking request": { fil: "Magpadala ng booking request", ceb: "Pagpadala og booking request" },
  "Choose the room, the date and the time on our website. It only takes a minute.": { fil: "Piliin ang kwarto, petsa at oras sa aming website. Isang minuto lang ito.", ceb: "Pilia ang kwarto, petsa ug oras sa among website. Usa ra ka minuto." },
  "Request a date": { fil: "Humiling ng petsa", ceb: "Pangayo og petsa" },
  "Wait for our message": { fil: "Hintayin ang aming mensahe", ceb: "Hulata ang among mensahe" },
  "We check that the room is free, then confirm with you by Messenger or phone.": { fil: "Titingnan namin kung bakante ang kwarto, saka kami magkukumpirma sa iyo sa Messenger o telepono.", ceb: "Susihon namo kung bakante ang kwarto, dayon mokumpirma mi nimo sa Messenger o telepono." },
  "Celebrate!": { fil: "Magdiwang!", ceb: "Pagsaulog!" },
  "There’s no room fee. Your group just spends the room’s amount on food and drinks within 4 hours.": { fil: "Walang bayad sa kwarto. Gagastusin lang ng grupo mo ang halaga ng kwarto sa pagkain at inumin sa loob ng 4 na oras.", ceb: "Walay bayad sa kwarto. Gastohon lang sa inyong grupo ang kantidad sa kwarto sa pagkaon ug ilimnon sulod sa 4 ka oras." },
  "Need a cake for a party? Order ahead.": { fil: "Kailangan ng cake para sa party? Umorder nang maaga.", ceb: "Kinahanglan og cake para sa party? Pag-order daan." },
  "Choose your cake": { fil: "Piliin ang iyong cake", ceb: "Pilia ang imong cake" },
  "A whole cheesecake in one flavour, or an assorted box with 4 or 8 flavours.": { fil: "Isang buong cheesecake na iisang flavor, o assorted box na may 4 o 8 flavors.", ceb: "Usa ka tibuok cheesecake nga usa ra ka flavor, o assorted box nga adunay 4 o 8 ka flavors." },
  "See the flavours": { fil: "Tingnan ang mga flavor", ceb: "Tan-awa ang mga flavor" },
  "Pick a pickup day": { fil: "Pumili ng araw ng pickup", ceb: "Pili og adlaw sa pickup" },
  "Order on our website at least one day ahead. We’re open Tuesday to Sunday.": { fil: "Umorder sa aming website nang hindi bababa sa isang araw bago. Bukas kami Martes hanggang Linggo.", ceb: "Pag-order sa among website labing menos usa ka adlaw daan. Abri mi Martes hangtod Domingo." },
  "We text you the price": { fil: "Ite-text namin ang presyo", ceb: "I-text namo ang presyo" },
  "Our team confirms your order, the price and how to pay. You get an order number.": { fil: "Kukumpirmahin ng aming team ang order mo, ang presyo at kung paano magbayad. Makakatanggap ka ng order number.", ceb: "Kumpirmahon sa among team ang imong order, ang presyo ug unsaon pagbayad. Makadawat ka og order number." },
  "Pick it up fresh": { fil: "Kunin itong sariwa", ceb: "Kuhaa kini nga presko" },
  "Show your order number at the counter and enjoy the party!": { fil: "Ipakita ang order number sa counter at mag-enjoy sa party!", ceb: "Ipakita ang order number sa counter ug lingaw sa party!" },
  "Get the Black Card": { fil: "Kunin ang Black Card", ceb: "Kuhaa ang Black Card" },
  "Come often? Get the Black Card.": { fil: "Madalas ka rito? Kunin ang Black Card.", ceb: "Kanunay ka diri? Kuhaa ang Black Card." },
  "Sign up": { fil: "Mag-sign up", ceb: "Pag-sign up" },
  "Fill out the short form on our website, or ask us at the store.": { fil: "Sagutan ang maikling form sa aming website, o magtanong sa amin sa tindahan.", ceb: "Pun-a ang mubo nga form sa among website, o pangutana kanamo sa tindahan." },
  "Open the form": { fil: "Buksan ang form", ceb: "Ablihi ang form" },
  "Pay ₱2,200 for one year": { fil: "Magbayad ng ₱2,200 para sa isang taon", ceb: "Bayad og ₱2,200 para sa usa ka tuig" },
  "Pay by cash, card or bank transfer. You get ₱1,200 back as 3 food vouchers of ₱400 each.": { fil: "Magbayad ng cash, card o bank transfer. Babalik sa iyo ang ₱1,200 bilang 3 food voucher na tig-₱400.", ceb: "Bayad og cash, card o bank transfer. Mobalik nimo ang ₱1,200 isip 3 ka food voucher nga tag-₱400." },
  "Open your card on your phone": { fil: "Buksan ang card sa iyong phone", ceb: "Ablihi ang card sa imong phone" },
  "Sign in with your mobile number and 4-digit PIN to see your Black Card and its QR code.": { fil: "Mag-sign in gamit ang mobile number at 4-digit PIN para makita ang Black Card at ang QR code nito.", ceb: "Pag-sign in gamit ang mobile number ug 4-digit PIN aron makita ang Black Card ug ang QR code niini." },
  "Show your QR at the counter": { fil: "Ipakita ang QR sa counter", ceb: "Ipakita ang QR sa counter" },
  "Get member discounts, a free Americano or Fruitea every visit, and use your vouchers.": { fil: "Makakuha ng member discount, libreng Americano o Fruitea bawat bisita, at gamitin ang iyong mga voucher.", ceb: "Makakuha og member discount, libreng Americano o Fruitea matag bisita, ug gamita ang imong mga voucher." },
  "Get your Black Card": { fil: "Kunin ang iyong Black Card", ceb: "Kuhaa ang imong Black Card" },

  /* ---------- forms: shared ---------- */
  "Full name": { fil: "Buong pangalan", ceb: "Tibuok ngalan" },
  "Your name": { fil: "Ang iyong pangalan", ceb: "Imong ngalan" },
  "5. Your name": { fil: "5. Ang iyong pangalan", ceb: "5. Imong ngalan" },
  "Mobile number": { fil: "Mobile number", ceb: "Mobile number" },
  "Mobile or Messenger name": { fil: "Mobile o pangalan sa Messenger", ceb: "Mobile o ngalan sa Messenger" },
  "Mobile or Messenger": { fil: "Mobile o Messenger", ceb: "Mobile o Messenger" },
  Email: { fil: "Email", ceb: "Email" },
  optional: { fil: "opsyonal", ceb: "kung gusto" },
  "optional · for your confirmation": { fil: "opsyonal · para sa iyong kumpirmasyon", ceb: "kung gusto · para sa imong kumpirmasyon" },
  "optional · up to 60 letters": { fil: "opsyonal · hanggang 60 letra", ceb: "kung gusto · hangtod 60 ka letra" },
  Date: { fil: "Petsa", ceb: "Petsa" },
  Guests: { fil: "Bisita", ceb: "Bisita" },
  "max {n}": { fil: "hanggang {n}", ceb: "hangtod {n}" },
  Message: { fil: "Mensahe", ceb: "Mensahe" },
  Notes: { fil: "Paalala", ceb: "Mga nota" },
  "Sending…": { fil: "Ipinapadala…", ceb: "Gipadala…" },
  "Send another": { fil: "Magpadala ulit", ceb: "Pagpadala pag-usab" },
  "Received with thanks": { fil: "Natanggap, salamat!", ceb: "Nadawat, salamat!" },
  "e.g. Maria Santos": { fil: "hal. Maria Santos", ceb: "pananglitan Maria Santos" },
  "I agree that Iligan Cheesecake House may use my details to reply to this request, as explained in the": {
    fil: "Pumapayag ako na gamitin ng Iligan Cheesecake House ang aking detalye para sagutin ang request na ito, ayon sa",
    ceb: "Mouyon ko nga gamiton sa Iligan Cheesecake House ang akong detalye aron tubagon kini nga request, sumala sa",
  },
  "Privacy Policy": { fil: "Privacy Policy", ceb: "Privacy Policy" },

  /* ---------- inquiry ---------- */
  "I’d like to": { fil: "Gusto kong", ceb: "Gusto nako" },
  Order: { fil: "Umorder", ceb: "Mag-order" },
  "Reserve a table": { fil: "Magpareserba ng mesa", ceb: "Pagpareserba og lamesa" },
  "VIP Room": { fil: "VIP Room", ceb: "VIP Room" },
  Packages: { fil: "Mga package", ceb: "Mga package" },
  "Black Card": { fil: "Black Card", ceb: "Black Card" },
  "e.g. 10": { fil: "hal. 10", ceb: "pananglitan 10" },
  "Tell us about your order or celebration…": { fil: "Ikuwento ang iyong order o selebrasyon…", ceb: "Isulti kanamo ang imong order o selebrasyon…" },
  "We’ll get back to you on Messenger or by phone. Your details are only used to reply to you.": { fil: "Babalikan ka namin sa Messenger o telepono. Ang iyong detalye ay gagamitin lang para sumagot sa iyo.", ceb: "Motubag mi nimo sa Messenger o telepono. Ang imong detalye gamiton ra aron motubag nimo." },
  "Send message": { fil: "Ipadala ang mensahe", ceb: "Ipadala ang mensahe" },

  /* ---------- booking ---------- */
  Room: { fil: "Kwarto", ceb: "Kwarto" },
  "Start time": { fil: "Oras ng simula", ceb: "Oras sa pagsugod" },
  booked: { fil: "naka-book na", ceb: "naka-book na" },
  Occasion: { fil: "Okasyon", ceb: "Okasyon" },
  Birthday: { fil: "Kaarawan", ceb: "Adlawng natawhan" },
  "Family gathering": { fil: "Salu-salo ng pamilya", ceb: "Panagtigom sa pamilya" },
  "Business meeting": { fil: "Business meeting", ceb: "Business meeting" },
  "Training / seminar": { fil: "Training / seminar", ceb: "Training / seminar" },
  Anniversary: { fil: "Anibersaryo", ceb: "Anibersaryo" },
  Despedida: { fil: "Despedida", ceb: "Despedida" },
  Other: { fil: "Iba pa", ceb: "Uban pa" },
  "Cake, decorations, special requests…": { fil: "Cake, dekorasyon, espesyal na request…", ceb: "Cake, dekorasyon, espesyal nga request…" },
  "Use one ₱400 voucher on this visit ({n} left)": { fil: "Gamitin ang isang ₱400 voucher sa bisitang ito ({n} natitira)", ceb: "Gamita ang usa ka ₱400 voucher niining bisitaha ({n} nabilin)" },
  "Your request": { fil: "Ang iyong request", ceb: "Imong request" },
  Time: { fil: "Oras", ceb: "Oras" },
  "Pick a time": { fil: "Pumili ng oras", ceb: "Pili og oras" },
  "Food & drinks": { fil: "Pagkain at inumin", ceb: "Pagkaon ug ilimnon" },
  Consumable: { fil: "Consumable", ceb: "Consumable" },
  "Black Card member": { fil: "Miyembro ng Black Card", ceb: "Miyembro sa Black Card" },
  "Room fee": { fil: "Bayad sa kwarto", ceb: "Bayad sa kwarto" },
  "Waived · first 4 hrs": { fil: "Libre · unang 4 na oras", ceb: "Libre · unang 4 ka oras" },
  "Send booking request": { fil: "Ipadala ang booking request", ceb: "Ipadala ang booking request" },
  "Not yet confirmed — our team will message you. Extra hours ₱1,500 each. The amount is spent on food and drinks.": {
    fil: "Hindi pa kumpirmado — magme-message ang aming team. ₱1,500 bawat dagdag na oras. Ang halaga ay ginagastos sa pagkain at inumin.",
    ceb: "Wala pa makumpirma — mo-message ang among team. ₱1,500 matag dugang oras. Ang kantidad gastohon sa pagkaon ug ilimnon.",
  },
  "We’re closed on Mondays.": { fil: "Sarado kami tuwing Lunes.", ceb: "Sirado mi kada Lunes." },
  "Free": { fil: "Bakante", ceb: "Bakante" },
  "Some times taken": { fil: "May ilang oras na kinuha", ceb: "Naay oras nga nakuha na" },
  "Full or closed (Mondays)": { fil: "Puno o sarado (Lunes)", ceb: "Puno o sirado (Lunes)" },
  "Previous month": { fil: "Nakaraang buwan", ceb: "Miaging bulan" },
  "Next month": { fil: "Susunod na buwan", ceb: "Sunod nga bulan" },

  /* ---------- cake order ---------- */
  "1. What would you like?": { fil: "1. Ano ang gusto mo?", ceb: "1. Unsa may gusto nimo?" },
  "Whole cake": { fil: "Buong cake", ceb: "Tibuok cake" },
  "one flavour": { fil: "iisang flavor", ceb: "usa ka flavor" },
  "4-in-1 assorted box": { fil: "4-in-1 assorted box", ceb: "4-in-1 assorted box" },
  "8-in-1 assorted box": { fil: "8-in-1 assorted box", ceb: "8-in-1 assorted box" },
  "4 flavours": { fil: "4 na flavor", ceb: "4 ka flavor" },
  "8 flavours": { fil: "8 na flavor", ceb: "8 ka flavor" },
  "2. Flavour": { fil: "2. Flavor", ceb: "2. Flavor" },
  "2. Flavours:": { fil: "2. Mga flavor:", ceb: "2. Mga flavor:" },
  "an assorted box lets you taste different cheesecakes. Write your favourite flavours in the notes, or let our team choose for you.": {
    fil: "sa assorted box, matitikman mo ang iba't ibang cheesecake. Isulat ang paborito mong flavor sa notes, o hayaan ang aming team na pumili para sa iyo.",
    ceb: "sa assorted box, matilawan nimo ang lain-laing cheesecake. Isulat ang imong paborito nga flavor sa notes, o pasagdi ang among team nga mopili para nimo.",
  },
  "3. How many?": { fil: "3. Ilan?", ceb: "3. Pila?" },
  "4. Pickup date": { fil: "4. Petsa ng pickup", ceb: "4. Petsa sa pickup" },
  "Pickup time": { fil: "Oras ng pickup", ceb: "Oras sa pickup" },
  "Message on the cake": { fil: "Mensahe sa cake", ceb: "Mensahe sa cake" },
  "e.g. Happy 7th Birthday, Mia!": { fil: "hal. Happy 7th Birthday, Mia!", ceb: "pananglitan Happy 7th Birthday, Mia!" },
  "Flavours for the box, candles, or delivery by Grab or Maxim…": { fil: "Mga flavor para sa box, kandila, o delivery sa Grab o Maxim…", ceb: "Mga flavor para sa box, kandila, o delivery sa Grab o Maxim…" },
  "Your order": { fil: "Ang iyong order", ceb: "Imong order" },
  Type: { fil: "Uri", ceb: "Klase" },
  "How many": { fil: "Ilan", ceb: "Pila" },
  Pickup: { fil: "Pickup", ceb: "Pickup" },
  "Pick a date": { fil: "Pumili ng petsa", ceb: "Pili og petsa" },
  Price: { fil: "Presyo", ceb: "Presyo" },
  "We’ll confirm it with you": { fil: "Kukumpirmahin namin sa iyo", ceb: "Kumpirmahon namo nimo" },
  "Send my order": { fil: "Ipadala ang order ko", ceb: "Ipadala akong order" },
  "Nothing is charged yet. Our team will text you the price and how to pay, then bake your cake fresh for pickup.": {
    fil: "Wala pang sinisingil. Ite-text ng aming team ang presyo at kung paano magbayad, saka namin iluluto nang sariwa ang iyong cake para sa pickup.",
    ceb: "Wala pay bayad karon. I-text sa among team ang presyo ug unsaon pagbayad, dayon lutoon namo nga presko ang imong cake para sa pickup.",
  },

  /* ---------- Black Card application ---------- */
  "Apply now": { fil: "Mag-apply na", ceb: "Pag-apply na" },
  "Black Card application": { fil: "Aplikasyon sa Black Card", ceb: "Aplikasyon sa Black Card" },
  "₱2,200 · valid for 1 year. We’ll contact you to complete payment and switch on your digital card.": {
    fil: "₱2,200 · valid nang 1 taon. Kokontakin ka namin para tapusin ang bayad at i-on ang iyong digital card.",
    ceb: "₱2,200 · valid sulod sa 1 ka tuig. Kontakon ka namo aron humanon ang bayad ug i-on ang imong digital card.",
  },
  "Payment method": { fil: "Paraan ng pagbayad", ceb: "Paagi sa pagbayad" },
  "Cash (in store)": { fil: "Cash (sa tindahan)", ceb: "Cash (sa tindahan)" },
  "Card (in store)": { fil: "Card (sa tindahan)", ceb: "Card (sa tindahan)" },
  "Bank transfer": { fil: "Bank transfer", ceb: "Bank transfer" },
  "for your free birthday slice": { fil: "para sa libreng birthday slice", ceb: "para sa libreng birthday slice" },
  Month: { fil: "Buwan", ceb: "Bulan" },
  Day: { fil: "Araw", ceb: "Adlaw" },
  "Submit application": { fil: "Ipasa ang aplikasyon", ceb: "Isumite ang aplikasyon" },
  "I agree to be contacted about my application, I’ve read the": { fil: "Pumapayag akong makontak tungkol sa aking aplikasyon, nabasa ko ang", ceb: "Mouyon ko nga kontakon bahin sa akong aplikasyon, nabasa nako ang" },
  "Black Card terms": { fil: "Black Card terms", ceb: "Black Card terms" },
  "(the full terms are confirmed before payment), and I accept the": { fil: "(kinukumpirma ang buong terms bago magbayad), at tinatanggap ko ang", ceb: "(kumpirmahon ang tibuok terms una magbayad), ug modawat ko sa" },

  /* ---------- server messages ---------- */
  "Please enter your name.": { fil: "Pakilagay ang iyong pangalan.", ceb: "Palihug ibutang ang imong ngalan." },
  "Please enter your full name.": { fil: "Pakilagay ang iyong buong pangalan.", ceb: "Palihug ibutang ang imong tibuok ngalan." },
  "Please enter a mobile number or Messenger name.": { fil: "Pakilagay ang mobile number o pangalan sa Messenger.", ceb: "Palihug ibutang ang mobile number o ngalan sa Messenger." },
  "Please choose today or a later date.": { fil: "Pumili ng petsa ngayon o sa susunod na araw.", ceb: "Pili og petsa karon o sa sunod nga adlaw." },
  "Guests must be between 1 and 60.": { fil: "Ang bisita ay dapat 1 hanggang 60.", ceb: "Ang bisita kinahanglan 1 hangtod 60." },
  "Please tick the box to agree to our Privacy Policy.": { fil: "Paki-check ang kahon para pumayag sa aming Privacy Policy.", ceb: "Palihug i-check ang kahon aron mouyon sa among Privacy Policy." },
  "Please agree to the Privacy Policy so we can contact you.": { fil: "Pakipayag sa Privacy Policy para makontak ka namin.", ceb: "Palihug uyoni ang Privacy Policy aron makontak ka namo." },
  "Thank you, {name}! We received your message and will get back to you on Messenger or by phone.": {
    fil: "Salamat, {name}! Natanggap namin ang iyong mensahe at babalikan ka namin sa Messenger o telepono.",
    ceb: "Salamat, {name}! Nadawat namo ang imong mensahe ug motubag mi nimo sa Messenger o telepono.",
  },
  "Please choose a room.": { fil: "Pumili ng kwarto.", ceb: "Pili og kwarto." },
  "Please choose a date.": { fil: "Pumili ng petsa.", ceb: "Pili og petsa." },
  "We’re closed on Mondays. Please pick another day (or message us for special occasions).": {
    fil: "Sarado kami tuwing Lunes. Pumili ng ibang araw (o mag-message sa amin para sa espesyal na okasyon).",
    ceb: "Sirado mi kada Lunes. Pili og laing adlaw (o i-message mi para sa espesyal nga okasyon).",
  },
  "Please choose a time.": { fil: "Pumili ng oras.", ceb: "Pili og oras." },
  "How many guests?": { fil: "Ilan ang bisita?", ceb: "Pila ang bisita?" },
  "{room} fits up to {n} guests.": { fil: "Kasya ang hanggang {n} na bisita sa {room}.", ceb: "Kasya ang hangtod {n} ka bisita sa {room}." },
  "That email doesn’t look right.": { fil: "Mukhang mali ang email na iyan.", ceb: "Murag sayop ang email." },
  "That slot is already booked. Please pick another time.": { fil: "Naka-book na ang oras na iyan. Pumili ng ibang oras.", ceb: "Naka-book na kana nga oras. Pili og laing oras." },
  "Request sent! We’ll message you to confirm {room} on {date}.": { fil: "Naipadala ang request! Magme-message kami para kumpirmahin ang {room} sa {date}.", ceb: "Napadala ang request! Mo-message mi aron kumpirmahon ang {room} sa {date}." },
  "Use an 11-digit mobile number, e.g. 0917 123 4567.": { fil: "Gumamit ng 11-digit na mobile number, hal. 0917 123 4567.", ceb: "Gamit og 11-digit nga mobile number, pananglitan 0917 123 4567." },
  "Choose your birth month and day.": { fil: "Piliin ang buwan at araw ng kapanganakan.", ceb: "Pilia ang bulan ug adlaw sa imong pagkatawo." },
  "Choose how you’ll pay.": { fil: "Piliin kung paano ka magbabayad.", ceb: "Pilia kung unsaon nimo pagbayad." },
  "Thank you, {name}! Your Black Card application is in. Our team will contact you at {mobile} to complete your ₱2,200 payment and activate your digital card.": {
    fil: "Salamat, {name}! Natanggap ang iyong aplikasyon sa Black Card. Kokontakin ka ng aming team sa {mobile} para tapusin ang ₱2,200 na bayad at i-activate ang iyong digital card.",
    ceb: "Salamat, {name}! Nadawat na ang imong aplikasyon sa Black Card. Kontakon ka sa among team sa {mobile} aron humanon ang ₱2,200 nga bayad ug i-activate ang imong digital card.",
  },
  "Choose a whole cake or an assorted box.": { fil: "Pumili ng buong cake o assorted box.", ceb: "Pili og tibuok cake o assorted box." },
  "Choose a flavour.": { fil: "Pumili ng flavor.", ceb: "Pili og flavor." },
  "Order between 1 and 20.": { fil: "Umorder ng 1 hanggang 20.", ceb: "Pag-order og 1 hangtod 20." },
  "Choose a pickup date.": { fil: "Pumili ng petsa ng pickup.", ceb: "Pili og petsa sa pickup." },
  "Please order at least one day ahead.": { fil: "Umorder nang hindi bababa sa isang araw bago.", ceb: "Pag-order labing menos usa ka adlaw daan." },
  "We’re closed on Mondays. Please pick another day.": { fil: "Sarado kami tuwing Lunes. Pumili ng ibang araw.", ceb: "Sirado mi kada Lunes. Pili og laing adlaw." },
  "Choose a pickup time.": { fil: "Pumili ng oras ng pickup.", ceb: "Pili og oras sa pickup." },
  "Thank you, {name}! Your order number is {ref}. We’ll text or message you at {mobile} to confirm the price and payment before we bake.": {
    fil: "Salamat, {name}! Ang iyong order number ay {ref}. Ite-text o ime-message ka namin sa {mobile} para kumpirmahin ang presyo at bayad bago kami magluto.",
    ceb: "Salamat, {name}! Ang imong order number kay {ref}. I-text o i-message ka namo sa {mobile} aron kumpirmahon ang presyo ug bayad una mi moluto.",
  },
  "You’ve sent a few requests already. Please wait about 10 minutes, or message us on Messenger.": {
    fil: "Nakapagpadala ka na ng ilang request. Maghintay ng mga 10 minuto, o mag-message sa amin sa Messenger.",
    ceb: "Nakapadala ka na og pipila ka request. Paghulat og mga 10 ka minuto, o i-message mi sa Messenger.",
  },
  "Please wait for the security check to finish, then send again.": { fil: "Hintaying matapos ang security check, saka ipadala ulit.", ceb: "Hulata nga mahuman ang security check, dayon ipadala pag-usab." },
  "The security check didn’t pass. Please refresh the page and try again.": { fil: "Hindi pumasa ang security check. I-refresh ang page at subukan ulit.", ceb: "Wala molampos ang security check. I-refresh ang page ug sulayi pag-usab." },
};

/** Translate English UI text. Unknown text (names, prices, room names) stays as it is. */
export function tr(lang: Lang, en: string, vars?: Record<string, string | number>) {
  let s = lang === "en" ? en : (D[en]?.[lang] ?? en);
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
  return s;
}

/** For server actions: the language a form was filled in. */
export const langOf = (f: FormData): Lang => {
  const v = String(f.get("_lang") ?? "");
  return isLang(v) ? v : "en";
};
