// 教材データ（中南米スペイン語）
// t: タイトル / sc: 場面 / L: 会話 [話者, スペイン語, 日本語] / W: 単語 [見出し, 意味, 例文の行番号, メモ] / K: 瞬間スペイン語に使う行
window.SCENES = [
{t:"はじめまして", sc:"旅先で同年代の人と知り合う", L:[
 ["A","Hola, me llamo Ana. ¿Cómo te llamas?","こんにちは、私はアナ。あなたの名前は？"],
 ["B","Hola, Ana. Me llamo Yutaro. Mucho gusto.","やあ、アナ。僕はユウタロウ。はじめまして。"],
 ["A","Mucho gusto. ¿De dónde eres?","はじめまして。どこの出身？"],
 ["B","Soy de Japón. ¿Y tú?","日本出身だよ。君は？"],
 ["A","Soy de México. Bienvenido.","私はメキシコ出身。ようこそ。"]],
 W:[["me llamo","私の名前は〜",1,"llamarse（〜という名前だ）"],["¿de dónde?","どこから・どこの",2],["soy","私は〜です",3,"ser（〜である）の「私」の形"]], K:[1,3]},

{t:"元気？", sc:"知り合いと朝あいさつする", L:[
 ["A","¡Buenos días! ¿Cómo estás?","おはよう！元気？"],
 ["B","Muy bien, gracias. ¿Y tú?","すごく元気だよ、ありがとう。君は？"],
 ["A","Más o menos. Estoy un poco cansada.","まあまあかな。ちょっと疲れてる。"],
 ["B","¿Por qué?","どうして？"],
 ["A","Porque trabajo mucho.","たくさん働いてるから。"]],
 W:[["estoy","私は（今）〜な状態だ",2,"estar：一時的な状態に使う"],["cansado / cansada","疲れた",2,"女性が自分のことなら cansada"],["porque","なぜなら・〜だから",4,"¿por qué?（なぜ？）と発音は似ている"]], K:[1,2]},

{t:"聞き返す", sc:"聞き取れなかったときの切り抜け方", L:[
 ["A","¿Quieres ir al mercado mañana?","明日、市場に行かない？"],
 ["B","Perdón, no entiendo. ¿Puedes repetir, por favor?","ごめん、わからない。もう一回言ってくれる？"],
 ["A","Claro. ¿Quieres ir al mercado mañana?","もちろん。明日、市場に行かない？"],
 ["B","Más despacio, por favor.","もっとゆっくりお願い。"],
 ["A","¿Quieres... ir... al mercado?","市場に…行きたい…？"],
 ["B","¡Ah, sí! Quiero ir.","ああ、うん！行きたい。"]],
 W:[["no entiendo","わかりません",1,"entender（理解する）"],["repetir","繰り返す",1],["despacio","ゆっくり",3]], K:[1,3]},

{t:"カフェで注文", sc:"カフェのカウンターで", L:[
 ["A","Buenas tardes. ¿Qué va a pedir?","こんにちは。何になさいますか？"],
 ["B","Quiero un café con leche, por favor.","カフェラテをお願いします。"],
 ["A","¿Grande o pequeño?","大きいのと小さいの、どちらにしますか？"],
 ["B","Pequeño, por favor. ¿Cuánto es?","小さいのでお願いします。いくらですか？"],
 ["A","Son cuarenta pesos.","40ペソです。"]],
 W:[["quiero","〜が欲しい・〜したい",1,"querer の「私」の形"],["¿cuánto es?","いくらですか？",3],["pequeño","小さい",3,"大きいは grande"]], K:[1,3]},

{t:"お会計", sc:"レストランで支払う", L:[
 ["A","¿Me trae la cuenta, por favor?","お会計をお願いできますか？"],
 ["B","Sí, aquí tiene. Son trescientos pesos.","はい、どうぞ。300ペソです。"],
 ["A","¿Puedo pagar con tarjeta?","カードで払えますか？"],
 ["B","Lo siento, solo efectivo.","すみません、現金のみです。"],
 ["A","Está bien. Aquí tiene.","大丈夫です。はい、どうぞ。"]],
 W:[["la cuenta","お会計・伝票",0],["puedo","私は〜できる",2,"¿Puedo...? で「〜してもいいですか？」"],["efectivo","現金",3]], K:[0,2]},

{t:"道を聞く", sc:"駅の近くで道をたずねる", L:[
 ["A","Disculpe, ¿dónde está la estación?","すみません、駅はどこですか？"],
 ["B","Está cerca. Siga derecho dos cuadras.","近いですよ。2ブロックまっすぐ行ってください。"],
 ["A","¿Y después?","それから？"],
 ["B","Después, a la derecha.","そのあと、右です。"],
 ["A","Muchas gracias.","ありがとうございます。"],
 ["B","De nada.","どういたしまして。"]],
 W:[["¿dónde está...?","〜はどこですか？",0],["cerca","近い・近くに",1,"遠いは lejos"],["derecha","右",3,"左は izquierda。derecho は「まっすぐ」"]], K:[0,3]},

{t:"服を買う", sc:"洋服店で", L:[
 ["A","¿Tienen esta camisa en talla mediana?","このシャツのMサイズはありますか？"],
 ["B","Sí, aquí está.","はい、こちらです。"],
 ["A","¿Me la puedo probar?","試着してもいいですか？"],
 ["B","Claro, el probador está allá.","もちろん、試着室はあちらです。"],
 ["A","Me queda bien, pero es un poco cara.","サイズはいいけど、ちょっと高いですね。"]],
 W:[["tienen","（お店に）ありますか・持っている",0,"tener の「あなたたち」の形"],["probar","試す",2,"probarse で「試着する」"],["caro / cara","（値段が）高い",4,"安いは barato"]], K:[0,2]},

{t:"何時？", sc:"お店の営業時間を聞く", L:[
 ["A","Disculpe, ¿qué hora es?","すみません、今何時ですか？"],
 ["B","Son las ocho y media.","8時半です。"],
 ["A","¿A qué hora abre el museo?","博物館は何時に開きますか？"],
 ["B","Abre a las nueve y cierra a las cinco.","9時に開いて、5時に閉まります。"],
 ["A","Entonces, es muy temprano.","じゃあ、まだ早すぎますね。"]],
 W:[["¿qué hora es?","今何時ですか？",0],["abrir","開く・開ける",2,"閉まるは cerrar"],["temprano","早い・早く",4,"遅いは tarde"]], K:[0,2]},

{t:"好き？", sc:"食べ物の好みを話す", L:[
 ["A","¿Te gusta la comida mexicana?","メキシコ料理は好き？"],
 ["B","¡Sí, me encanta! Me gustan mucho los tacos.","うん、大好き！タコスがすごく好き。"],
 ["A","¿Y el picante?","辛いのは？"],
 ["B","Un poco, sí. Pero no mucho.","少しならね。でも、たくさんはダメ。"],
 ["A","Entonces, sin chile para ti.","じゃあ、あなたのはチリ抜きね。"]],
 W:[["me gusta","〜が好き",0,"好きな物が複数なら me gustan"],["me encanta","〜が大好き",1],["picante","辛い（もの）",2]], K:[0,1]},

{t:"家族", sc:"家族について話す", L:[
 ["A","¿Tienes hermanos?","兄弟はいる？"],
 ["B","Sí, tengo una hermana mayor.","うん、姉が一人いるよ。"],
 ["A","¿Estás casado?","結婚してる？"],
 ["B","Sí, mi esposa está aquí conmigo.","うん、妻もここに一緒に来てるんだ。"],
 ["A","¡Qué bien!","いいね！"]],
 W:[["tengo","私は〜を持っている・〜がいる",1,"tener の「私」の形"],["hermano / hermana","兄弟／姉妹",0,"mayor（年上）, menor（年下）"],["esposa","妻",3,"夫は esposo"]], K:[0,3]},

{t:"仕事", sc:"仕事について聞かれる", L:[
 ["A","¿A qué te dedicas?","仕事は何をしてるの？"],
 ["B","Soy ingeniero de software.","ソフトウェアエンジニアだよ。"],
 ["A","¡Qué interesante! ¿Dónde trabajas?","面白いね！どこで働いてるの？"],
 ["B","Ahora no trabajo. Estoy viajando.","今は働いてないんだ。旅行中だよ。"]],
 W:[["¿a qué te dedicas?","仕事は何をしていますか？",0],["trabajar","働く",2,"trabajo（私は働く／仕事）"],["ahora","今",3]], K:[0,3]},

{t:"週末の予定", sc:"友だちと予定を話す", L:[
 ["A","¿Qué vas a hacer este fin de semana?","今週末は何するの？"],
 ["B","Voy a ir a la playa con mi esposa.","妻とビーチに行くつもり。"],
 ["A","¡Qué bien! ¿A qué playa?","いいね！どのビーチ？"],
 ["B","Todavía no sé. ¿Me recomiendas una?","まだわからない。おすすめある？"]],
 W:[["voy a + 動詞","〜するつもり",1,"ir a + 動詞の原形で近い未来"],["fin de semana","週末",0],["todavía no","まだ〜ない",3]], K:[0,1]},

{t:"レストランで", sc:"席に案内してもらう", L:[
 ["A","Buenas noches. Una mesa para dos, por favor.","こんばんは。2人です。"],
 ["B","Por aquí, por favor. Aquí está el menú.","こちらへどうぞ。メニューです。"],
 ["A","¿Qué me recomienda?","おすすめは何ですか？"],
 ["B","Las enchiladas son muy buenas.","エンチラーダがとてもおいしいですよ。"],
 ["A","Perfecto, entonces dos enchiladas.","いいですね、じゃあエンチラーダを2つ。"]],
 W:[["mesa","テーブル・席",0],["para","〜のための・〜人用",0],["recomendar","すすめる",2]], K:[0,2]},

{t:"ホテル", sc:"ホテルのチェックイン", L:[
 ["A","Buenas tardes. Tengo una reservación.","こんにちは。予約しています。"],
 ["B","¿A nombre de quién?","お名前は？"],
 ["A","A nombre de Yutaro.","ユウタロウです。"],
 ["B","Muy bien. Aquí tiene la llave. Es la habitación doce.","かしこまりました。こちらが鍵です。12号室です。"],
 ["A","¿A qué hora es el desayuno?","朝食は何時ですか？"],
 ["B","De siete a diez.","7時から10時です。"]],
 W:[["reservación","予約",0,"スペインでは reserva"],["llave","鍵",3],["desayuno","朝食",4]], K:[0,4]},

{t:"体調が悪い", sc:"薬局を探す", L:[
 ["A","¿Estás bien?","大丈夫？"],
 ["B","No mucho. Me duele la cabeza.","あまり。頭が痛いんだ。"],
 ["A","¿Quieres algo para el dolor?","痛み止めいる？"],
 ["B","Sí. ¿Hay una farmacia por aquí?","うん。この辺に薬局ある？"],
 ["A","Sí, hay una en la esquina.","うん、角に一つあるよ。"]],
 W:[["me duele","〜が痛い",1,"痛い所が複数なら me duelen"],["hay","〜がある・いる",3,"存在を言う万能の言葉"],["farmacia","薬局",3]], K:[1,3]},

{t:"天気", sc:"天気の話をする", L:[
 ["A","¡Hace mucho calor hoy!","今日はすごく暑いね！"],
 ["B","Sí, pero mañana va a llover.","うん、でも明日は雨が降るらしいよ。"],
 ["A","¿En serio? Necesito un paraguas.","本当？傘がいるな。"],
 ["B","Y va a hacer frío en la noche.","それに夜は寒くなるって。"]],
 W:[["hace calor","暑い",0,"寒いは hace frío"],["llover","雨が降る",1],["hoy","今日",0,"明日は mañana"]], K:[0,1]},

{t:"バスに乗る", sc:"バス停で", L:[
 ["A","Disculpe, ¿este autobús va al aeropuerto?","すみません、このバスは空港に行きますか？"],
 ["B","No, tiene que tomar el número cinco.","いいえ、5番に乗らないといけません。"],
 ["A","¿Cuánto cuesta el boleto?","切符はいくらですか？"],
 ["B","Doce pesos.","12ペソです。"],
 ["A","¿Y cuánto tiempo tarda?","どれくらい時間がかかりますか？"],
 ["B","Más o menos cuarenta minutos.","だいたい40分です。"]],
 W:[["va a + 場所","〜に行く",0,"ir（行く）の「彼・それ」の形"],["tener que + 動詞","〜しなければならない",1],["¿cuánto cuesta?","いくらですか？",2]], K:[0,2]},

{t:"誘う", sc:"仕事の後に飲みに誘う", L:[
 ["A","¿Quieres tomar algo después?","後で何か飲まない？"],
 ["B","¡Sí, claro! ¿A qué hora?","うん、もちろん！何時に？"],
 ["A","¿Nos vemos a las ocho en el centro?","8時に中心街で会おうか？"],
 ["B","Perfecto. Nos vemos.","いいね。じゃあまた。"]],
 W:[["¿quieres + 動詞?","〜しない？・〜したい？",0],["tomar","飲む・（乗り物に）乗る・取る",0],["nos vemos","会おう・またね",2]], K:[0,2]},

{t:"昨日なにした？", sc:"昨日のことを話す", L:[
 ["A","¿Qué hiciste ayer?","昨日は何したの？"],
 ["B","Fui al museo de antropología.","人類学博物館に行ったよ。"],
 ["A","¿Te gustó?","気に入った？"],
 ["B","Sí, mucho. Y después comí tacos al pastor.","うん、すごく。そのあとタコス・アル・パストールを食べた。"]],
 W:[["ayer","昨日",0],["fui","私は行った",1,"ir の過去形。「私は〜だった」の意味にもなる"],["comí","私は食べた",3,"comer（食べる）の過去形"]], K:[0,1]},

{t:"お願いする", sc:"写真を撮ってもらう", L:[
 ["A","Disculpe, ¿me puede ayudar?","すみません、ちょっと手伝ってもらえますか？"],
 ["B","Sí, dígame.","はい、どうぞ。"],
 ["A","¿Nos puede tomar una foto?","私たちの写真を撮ってもらえますか？"],
 ["B","Claro. Uno, dos, tres... ¡Listo!","もちろん。1、2、3…できました！"],
 ["A","¡Muchas gracias!","ありがとうございます！"]],
 W:[["¿me puede + 動詞?","〜してもらえますか？",0,"丁寧な頼み方。友だちには ¿me puedes...?"],["ayudar","手伝う・助ける",0],["listo","準備できた・できた",3]], K:[0,2]},

{t:"言葉を聞く", sc:"知らない単語を教えてもらう", L:[
 ["A","¿Qué significa \"chido\"?","「チド」ってどういう意味？"],
 ["B","Significa \"bueno\" o \"bonito\". Es muy mexicano.","「いい」とか「素敵」って意味。すごくメキシコっぽい言葉だよ。"],
 ["A","¿Y cómo se dice \"kawaii\" en español?","じゃあ「かわいい」はスペイン語で何て言うの？"],
 ["B","Se dice \"lindo\" o \"bonito\".","「リンド」か「ボニート」だね。"]],
 W:[["¿qué significa...?","〜はどういう意味？",0],["¿cómo se dice...?","〜は何と言いますか？",2],["bonito / lindo","きれい・かわいい・素敵",3]], K:[0,2]},

{t:"スーパーで", sc:"スーパーで売り場を聞く", L:[
 ["A","Disculpe, ¿dónde están los huevos?","すみません、卵はどこですか？"],
 ["B","En el pasillo tres, al lado de la leche.","3番通路の、牛乳の隣です。"],
 ["A","Gracias. ¿Y el agua?","ありがとう。水は？"],
 ["B","Al fondo.","奥です。"],
 ["A","Ah, y necesito una bolsa, por favor.","あ、それと袋をお願いします。"]],
 W:[["huevo","卵",0],["al lado de","〜の隣に",1],["necesito","私は〜が必要だ",4,"necesitar（必要とする）"]], K:[0,4]},

{t:"気持ち", sc:"心配している友だちを励ます", L:[
 ["A","Estoy un poco preocupado por la entrevista.","面接のことでちょっと不安なんだ。"],
 ["B","No te preocupes. Vas a estar bien.","心配しないで。きっと大丈夫だよ。"],
 ["A","Gracias. Me siento mejor.","ありがとう。気が楽になった。"],
 ["B","Tranquilo. ¡Tú puedes!","落ち着いて。君ならできる！"]],
 W:[["preocupado","心配している",0],["no te preocupes","心配しないで",1],["mejor","より良い",2,"me siento mejor：気分が良くなった"]], K:[0,1]},

{t:"毎日の習慣", sc:"一日の過ごし方を話す", L:[
 ["A","¿A qué hora te levantas?","何時に起きるの？"],
 ["B","Todos los días me levanto a las seis.","毎日6時に起きるよ。"],
 ["A","¡Qué temprano! ¿Siempre?","早いね！いつも？"],
 ["B","Casi siempre. A veces duermo hasta las ocho.","ほぼいつもかな。たまに8時まで寝てる。"]],
 W:[["todos los días","毎日",1],["siempre","いつも",2],["a veces","ときどき",3]], K:[0,1]},

{t:"連絡先", sc:"連絡先を交換する", L:[
 ["A","¿Me das tu número?","電話番号を教えてくれる？"],
 ["B","Claro. ¿Tienes WhatsApp?","もちろん。WhatsAppある？"],
 ["A","Sí. Te escribo luego.","うん。あとでメッセージ送るね。"],
 ["B","Va, perfecto.","オッケー、いいね。"]],
 W:[["número","番号",0],["escribir","書く・メッセージを送る",2,"te escribo：君に書く（送る）"],["luego","あとで",2]], K:[0,2]},

{t:"遅刻を謝る", sc:"待ち合わせに遅れる", L:[
 ["A","¡Perdón por llegar tarde!","遅れてごめん！"],
 ["B","No pasa nada. ¿Qué pasó?","大丈夫だよ。どうしたの？"],
 ["A","Había mucho tráfico.","すごく渋滞してたんだ。"],
 ["B","Sí, a esta hora siempre hay tráfico.","うん、この時間はいつも渋滞してるよね。"]],
 W:[["perdón por...","〜してごめん",0],["llegar tarde","遅れて着く・遅刻する",0],["no pasa nada","大丈夫・気にしないで",1]], K:[0,1]},

{t:"意見を言う", sc:"レストラン選びで意見を聞く", L:[
 ["A","¿Qué te parece este restaurante?","このレストランどう思う？"],
 ["B","Creo que es un poco caro.","ちょっと高いと思う。"],
 ["A","Tienes razón. ¿Buscamos otro?","確かに。別のを探す？"],
 ["B","Sí, mejor.","うん、その方がいいね。"]],
 W:[["¿qué te parece...?","〜をどう思う？",0],["creo que...","〜だと思う",1],["tener razón","（言っていることが）正しい",2,"tienes razón：その通り"]], K:[0,1]},

{t:"趣味", sc:"休みの日の過ごし方を話す", L:[
 ["A","¿Qué te gusta hacer en tu tiempo libre?","時間がある時は何するのが好き？"],
 ["B","Me gusta viajar y cocinar.","旅行と料理が好き。"],
 ["A","¿Qué cocinas?","何を作るの？"],
 ["B","Comida japonesa, como ramen y curry.","日本料理だよ。ラーメンとかカレーとか。"]],
 W:[["tiempo libre","自由な時間・暇な時間",0],["viajar","旅行する",1],["cocinar","料理する",1]], K:[0,1]},

{t:"行ったことある？", sc:"旅行の経験を話す", L:[
 ["A","¿Has estado en Cancún?","カンクンに行ったことある？"],
 ["B","No, nunca he estado. ¿Y tú?","ううん、一度もない。君は？"],
 ["A","Sí, fui el año pasado. Es precioso.","うん、去年行ったよ。すごくきれい。"],
 ["B","Quiero ir algún día.","いつか行きたいな。"]],
 W:[["¿has estado en...?","〜に行ったことある？",0],["nunca","一度も〜ない・決して〜ない",1],["el año pasado","去年",2]], K:[0,3]},

{t:"お別れ", sc:"仲良くなった人とお別れする", L:[
 ["A","Mañana me voy a Guadalajara.","明日グアダラハラに行くんだ。"],
 ["B","¡Qué lástima! Fue un placer conocerte.","残念！知り合えてうれしかったよ。"],
 ["A","Igualmente. Gracias por todo.","こちらこそ。いろいろありがとう。"],
 ["B","¡Que te vaya bien! Nos vemos pronto.","気をつけてね！またすぐ会おう。"]],
 W:[["me voy","私は（ここを）去る・出発する",0,"irse（立ち去る）"],["gracias por...","〜をありがとう",2],["pronto","すぐに・まもなく",3]], K:[1,2]}
];
