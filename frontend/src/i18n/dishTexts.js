// Names and descriptions of ALL dishes: the built-in ones (src/data/fallbackMenu.js)
// and the ones added through the Admin Products page (adminDishTexts.js).
// Each built-in row:  dish id: [Amharic name, Afaan Oromoo name, Amharic description, Afaan Oromoo description]
// The English text of built-in dishes is taken from fallbackMenu.js itself, so it always matches exactly.
// Please let native speakers review these. To correct a sentence, edit it here.
import { MASTER_FALLBACK_MENU } from '../data/fallbackMenu';
import { adminDishTexts } from './adminDishTexts';

const translated = {
  // ===== Breakfast =====
  b1: ["ጨጨብሳ", "Chechebsaa", "በበርበሬና በቅመም ንጥር ቅቤ (ቅቤ) የተጠበሰ የተቆራረጠ ቂጣ፣ ከማር ወይም ከተራ እርጎ ጋር ሞቅ ብሎ ይቀርባል።", "Kitaa cirame barbareen fi dhadhaa qulqulluu dhandhama qabuun (Kibe) kan waraabame, damma ykn rogga qullaa waliin ho’aan dhiyaata."],
  b2: ["ፉል", "Fuulii", "ባቄላ ከቲማቲም፣ ሽንኩርት፣ ነጭ ሽንኩርትና አረንጓዴ ቃሪያ ጋር ቀስ ብሎ ተበስሎ፣ ከትኩስ ሞቅ ያለ ዳቦ ጋር ይቀርባል።", "Baaqelaan timaatimaa, qullubbii, qullubbii adii fi barbaree magariisaa waliin suuta bilcheeffamee, daabboo haaraa ho’aa waliin dhiyaata."],
  b3: ["ቅንጬ", "Kinchee", "የተከካ ስንዴ ለስላሳ ተቀቅሎ በንጹህ ቅመም ቅቤና በቅጠላ ቅጠል ተጠብሷል።", "Qamadiin cabaa laaffisee bilcheeffamee dhadhaa qulqulluu dhandhama qabuu fi biqiltuu urgaa’aan waraabameera."],
  b4: ["ገንፎ", "Genfoo", "ከተቆላ የገብስ ዱቄት የተሠራ ወፍራም ገንፎ፣ በበርበሬና በቀለጠ ቅቤ በተሞላ ጉድጓድ ተሠርቶ ይቀርባል።", "Marqaa gogaa garbuu qolaa irraa hojjetame, boolla barbareen fi dhadhaa baqateen guutame keessatti dhiyaata."],
  b5: ["እንቁላል ፍርፍር በእንጀራ", "Firfir Hanqaaquu Injeeraan", "የተቆራረጠ ትኩስ እንጀራ ጋር ከሽንኩርት፣ ከቲማቲምና ከአረንጓዴ ቃሪያ ጋር የተጠበሰ እንቁላል።", "Hanqaaquun qullubbii, timaatimaa fi barbaree magariisaa waliin kutaa injeera haaraa keessatti waraabame."],
  b6: ["ፍርፍር", "Firfir", "የተቀደደ ትኩስ እንጀራ በቅመም በርበሬ ወጥና በንጹህ ቅቤ ተነክሮ የተሰራ።", "Kutaan injeera haaraa maraqa barbaree hoo’aa fi dhadhaa qulqulluu keessatti jiisamee bilcheeffame."],
  b7: ["ኦምሌት", "Omeleetii", "ለስላሳ ክላሲክ የተጠበሰ የእንቁላል ኦምሌት ከቅጠላ ቅጠል ጋር፣ ከተጠበሰ ዳቦ ጋር ይቀርባል።", "Omeleetii hanqaaquu laafaa kan klaasikii biqiltuu urgaa’aa waliin waraabame, daabboo gubame waliin dhiyaata."],
  b8: ["ልዩ ኦምሌት", "Omeleetii Addaa", "በአይብ፣ በተከተፈ ቃሪያ፣ በሽንኩርት፣ በቲማቲምና በእንጉዳይ የተሞላ ለስላሳ ኦምሌት።", "Omeleetii laafaan cizii, barbaree cirame, qullubbii, timaatimaa fi muushiruumiin guutame."],
  b9: ["ፍሬንች ቶስት", "Tooostii Faransaayii", "በእንቁላል ተነክሮ ወርቃማ ቀለም እስኪይዝ የተጠበሰ ዳቦ ከኦርጋኒክ ማር ወይም ሽሮፕ ጋር።", "Daabboon hanqaaquu keessatti jiisamee halluu warqee ta’utti waraabame damma orgaanikii ykn shiroopii waliin dhiyaata."],
  b10: ["ፓንኬክ", "Paankeekii", "በጣፋጭ ማር የተረጨ የቤት ሠራሽ ለስላሳ ፓንኬኮች ክምር።", "Paankeekiiwwan manatti hojjetaman laafoo kan damma mi’aawaan faalame."],
  b11: ["ዳቦ ከማር ጋር", "Daabboo Damma waliin", "ትኩስ የተጋገረ የእጅ ሙያ ዳቦ ከንጹህ የአካባቢ ማር ጋር።", "Daabboon haaraa kan hojjetaa harkaan bakkame damma naannoo qulqulluu waliin dhiyaata."],
  b12: ["ዳቦ ከጃም ጋር", "Daabboo Jaamii waliin", "ትኩስ የተጋገረ ዳቦ ከጣፋጭ የፍራፍሬ ጃም ጋር።", "Daabboon haaraa bakkame jaamii fuduraa mi’aawaa waliin dhiyaata."],
  b13: ["የእርጎ ቁርስ", "Ciree Roggaa", "ትኩስ ተፈጥሯዊ የእርጎ ሳህን በአካባቢ ማርና በለውዝ የተሸፈነ።", "Saanii rogga uumamaa haaraa damma naannoo fi looziiwwaniin uwwifame."],
  b14: ["የጾም ፉል", "Fuulii Soomaa", "የጾም ዓይነት ባቄላ ከወይራ ዘይት፣ ከቲማቲም፣ ከነጭ ሽንኩርትና ከቃሪያ ጋር ቀስ ብሎ የተበሰለ።", "Baaqelaan akkaataa soomaa zayitii ejersaa, timaatimaa, qullubbii adii fi barbaree waliin suuta bilcheeffame."],
  b15: ["ልዩ ጨጨብሳ", "Chechebsaa Addaa", "በተጠበሰ እንቁላል፣ በማርና በተጨማሪ ቅመም ቅቤ የተሞላ ምርጥ ጨጨብሳ።", "Chechebsaa filatamaan hanqaaquu waraabame, damma fi dhadhaa dhandhama qabuu dabalataan guutame."],
  b16: ["እንቁላል ፍርፍር", "Firfir Hanqaaquu", "በቅመም የተጠበሰ እንቁላል ከተጠበሰ አትክልት ጋር ተቀላቅሎ ከዳቦ ወይም ከእንጀራ ጋር ይቀርባል።", "Hanqaaquun dhandhama qabu kuduraa waraabame waliin makamee daabboo ykn injeera waliin dhiyaata."],
  b17: ["እንቁላል ጥብስ", "Tibsii Hanqaaquu", "ከለስላሳ የበሬ ሥጋ ቁርጥራጭና ከቅመማ ቅመም ጋር የበሰለ እንቁላል።", "Hanqaaquun foon saa’aa laafaa cirama fi dhandhama waliin bilcheeffame."],
  b18: ["ፈታራ ከማር ጋር", "Fatiraa Damma waliin", "ጠንካራ ብዙ ሽፋን ያለው ፓንኬክ ከንጹህ ማር ጋር ሞቅ ብሎ ይቀርባል።", "Paankeekiin shaffaa baay’ee qabu kan qaqqabaa damma qulqulluu waliin ho’aan dhiyaata."],
  b19: ["ፈታራ ከእንቁላል ጋር", "Fatiraa Hanqaaquu waliin", "በእንቁላል የተሞላ ባለ ብዙ ሽፋን ቂጣ እስከ ወርቃማ ቀለም ድረስ የተጋገረ።", "Kitaan shaffaa baay’ee qabu hanqaaquun guutame hanga halluu warqee ta’utti bakkame."],
  b20: ["ልዩ ፉል", "Fuulii Addaa", "በተቀቀለ እንቁላል፣ በፌታ አይብ፣ በቲማቲምና በትኩስ ዳቦ የተሞላ የባቄላ ወጥ።", "Maraqni baaqelaa hanqaaquu bilcheeffame, cizii feetaa, timaatimaa fi daabboo haaraan guutame."],
  b21: ["ቶስት ከእንቁላል ጋር", "Tooostii Hanqaaquu waliin", "ክላሲክ የተጠበሰ የተከተፈ ዳቦ በትዕዛዝ ከሚበስሉ ሁለት እንቁላሎች ጋር።", "Daabboon cirame gubame kan klaasikii hanqaaquu lama akka ajajametti bilcheeffame waliin dhiyaata."],
  b22: ["የአይብ ኦምሌት", "Omeleetii Cizii", "በቀለጠ የኢትዮጵያ የእጅ ሥራ አይብ የተሞላ ኦምሌት።", "Omeleetii cizii harkaan hojjetame Itoophiyaa kan baqateen guutame."],
  b23: ["የአትክልት ኦምሌት", "Omeleetii Kuduraa", "በደወል በርበሬ፣ በስፒናችና በሽንኩርት የተሞላ ጤናማ ኦምሌት።", "Omeleetii fayyaa barbaree bel, ispiinaachii fi qullubbiin guutame."],
  b24: ["የቁርስ ኮምቦ", "Kombo Ciree", "ቅንጬ፣ ጨጨብሳና እንቁላል ፍርፍር የያዘ ሰሃን።", "Sahaanii Kinchee, Chechebsaa fi Firfir Hanqaaquu of keessaa qabu."],
  b25: ["ኮንቲኔንታል ቁርስ", "Ciree Kontineentaalaa", "እንቁላል፣ ቋሊማ፣ ቶስት፣ ጃምና ትኩስ ጭማቂ የያዘ ሙሉ የቁርስ ሰሃን።", "Sahaanii ciree guutuu hanqaaquu, soosejii, tooostii, jaamii fi jusii haaraa qabu."],

  // ===== Beef dishes =====
  beef1: ["ክትፎ", "Kitfoo", "የተፈጨ ምርጥ የበሬ ሥጋ በሚጥሚጣና በንጹህ የቅጠላ ቅጠል ቅቤ (ንጥር ቅቤ) የተቀመመ። ጥሬ፣ ለስለስ ያለ ወይም የበሰለ ሆኖ ይቀርባል።", "Foon saa’aa filatamaa daakame mitmitaa fi dhadhaa qulqulluu biqiltuun dhandhamsiifame (Niter Kibe). Kan hin bilcheeffamne, xiqqoo bilcheeffame ykn guutummaatti bilcheeffamee dhiyaata."],
  beef2: ["ዝልዝል ጥብስ", "Zilzil Tibsii", "የተለወሰ ለስላሳ የበሬ ሥጋ ቁርጥራጭ ከሽንኩርት፣ ከአረንጓዴ ቃሪያና ከነጭ ሽንኩርት ጋር በሚንተከተክ ትኩስ ምጣድ ላይ የተጠበሰ።", "Foon saa’aa laafaa cirama dhandhamsiifame qullubbii, barbaree magariisaa fi qullubbii adii waliin okkotee ho’aa keessatti waraabame."],
  beef3: ["ደረቆ ጥብስ", "Dereko Tibsii", "በምጣድ የተጠበሰ ደረቅ የበሬ ሥጋ ኩቦች ከቃሪያና ከቅጠላ ቅጠል ጋር።", "Kuubii foon saa’aa gogaa okkotee keessatti qaqqabsifame barbaree fi biqiltuu urgaa’aa waliin gubame."],
  beef4: ["ጎረድ ጎረድ", "Gored Gored", "ስብ የሌለው ጥሬ የበሬ ሥጋ ኩቦች በአዋዜና በሞቀ የቅጠላ ቅጠል ቅቤ የተለወሱ።", "Kuubii foon saa’aa hin bilcheeffamne cooma hin qabne awaazee fi dhadhaa biqiltuu ho’aan walitti makame."],

  // ===== Chicken dishes =====
  chk1: ["ዶሮ ወጥ (ልዩ)", "Doro Wat (Addaa)", "በበርበሬ ቅመም፣ በሽንኩርትና በነጭ ሽንኩርት ቀስ ብሎ የተቀቀለ ዶሮ፣ ከጠንካራ የተቀቀለ እንቁላል ጋር ይቀርባል።", "Lukkuun barbaree, qullubbii fi qullubbii adii waliin suuta bilcheeffame, hanqaaquu jabaatti bilcheeffame waliin dhiyaata."],
  chk2: ["የዶሮ ጥብስ", "Tibsii Lukkuu", "የተከተፈ ለስላሳ የዶሮ ጡት ከነጭ ሽንኩርት፣ ሽንኩርት፣ ቃሪያና ሮዝመሪ ጋር የተጠበሰ።", "Qomaan lukkuu laafaan cirame qullubbii adii, qullubbii, barbaree fi rooziimarii waliin waraabame."],
  chk3: ["የዶሮ ካትሌት", "Kaatileetii Lukkuu", "በዳቦ ፍርፋሪ የተለበሰ የዶሮ ካትሌት ወርቃማ እስኪሆን የተጠበሰ፣ ከተቀመመ ጥብስ ድንች ጋር ይቀርባል።", "Kaatileetii lukkuu cabbii daabboon uwwifame hanga halluu warqee ta’utti waraabame, firii dhandhama qabu waliin dhiyaata."],

  // ===== Desserts =====
  des1: ["የባቅላቫ ቁራጭ", "Kutaa Baaqlaavaa", "በፊሎ ሊጥ ንብርብሮች የተሠራ፣ በተከተፈ ለውዝና ማር የተሞላ ሀብታም ጣፋጭ ኬክ።", "Mi’aa qixxee fiiloo sadarkaa sadarkaan hojjetame looziiwwan cirame fi dammaan guutame."],
  des2: ["ቸኮሌት ላቫ ኬክ", "Keekii Chokoleetii Laavaa", "ሞቅ ያለ ቸኮሌት ኬክ ከውስጡ በሚቀልጥ ለስላሳ ቸኮሌት።", "Keekii chokoleetii ho’aa gidduu isaa chokoleetii baqatee laaffaan guutame."],
  des3: ["የፍራፍሬ ሰላጣ ከአይስክሬም ጋር", "Saalaadaa Fuduraa Aayisiikiriimii waliin", "ትኩስ ወቅታዊ የሞቃት አካባቢ ፍራፍሬዎች ከአንድ ማንኪያ ቫኒላ አይስክሬም ጋር።", "Fuduraan haaraa yeroo isaa kan naannoo ho’aa aayisiikiriimii vaaniilaa waliin dhiyaata."],

  // ===== Hot drinks =====
  hot1: ["የኢትዮጵያ ማኪያቶ", "Makiyaatoo Itoophiyaa", "ባለ ንብርብር ጥቁር ኤስፕሬሶ በተነፋ የወተት አረፋ የተሸፈነ።", "Espiresoo gurraacha sadarkaa sadarkaan aannan ho’aa bifa fuufaan uwwifame."],
  hot2: ["ባህላዊ ኦርጋኒክ ቡና", "Buna Orgaanikii Aadaa", "ትኩስ የተቆላ ኦርጋኒክ የጀበና ቡና በፍም ላይ የተፈላ።", "Buna jebenaa orgaanikii haaraan qolame cirrachaa irratti danfise."],
  hot3: ["ቅመም ጥቁር ሻይ", "Shaayii Gurraacha Dhandhama Qabu", "ጥቁር ሻይ ከቀረፋ፣ ከቅርንፉድና ከዝንጅብል ጋር የተፈላ።", "Shaayiin gurraachi qarafaa, qaranfuda fi jinjibila waliin danfise."],

  // ===== Cold drinks =====
  cold1: ["አምቦ ማዕድን ውሃ", "Bishaan Albuudaa Amboo", "በተፈጥሮ ጋዝ ያለው የኢትዮጵያ ማዕድን ውሃ።", "Bishaan albuudaa Itoophiyaa uumamaan gaazii qabu."],
  cold2: ["ትኩስ የማንጎ አቮካዶ ጭማቂ", "Jusii Mangoo fi Avokaadoo Haaraa", "ባለ ንብርብር ትኩስ ወፍራም የማንጎና ለስላሳ የአቮካዶ ጭማቂ።", "Jusii mangoo haaraa gogaa fi avokaadoo kiriimii sadarkaa sadarkaan."],
  cold3: ["ለስላሳ መጠጦች (ኮክ/ስፕራይት)", "Dhugaatii Laafaa (Coke/Sprite)", "የቀዘቀዘ በጠርሙስ የታሸገ ለስላሳ መጠጥ።", "Dhugaatii laafaa qabbanaa’aa dalgee keessa kaa’ame."],

  // ===== Vegetarian =====
  veg1: ["የጾም በያይነቱ", "Beyaaynetuu Soomaa", "የተከካ ቢጫ አተር፣ የምስር ወጥ፣ ጎመንና ስፒናች በእንጀራ ላይ የሚቀርብ የተቀላቀለ ሰሃን።", "Sahaanii makaa atara keelloo caccabaa, maraqa misiraa, gomaa fi ispiinaachii injeera irratti dhiyaatu."],
  veg2: ["ሽሮ ጣጋሚኖ", "Shiroo Tagaamino", "የሽምብራ ዱቄት ከነጭ ሽንኩርትና ከበርበሬ ጋር ተበስሎ በሸክላ ድስት እየፈላ የሚቀርብ።", "Daakuun shumburaa qullubbii adii fi barbaree waliin bilcheeffame okkotee suphaa keessatti danfaa dhiyaata."],
  veg3: ["ምስር ወጥ", "Misir Wat (Maraqa Misira)", "ቀይ ምስር በበርበሬ ወጥ ቀስ ብሎ የተበሰለ።", "Misira diimaan maraqa barbaree keessatti suuta bilcheeffame."],

  // ===== Fishes =====
  fish1: ["አሳ ጥብስ (የተጠበሰ ጥርት ያለ አሳ)", "Asa Tibs (Qurxummii Zayitiin Bilcheeffame)", "በዘይት የተጠበሰ የተቀመመ የአሳ ፊሌ ከቅመም ማጥለቂያ ጋር።", "Fiilee qurxummii dhandhamsiifame zayitii baay’ee keessatti waraabame soosii hoo’aa waliin dhiyaata."],
  fish2: ["አሳ ዱለት", "Asa Dulet", "በደንብ የተፈጨ የተጠበሰ አሳ ከሽንኩርት፣ ከቃሪያና ከቅጠላ ቅጠል ጋር የተጠበሰ።", "Qurxummiin waraabame sirriitti daakame qullubbii, barbaree fi biqiltuu urgaa’aa waliin waraabame."],
  fish3: ["የአሳ ካትሌት ከሎሚ ጋር", "Kaatileetii Qurxummii Loomii waliin", "በምጣድ የተጠበሰ የቲላፒያ ፊሌ ከሎሚ ጭማቂና ከሩዝ ጋር።", "Fiilee tilaapiyaa okkotee keessatti waraabame jusii loomii fi ruuzii waliin dhiyaata."],

  // ===== Pizza =====
  piz1: ["ጥብስ ጎርሜ ፒዛ", "Piizaa Gormeetii Tibsii", "ጥርት ያለ ፒዛ በተቀመመ የበሬ ጥብስ፣ በሞዛሬላና በቃሪያ የተሸፈነ።", "Piizaan qaqqabaan tibsii foon saa’aa dhandhamsiifame, moozaarellaa fi barbareen uwwifame."],
  piz2: ["የአትክልት ፒዛ", "Piizaa Biqiltootaa", "በቲማቲም፣ በደወል በርበሬ፣ በወይራ፣ በእንጉዳይና በአይብ የተሸፈነ።", "Timaatimaa, barbaree bel, ejersa, muushiruumii fi cizii irratti kaa’ame."],
  piz3: ["ክላሲክ ማርጋሪታ ፒዛ", "Piizaa Maargariitaa Klaasikii", "ክላሲክ የቲማቲም ሶስ፣ የሞዛሬላ አይብና ትኩስ ባሲል።", "Soosii timaatimaa klaasikii, cizii moozaarellaa fi baasilii haaraa."],

  // ===== Burgers and sandwich =====
  brg1: ["የቤት ልዩ የበሬ ሥጋ በርገር", "Burgarii Foon Saa’aa Addaa Manaa", "የተጠበሰ የበሬ ሥጋ ፓቲ በአይብ፣ በሰላጣ፣ በቲማቲምና በልዩ ሶስ የተሸፈነ።", "Paatii foon saa’aa gubame cizii, saalaadaa, timaatimaa fi soosii dhokataan uwwifame."],
  brg2: ["ክለብ ሳንድዊች ከጥብስ ድንች ጋር", "Saanduwiichii Kilaabii Firii waliin", "በእንቁላል፣ በአትክልትና በተቀመመ ዶሮ የተሞላ ባለ ሦስት ንብርብር ሳንድዊች።", "Saanduwiichii sadarkaa sadii hanqaaquu, kuduraa fi lukkuu dhandhamsiifameen guutame."],
  brg3: ["ቅመም ጥብስ ሳንድዊች", "Saanduwiichii Tibsii Hoo’aa", "በሞቀ ቅመም የበሬ ጥብስ የተሞላ የባጌት ዳቦ።", "Daabboon baagetii tibsii foon saa’aa hoo’aa dhandhama qabuun guutame."],

  // ===== Pasta & rice =====
  pasta1: ["ፓስታ ቦሎኛ (የተፈጨ ሥጋ)", "Paastaa Boloonyaa (Foon Daakame)", "ስፓጌቲ ከጣፋጭ ቅመም የቲማቲምና የተፈጨ የበሬ ሥጋ ሶስ ጋር።", "Ispaagetiin soosii timaatimaa fi foon saa’aa daakame dhandhama qabu waliin dhiyaata."],
  pasta2: ["ቅመም አትክልት ሩዝ", "Ruuzii Kuduraa Dhandhama Qabu", "ጣዕም ያለው የተነፋ ሩዝ ከትኩስ የአትክልት ስፍራ አትክልቶች ጋር የተቀላቀለ።", "Ruuzii dhandhama qabu kan gara dhiphaa bilcheeffame kuduraa haaraa dhaabaa waliin makame."],
  pasta3: ["ፓስታ አልጫ", "Paastaa Alichaa", "በለስላሳ የእርድ አትክልት ሶስ የተጠበሰ ፓስታ።", "Paastaan soosii kuduraa turmarikii laafaa keessatti waraabame."],

  // ===== Traditional drinks =====
  trad1: ["ምርጥ ጠጅ (የማር ወይን)", "Daadhii Filatamaa (Tej)", "ከንጹህ ማርና ከጌሾ ቅጠል የተሠራ ባህላዊ የተፈላ መጠጥ።", "Dhugaatii aadaa damma qulqulluu fi baala geeshoo irraa dhiphate."],
  trad2: ["ባህላዊ ጠላ", "Farsoo Aadaa", "ከእህልና ከጌሾ በቤት የተጠመቀ ባህላዊ ቢራ።", "Farsoon aadaa manatti baay’ee bilcheeffame midhaan fi geeshoo irraa hojjetame."],
  trad3: ["ጣፋጭ ከሪቦ", "Keriboo Mi’aawaa", "አልኮል የሌለው ባህላዊ የተፈላ የእህል መጠጥ።", "Dhugaatii aadaa midhaan dhiphate alkoolii hin qabne."]
};

// Rows for the built-in dishes: [English, Amharic, Afaan Oromoo]
const builtInDishTexts = MASTER_FALLBACK_MENU.flatMap((dish) => {
  const t = translated[dish._id];
  if (!t) return [];

  const rows = [];
  if (dish.name) rows.push([dish.name, t[0], t[1]]);

  if (dish.description) {
    rows.push([dish.description, t[2], t[3]]);
  } else if (typeof console !== 'undefined') {
    // If you see this, the fallbackMenu.js being imported has no "description" field.
    console.warn(`[dishTexts] "${dish._id}" has no description in fallbackMenu.js, so it cannot be translated.`);
  }
  return rows;
});

// [English, Amharic, Afaan Oromoo] rows for the page translator:
// built-in dishes + dishes added through the Admin Products page.
export const dishTexts = [...builtInDishTexts, ...adminDishTexts];
