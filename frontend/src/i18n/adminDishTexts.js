// Translations for dishes added through the Admin Products page (from Workbook1.xlsx).
// Row format:  [English, Amharic, Afaan Oromoo]  -- same as menuTexts.js / dishTexts.js.
// The English text must match what is stored in the database. Please let native speakers review.
//
// Put this file next to dishTexts.js, then in dishTexts.js add:
//   import { adminDishTexts } from './adminDishTexts';
//   export const dishTexts = [ ...<existing rows>, ...adminDishTexts ];

const rows = [
  // ===== COLD DRINKS =====
  [`fresh Strawberry Juice`, `ትኩስ እንጆሪ ጭማቂ`, `Jusii Istirooberii Haaraa`],
  [`Fresh strawberry juice mocktail Flavor with Sweet strawberry with citrus lemon or lime and mint.`,
   `ትኩስ የእንጆሪ ጭማቂ ሞክቴል፤ ጣፋጭ እንጆሪ ከሲትረስ ሎሚ ወይም ላይምና ከናና ጋር።`,
   `Mokteelii jusii istirooberii haaraa; istirooberii mi’aawaa loomii ykn laayimii fi naanaa waliin.`],

  [`Orange Juice`, `የብርቱካን ጭማቂ`, `Jusii Burtukaanaa`],
  [`Fresh squeezed orange juice Flavor with  Pure sweet orange.`,
   `ትኩስ የተጨመቀ የብርቱካን ጭማቂ፤ ንጹህ ጣፋጭ ብርቱካን።`,
   `Jusii burtukaanaa haaraa cuuphame; burtukaana mi’aawaa qulqulluu.`],

  [`Kemila Wine`, `ከሚላ ወይን`, `Wayinii Kemilaa`],
  [`Kemila White Wine Ethiopian brand Flavor with White wine light and fresh.`,
   `የኢትዮጵያ ብራንድ ከሚላ ነጭ ወይን፤ ቀላልና ትኩስ ነጭ ወይን ጣዕም።`,
   `Wayinii adii Kemilaa maqaa daldalaa Itoophiyaa; dhandhama wayinii adii salphaa fi haaraa.`],

  [`Gouder Wine`, `ጉደር ወይን`, `Wayinii Gouder`],
  [`Gouder Dry Red Wine Ethiopian brand Flavor with Dry red wine.`,
   `የኢትዮጵያ ብራንድ ጉደር ደረቅ ቀይ ወይን፤ ደረቅ ቀይ ወይን ጣዕም።`,
   `Wayinii diimaa gogaa Gouder maqaa daldalaa Itoophiyaa; dhandhama wayinii diimaa gogaa.`],

  [`Gebeta black Wine`, `ገበታ ጥቁር ወይን`, `Wayinii Gurraacha Gebeta`],
  [`Gebeta Medium Dry Red Wine Ethiopian, Cabernet Sauvignon style Flavor with Medium-dry red wine.`,
   `የኢትዮጵያ ገበታ መካከለኛ ደረቅ ቀይ ወይን፣ የካበርኔ ሶቪኞን ዓይነት፤ መካከለኛ ደረቅ ቀይ ወይን ጣዕም።`,
   `Wayinii diimaa giddu galeessa gogaa Gebeta kan Itoophiyaa, akkaataa Cabernet Sauvignon; dhandhama wayinii diimaa giddu galeessa gogaa.`],

  [`Pink strawberry `, `ሮዝ እንጆሪ`, `Istirooberii Pinkii`],
  [`Fresh strawberry juice  mocktail Flavor with Strawberry with citrus and mint.`,
   `ትኩስ የእንጆሪ ጭማቂ ሞክቴል፤ እንጆሪ ከሲትረስና ከናና ጋር።`,
   `Mokteelii jusii istirooberii haaraa; istirooberii sitirasii fi naanaa waliin.`],

  [`Sprice Juice `, `ስፕሪስ ጭማቂ`, `Jusii Spiris`],
  [`Fresh orange juice Flavor with Pure lemon.`,
   `ትኩስ የብርቱካን ጭማቂ፤ ንጹህ የሎሚ ጣዕም።`,
   `Jusii burtukaanaa haaraa; dhandhama loomii qulqulluu.`],

  [`Dankira bottles`, `ዳንኪራ ጠርሙሶች`, `Dalgee Dankiraa`],
  [`Dankira Sparkling Wine Cocktails Flavor with Peach Vodka (left) and Strawberry Margarita (right).`,
   `ዳንኪራ የሚያንቦጫቡጭ ወይን ኮክቴሎች፤ የፒች ቮድካ (በግራ) እና የእንጆሪ ማርጋሪታ (በቀኝ) ጣዕም።`,
   `Koktelii wayinii bubbuqu Dankiraa; dhandhama Vodkaa Peechii (bitaa) fi Margaritaa Istirooberii (mirga).`],

  [`Chery Wine bottle`, `የቼሪ ወይን ጠርሙስ`, `Dalgee Wayinii Cherii`],
  [`Cherry Wine flavor with Sweet cherry fruit wine.`,
   `የቼሪ ወይን፤ ጣፋጭ የቼሪ ፍራፍሬ ወይን ጣዕም።`,
   `Wayinii cherii; dhandhama wayinii fuduraa cherii mi’aawaa.`],

  [`Axumit bottle`, `አክሱሚት ጠርሙስ`, `Dalgee Aksumiit`],
  [`Axumit Red Wine Ethiopian brand`,
   `የኢትዮጵያ ብራንድ አክሱሚት ቀይ ወይን`,
   `Wayinii diimaa Axumit maqaa daldalaa Itoophiyaa`],
  [`flavor with Dry red wine.`,
   `ደረቅ ቀይ ወይን ጣዕም።`,
   `dhandhama wayinii diimaa gogaa.`],

  [`Awash bottle`, `አዋሽ ጠርሙስ`, `Dalgee Awaash`],
  [`Awash White Wine Ethiopian brand.flavour with White wine dry to medium, light fruit notes typical of Ethiopian white.`,
   `የኢትዮጵያ ብራንድ አዋሽ ነጭ ወይን። ደረቅ እስከ መካከለኛ ነጭ ወይን ጣዕም፣ ለኢትዮጵያ ነጭ ወይን የተለመደ ቀላል የፍራፍሬ ጣዕም።`,
   `Wayinii adii Awaash maqaa daldalaa Itoophiyaa. Dhandhama wayinii adii gogaa hanga giddu galeessaatti, mi’a fuduraa salphaa wayinii adii Itoophiyaaf amala ta’e.`],

  [`Three juice bottles (green, orange, red)`,
   `ሦስት የጭማቂ ጠርሙሶች (አረንጓዴ፣ ብርቱካናማ፣ ቀይ)`,
   `Dalgee Jusii Sadii (magariisa, burtukaana, diimaa)`],
  [`Fresh mixed fruit juices in small glass bottles Green likely apple/kiwi or green vegetable, orange carrot/orange, red berry or beet .`,
   `በትናንሽ የመስታወት ጠርሙሶች ውስጥ ትኩስ የተቀላቀሉ የፍራፍሬ ጭማቂዎች። አረንጓዴው ምናልባት ፖም/ኪዊ ወይም አረንጓዴ አትክልት፣ ብርቱካናማው ካሮት/ብርቱካን፣ ቀዩ ቤሪ ወይም ቀይ ስር።`,
   `Jusiiwwan fuduraa haaraa makaman dalgee gallaa xixiqqoo keessatti. Magariisaan ni dandaa’a apiilii/kiwii ykn kuduraa magariisaa, burtukaanaan kaarootaa/burtukaana, diimaan beerii ykn beet.`],

  [`Guinness Foreign Extra Stout`, `ጊነስ ፎሬን ኤክስትራ ስታውት`, `Guinness Foreign Extra Stout`],
  [`A dark glass bottle of Guinness Foreign Extra Stout with a gold foil-wrapped neck and a yellow/black label. The label features the signature Guinness harp logo and bold white text indicating "Foreign Extra Stout" alongside golden script accents.`,
   `የጊነስ ፎሬን ኤክስትራ ስታውት ጥቁር የመስታወት ጠርሙስ፣ አንገቱ በወርቅ ወረቀት የተጠቀለለና ቢጫ/ጥቁር ምልክት ያለው። ምልክቱ የጊነስን መለያ የበገና ሎጎና "Foreign Extra Stout" የሚል ደማቅ ነጭ ጽሑፍ ከወርቃማ የጽሕፈት ማስዋቢያዎች ጋር ያሳያል።`,
   `Dalgee gallaa gurraacha Guinness Foreign Extra Stout, morma isaa waraqaa warqee marseen fi mallattoo keelloo/gurraacha qabu. Mallattoon mallattoo beekamaa kiraara Guinness fi barreeffama adii cimaa "Foreign Extra Stout" jedhu, miidhagina barreeffamaa warqee waliin agarsiisa.`],

  [`Heineken Beer`, `ሃይኒከን ቢራ`, `Biirra Heineken`],
  [`A classic green glass bottle of Heineken premium quality lager beer standing upright against a white background. It showcases the iconic green and white oval label with a red star in the center and green foil wrapping around the neck.`,
   `በነጭ ጀርባ ላይ ቀጥ ብሎ የቆመ ክላሲክ አረንጓዴ የመስታወት የሃይኒከን ምርጥ ጥራት ላገር ቢራ ጠርሙስ። በመሀል ቀይ ኮከብ ያለው ዝነኛ አረንጓዴና ነጭ ሞላላ ምልክትና አንገቱ ላይ የተጠቀለለ አረንጓዴ የወረቀት ሽፋን ያሳያል።`,
   `Dalgee gallaa magariisaa klaasikii biirra laagarii Heineken qulqullina olaanaa qabu duubaa adii irratti sirriitti dhaabbate. Mallattoo ovaalii magariisaa fi adii beekamaa gidduu urjii diimaa qabu fi waraqaa warqee magariisaa morma marsu agarsiisa.`],

  [`Kegna Beer`, `ኬኛ ቢራ`, `Biirra Kegna`],
  [`A brown glass bottle of Kegna premium lager beer placed on a formally set table next to a wine glass filled with beer. The bottle features a red, white, and gold label with the brand name KEGNA in bold white lettering and decorative wheat motifs.`,
   `በመደበኛ ሁኔታ በተዘጋጀ ጠረጴዛ ላይ፣ በቢራ በተሞላ የወይን ብርጭቆ አጠገብ የተቀመጠ ቡናማ የመስታወት የኬኛ ምርጥ ላገር ቢራ ጠርሙስ። ጠርሙሱ ቀይ፣ ነጭና ወርቃማ ምልክት ያለው ሲሆን የምርት ስሙ KEGNA በደማቅ ነጭ ፊደላትና በጌጥ የስንዴ ምስሎች ተጽፏል።`,
   `Dalgee gallaa bunaa biirra laagarii Kegna qulqullina olaanaa qabu minjaala sirnaan qophaa’e irratti, galaasii wayinii biirraan guutame cinaa kaa’ame. Dalgeen mallattoo diimaa, adii fi warqee qaba, maqaan dhaabbataa KEGNA barreeffama adii cimaa fi suuraalee qamadii miidhagsaniin barreeffame.`],

  [`Meta Beer`, `ሜታ ቢራ`, `Biirra Meta`],
  [`An amber glass bottle of Meta beer covered in condensation droplets, set against a plain background. The bottle has a red and gold neck wrap and a prominent red-and-gold label featuring the brand name in Amharic (ሜታ) and English, along with standard health warning icons near the base.`,
   `በጤዛ ጠብታዎች የተሸፈነ፣ በግልጽ ጀርባ ላይ የተቀመጠ የሜታ ቢራ አምበር ቀለም የመስታወት ጠርሙስ። ጠርሙሱ ቀይና ወርቃማ የአንገት ሽፋንና በአማርኛ (ሜታ) እና በእንግሊዝኛ የምርት ስሙ የተጻፈበት ጎልቶ የሚታይ ቀይና ወርቃማ ምልክት አለው፤ ከታች አቅራቢያ መደበኛ የጤና ማስጠንቀቂያ ምልክቶች አሉ።`,
   `Dalgee gallaa bifa amberii biirra Meta xuxxuqqii bishaaniin uwwifame, duubaa salphaa irratti kaa’ame. Dalgeen morma isaa waraqaa diimaa fi warqee qabu, mallattoo diimaa-warqee ifaa Afaan Amaaraa (ሜታ) fi Ingiliffaan maqaa dhaabbataa agarsiisu qaba, bu’uura isaa bira mallattoowwan akeekkachiisa fayyaa idilee jiru.`],

  [`Walia Beer`, `ዋልያ ቢራ`, `Biirra Walia`],
  [`A single brown glass bottle of Walia Ethiopian quality lager beer standing upright on a white background. It features a blue and gold label decorated with an illustration of Walia ibexes, white Amharic lettering (ዋልያ), and gold Latin branding.`,
   `በነጭ ጀርባ ላይ ቀጥ ብሎ የቆመ አንድ ቡናማ የመስታወት የዋልያ የኢትዮጵያ ጥራት ያለው ላገር ቢራ ጠርሙስ። በዋልያ (አይቤክስ) ምስል የተጌጠ ሰማያዊና ወርቃማ ምልክት፣ ነጭ የአማርኛ ጽሑፍ (ዋልያ) እና ወርቃማ የላቲን ምልክት አለው።`,
   `Dalgee gallaa bunaa tokko biirra laagarii Walia qulqullina Itoophiyaa qabu duubaa adii irratti sirriitti dhaabbate. Mallattoo bulaa fi warqee suuraa Walia (ibeeksii) ni miidhagse, barreeffama Afaan Amaaraa adii (ዋልያ) fi maqaa dhaabbataa Laatiinii warqee qaba.`],

  [`Buckler Beer`, `ባክለር ቢራ`, `Biirra Buckler`],
  [`A single amber glass bottle of Buckler alcohol-free beer against a white background. The bottle features a white and blue neck label indicating "0.0% Alc. Vol." and a main blue, red, and silver label displaying a knight on horseback alongside the "Buckler" and "0.0%" branding.`,
   `በነጭ ጀርባ ላይ የተቀመጠ አንድ አምበር ቀለም የመስታወት የባክለር አልኮል አልባ ቢራ ጠርሙስ። ጠርሙሱ "0.0% Alc. Vol." የሚል ነጭና ሰማያዊ የአንገት ምልክትና ከ"Buckler" እና "0.0%" ምልክቶች ጋር በፈረስ ላይ የተቀመጠ ባላባት የሚያሳይ ዋና ሰማያዊ፣ ቀይና ብር ምልክት አለው።`,
   `Dalgee gallaa bifa amberii tokko biirra alkoolii hin qabne Buckler duubaa adii irratti. Dalgeen mallattoo morma adii fi bulaa "0.0% Alc. Vol." jedhu, fi mallattoo guddaa bulaa, diimaa fi meetii nama fardaan yaabbate "Buckler" fi "0.0%" waliin agarsiisu qaba.`],

  [`Harar Beer`, `ሐረር ቢራ`, `Biirra Harar`],
  [`Harar Beer is an Ethiopian beer brand recognized by its red, white, and golden packaging. The bottle features traditional architectural imagery representing the Harar brand identity.`,
   `ሐረር ቢራ በቀይ፣ ነጭና ወርቃማ ማሸጊያው የሚታወቅ የኢትዮጵያ ቢራ ብራንድ ነው። ጠርሙሱ የሐረርን የምርት መለያ የሚወክል ባህላዊ የሕንጻ ምስል አለው።`,
   `Biirri Harar maqaa daldalaa biirra Itoophiyaa kan marsaa diimaa, adii fi warqeetiin beekamu dha. Dalgeen suuraa ijaarsa aadaa eenyummaa maqaa daldalaa Harar bakka bu’u qaba.`],

  [`Habesha Cold Gold`, `ሀበሻ ኮልድ ጎልድ`, `Habesha Cold Gold`],
  [`Habesha Cold Gold is an Ethiopian beer with elegant blue and golden branding. Its bottle has a premium appearance and is commonly presented chilled for serving.`,
   `ሀበሻ ኮልድ ጎልድ ማራኪ ሰማያዊና ወርቃማ ምልክት ያለው የኢትዮጵያ ቢራ ነው። ጠርሙሱ ምርጥ መልክ ያለው ሲሆን ብዙውን ጊዜ ቀዝቅዞ ይቀርባል።`,
   `Habesha Cold Gold biirra Itoophiyaa mallattoo bulaa fi warqee bareedaa qabu dha. Dalgeen isaa bifa filatamaa qaba, yeroo baay’ee qabbanaa’ee dhiyaata.`],

  [`Dashen Beer`, `ደሽን ቢራ`, `Biirra Dashen`],
  [`Dashen is a popular Ethiopian beer brand. It comes in a brown glass bottle with a red label and distinctive branding. It is presented as a traditional Ethiopian beer product.`,
   `ደሽን ተወዳጅ የኢትዮጵያ ቢራ ብራንድ ነው። በቡናማ የመስታወት ጠርሙስ ቀይ ምልክትና ልዩ የምርት መለያ ይዞ ይመጣል። እንደ ባህላዊ የኢትዮጵያ ቢራ ምርት ይቀርባል።`,
   `Dashen maqaa daldalaa biirra Itoophiyaa jaallatamaa dha. Dalgee gallaa bunaa mallattoo diimaa fi maqaa daldalaa adda ta’een dhufa. Oomishaa biirra Itoophiyaa aadaatti dhiyaata.`],

  [`Bedele Special`, `በደሌ ስፔሻል`, `Bedele Addaa`],
  [`Bedele Special is an Ethiopian beer presented in a brown glass bottle with an attractive blue and golden-yellow label. It is known for its distinctive brand identity and refreshing beer experience.`,
   `በደሌ ስፔሻል በቡናማ የመስታወት ጠርሙስ ውስጥ ማራኪ ሰማያዊና ወርቃማ-ቢጫ ምልክት ይዞ የሚቀርብ የኢትዮጵያ ቢራ ነው። በልዩ የምርት መለያውና በሚያድስ የቢራ ተሞክሮው ይታወቃል።`,
   `Bedele Special biirra Itoophiyaa dalgee gallaa bunaa keessatti mallattoo bulaa fi keelloo-warqee hawwataan dhiyaatu dha. Eenyummaa maqaa daldalaa addaa fi muuxannoo biirra haaromsuun beekama.`],

  // ===== CHICKEN DISHES =====
  [`Full Roasted Chicken Meal`, `ሙሉ የተጠበሰ ዶሮ ምግብ`, `Nyaata Lukkuu Waraabame Guutuu`],
  [`A white serving platter holding a whole golden-brown roasted chicken surrounded by yellow spiced rice, fresh vegetable salad, dinner rolls, and small dipping bowls of savory sauce and dressing.`,
   `ወርቃማ ቡናማ ቀለም ያለው ሙሉ የተጠበሰ ዶሮ በቢጫ ቅመም ሩዝ፣ በትኩስ የአትክልት ሰላጣ፣ በእራት ዳቦዎችና በትናንሽ የወጥና የሶስ ማጥለቂያ ሳህኖች የተከበበበት ነጭ የማቅረቢያ ሳህን።`,
   `Saanii dhiyeessaa adii lukkuu guutuu halluu warqee-bunaa ta’e kan gubame, ruuzii dhandhama qabu keelloo, saalaadaa kuduraa haaraa, daabboo laaqanaa fi qodaa xixiqqoo soosii fi uwwisaa dhandhama qabuun marfame qabu.`],

  [`Mesob Doro Wat Spread`, `የመሶብ ዶሮ ወጥ ማዕድ`, `Doro Wat Mesoob Irratti`],
  [`A traditional Ethiopian meal served inside a woven straw mesob table, featuring a layer of injera topped with Doro Wat chicken drumsticks and whole eggs in a rich red sauce, accompanied by side portions of greens gomen and cottage cheese ayibe.`,
   `በተሸመነ የሳር መሶብ ውስጥ የሚቀርብ ባህላዊ የኢትዮጵያ ምግብ፤ እንጀራ ላይ በበለጸገ ቀይ ወጥ የተቀቀሉ የዶሮ ከታች ጭንና ሙሉ እንቁላሎች ተደርድረው፣ ከጎን የጎመንና የአይብ (አይቤ) ክፍሎች ይታጀባሉ።`,
   `Nyaanni aadaa Itoophiyaa mesoob marga hodhame keessatti dhiyaatu; injeera irratti luka lukkuu Doro Wat fi hanqaaquu guutuu maraqa diimaa gabbataa keessatti kaa’amee, gomaa fi cizii (ayibe) cinaatti waliin dhiyaata.`],

  [`Doro Wat with Whole Hard-Boiled Eggs`, `ዶሮ ወጥ ከሙሉ የተቀቀለ እንቁላል ጋር`, `Doro Wat Hanqaaquu Bilcheeffame Guutuu waliin`],
  [`A top-down view of a white dish filled with simmering Doro Wat, highlighting several whole hard-boiled eggs with scored cuts resting deep within a thick, spiced berbere and onion reduction sauce alongside chicken pieces.`,
   `ከላይ ወደ ታች የሚታይ ነጭ ሳህን በሚንተከተክ ዶሮ ወጥ የተሞላ፤ በዶሮ ቁርጥራጮች ጎን በወፍራም የቅመም በርበሬና ሽንኩርት ወጥ ውስጥ ጠልቀው የተቀመጡ፣ ምልክት የተደረገባቸው በርካታ ሙሉ የተቀቀሉ እንቁላሎችን ያሳያል።`,
   `Mul’ata gubbaa gad kan saanii adii Doro Wat danfaa guutame; hanqaaquu bilcheeffame guutuu hedduu, kutaa mallattoo qabuun, maraqa barbaree fi qullubbii gabbataa dhandhama qabu keessa fi cinaa kutaa lukkuu jiru agarsiisa.`],

  [`Doro Wat Platter with Injera and Sides`, `ዶሮ ወጥ ከእንጀራና ከጎን ምግቦች ጋር`, `Doro Wat Injeeraa fi Nyaata Cinaa waliin`],
  [`A light blue serving dish featuring traditional Doro Wat chicken drumsticks coated in a rich red sauce, accompanied by rolled pieces of injera, hard-boiled egg halves, and side vegetables.`,
   `ባህላዊ የዶሮ ወጥ ከታች ጭኖች በበለጸገ ቀይ ወጥ ተሸፍነው፣ ከተጠቀለሉ የእንጀራ ቁርጥራጮች፣ ከተቀቀሉ የእንቁላል ግማሾችና ከጎን አትክልቶች ጋር የሚቀርብበት ቀላል ሰማያዊ የማቅረቢያ ሳህን።`,
   `Saanii dhiyeessaa bifa bulaa laafaa luka lukkuu Doro Wat aadaa maraqa diimaa gabbataan uwwifame, kutaa injeeraa maramanii, walakkaa hanqaaquu bilcheeffamee fi kuduraa cinaa waliin dhiyeessu.`],

  [`Traditional Doro Wat Bowl`, `ባህላዊ የዶሮ ወጥ ሳህን`, `Qodaa Doro Wat Aadaa`],
  [`A close-up shot of a deep white bowl filled with traditional Ethiopian Doro Wat, showcasing a dark, glossy red-brown spiced sauce simmered with onions, butter, and berbere, surrounding tender chicken and whole hard-boiled eggs.`,
   `በባህላዊ የኢትዮጵያ ዶሮ ወጥ የተሞላ ጥልቅ ነጭ ሳህን የቀረበ የቅርብ ምስል፤ ከሽንኩርት፣ ከቅቤና ከበርበሬ ጋር የተቀቀለ ጥቁር ባለ ብርሃን ቀይ-ቡናማ ቅመም ወጥ ለስላሳ ዶሮንና ሙሉ የተቀቀሉ እንቁላሎችን ከብቦ ያሳያል።`,
   `Suuraa dhiyoo qodaa adii gad fageenya qabu Doro Wat aadaa Itoophiyaatiin guutame; maraqni dhandhama qabu gurraacha ifaa diimaa-bunaa qullubbii, dhadhaa fi barbaree waliin bilcheeffame, lukkuu laafaa fi hanqaaquu bilcheeffame guutuu marsee ni mul’isa.`],

  [`Doro Wat in a Pan`, `ዶሮ ወጥ በድስት`, `Doro Wat Okkotee Keessatti`],
  [`A large cooking pan filled with a rich, spiced chicken stew Doro Wat featuring chicken pieces, hard-boiled eggs cut in half, and a thick red berbere-based sauce, garnished with fresh parsley and served with injera on the side.`,
   `በበለጸገ የቅመም ዶሮ ወጥ የተሞላ ትልቅ የማብሰያ ድስት፤ የዶሮ ቁርጥራጮች፣ ግማሽ የተቆረጡ የተቀቀሉ እንቁላሎችና በበርበሬ የተሠራ ወፍራም ቀይ ወጥ ያለው፣ በትኩስ ፓርስሊ ያጌጠና ከጎን በእንጀራ የሚቀርብ።`,
   `Okkotee kuduraa guddaa Doro Wat maraqa lukkuu dhandhama qabuun guutame; kutaa lukkuu, hanqaaquu bilcheeffame walakkaa ciramee fi maraqa diimaa barbaree irraa hojjetame gabbataa qabu, paarsilii haaraan miidhagfame, injeera cinaa waliin dhiyaata.`],

  // ===== BEEF DISHES =====
  [`Sega Wot`, `ሥጋ ወጥ`, `Sega Wot`],
  [`Sega Wat Ethiopian beef stew prepared with tender chunks of meat and hard-boiled eggs simmered in a rich, deeply spiced, and dark berbere sauce, served in a white bowl with a red-and-white patterned.`,
   `ከለስላሳ የሥጋ ቁርጥራጮችና ከተቀቀሉ እንቁላሎች ጋር በበለጸገ፣ በጥልቀት በተቀመመና ጥቁር የበርበሬ ወጥ ውስጥ የተቀቀለ የኢትዮጵያ የበሬ ሥጋ ወጥ (ሥጋ ወጥ)፣ ቀይና ነጭ ዘርፍ ባለው ነጭ ሳህን ይቀርባል።`,
   `Sega Wat maraqa foon saa’aa Itoophiyaa foon laafaa cirame fi hanqaaquu bilcheeffame maraqa barbaree gabbataa, sirriitti dhandhama qabuu fi gurraacha keessatti bilcheeffame, qodaa adii bifa diimaa-adii qabuun dhiyaata.`],

  [`Ethiopian Kitfo`, `የኢትዮጵያ ክትፎ`, `Kitfoo Itoophiyaa`],
  [`Kitfo is a traditional Ethiopian dish made from finely minced beef, traditionally seasoned with spiced butter (kibe) and mitmita. It is served with ayib (Ethiopian cottage cheese), gomen (cooked greens), and injera.`,
   `ክትፎ በጥሩ ሁኔታ ከተፈጨ የበሬ ሥጋ የሚዘጋጅ፣ በባህላዊ መንገድ በንጥር ቅቤና በሚጥሚጣ የሚቀመም ባህላዊ የኢትዮጵያ ምግብ ነው። ከአይብ (የኢትዮጵያ የጎጆ አይብ)፣ ከጎመን (የበሰለ ቅጠላ ቅጠል) እና ከእንጀራ ጋር ይቀርባል።`,
   `Kitfoo nyaata aadaa Itoophiyaa foon saa’aa sirriitti daakameen hojjetamu, aadaadhaan dhadhaa dhandhama qabuun (kibe) fi mitmitaan dhandhamsiifamu dha. Ayiba (cizii Itoophiyaa), gomaa (kuduraa bilcheeffame) fi injeera waliin dhiyaata.`],

  [`Combo`, `ኮምቦ`, `Kombo`],
  [`Mix of Different Meat products of beef.`,
   `የተለያዩ የበሬ ሥጋ ምርቶች ቅልቅል።`,
   `Makaa oomisha foon saa’aa adda addaa.`],

  [`ቁርጥ`, `ቁርጥ`, `Qurt`],
  [`the only the special one of the Habesha Restuarant. `,
   `የሐበሻ ምግብ ቤት ብቸኛና ልዩ ምግብ።`,
   `Nyaata addaa fi tokkicha mana nyaataa Habeshaa.`],

  // ===== VEGETARIAN =====
  [`Beyaynet`, `በያይነቱ`, `Beyaaynetuu`],
  [`Special one of diffrent product.`,
   `ከተለያዩ ምግቦች የተሰባሰበ ልዩ ምግብ።`,
   `Nyaata addaa oomisha adda addaa irraa walitti qabame.`],

  // ===== BURGERS AND SANDWICH =====
  [`Burguer`, `በርገር`, `Burgarii`],
  [`The Special Burguer with salade and cream with vegetables`,
   `ልዩ በርገር ከሰላጣ፣ ከክሬምና ከአትክልቶች ጋር።`,
   `Burgarii addaa saalaadaa, kiriimii fi kuduraa waliin.`]
];

// The database text may differ from the spreadsheet by stray spaces (double spaces, a trailing space).
// Add a trimmed / single-spaced copy of every English key so both versions match.
const clean = (s) => s.replace(/\s+/g, ' ').trim();

export const adminDishTexts = rows.flatMap((row) =>
  clean(row[0]) === row[0] ? [row] : [row, [clean(row[0]), row[1], row[2]]]
);