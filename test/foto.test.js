/* node test/foto.test.js */
const F=require('../app/src/main/assets/www/foto.js'),assert=require('assert');
const R=t=>t.split('\n').map((t,i)=>({t,x:0,y:i*30,w:t.length*10,h:24})),br=t=>F.ingredienti(R(t)).map(i=>i.name+'|'+i.qty+'|'+i.unit);
assert.deepEqual(br("Ingredienti per 4 persone:\n1/2 kg. di farina bianca, sale, lie-\nvito, 2 rossi (eventuali) d'uova,\nolio d'oliva."),["farina bianca|500|g","sale|0|","lievito|0|","uova|2|pz","olio d'oliva|0|"]);
assert.deepEqual(br("INGREDIENTI PER 6 PERSONE\n400 G DI PASTA FROLLA NON DOLCIFICATA\n450 G DI BUCATINI\n30 G DI FARINA - 50 G DI BURRO\n1/2 L DI LATTE\nUNA GRATTATINA DI NOCE MOSCATA\n6 UOVA - SALE\n50 G DI PARMIGIANO GRATTUGIATO"),["pasta frolla non dolcificata|400|g","bucatini|450|g","farina|30|g","burro|50|g","latte|500|ml","noce moscata|0|","uova|6|pz","sale|0|","parmigiano|50|g"]);
assert.deepEqual(br("Ingredienti per 6 persone:\n1/2 kg. di pancetta di vitello, 1/2\ncervella, 1 hg. di animelle, 1 hg. di\nschienali, 2 hg. di magro, 1 hg. di\npoppa, 4 uova, 1 hg. di burro, 4 ci-\npolline, 1 hg. di piselli sgranati,\nuna mollica di pane, sale e pepe\nquanto basti, maggiorana, latte."),["pancetta di vitello|500|g","cervella|0.5|pz","animelle|100|g","schienali|100|g","magro|200|g","poppa|100|g","uova|4|pz","burro|100|g","cipolline|4|pz","piselli|100|g","mollica di pane|1|pz","sale|0|","pepe|0|","maggiorana|0|","latte|0|"]);
assert.deepEqual(br("Ingredienti per 4 persone:\n8 hg. di pomidoro, foglioline di ba-\nsilico, un hg. di olive in salamoia,\n4 acciughe sotto sale, un cetriolo\nfresco, un peperone (tra verde e\ngiallo), uno spicchio d'aglio, olio,\nsale, aceto."),["pomidoro|800|g","basilico|0|","olive in salamoia|100|g","acciughe sotto sale|4|pz","cetriolo fresco|1|pz","peperone|1|pz","aglio (spicchi)|1|pz","olio|0|","sale|0|","aceto|0|"]);
assert.deepEqual(br("1,5 kg di patate\n2 cucchiai di olio\n2 cucchiai di farina\n1 1/2 l di brodo\n1 cipolla, tritata fine\nun kg di zucca\nsale, pepe"),["patate|1500|g","olio|30|ml","farina (cucchiai)|2|pz","brodo|1500|ml","cipolla, fine|1|pz","zucca|1000|g","sale|0|","pepe|0|"]);
assert.deepEqual(br('1, 5 kg di patate, 2,5 dl di latte,3 uova, sale, pepe'),['patate|1500|g','latte|250|ml','uova|3|pz','sale|0|','pepe|0|']);
assert.deepEqual(br('300 g di farina 00, 3 uova\n1,5 l di latte'),['farina 00|300|g','uova|3|pz','latte|1500|ml']);
assert.deepEqual(br('1/2 ke. di pancetta, 1 he. di schienali. 2 hg. di magro, sale'),['pancetta|500|g','schienali|100|g','magro|200|g','sale|0|']);
assert(F.ingredienti(R('1/2 ke. di pancetta, sale'))[0].dub);
assert.equal(F.porzioni('Ingredienti per 6 persone:'),6);assert.equal(F.porzioni('per quattro persone'),4);
assert.equal(F.nome(R('BUCATINI IN CROSTA\nCON LE UOVA')),'Bucatini in crosta con le uova');
assert.equal(F.preparazione(R('Lavare le ver-\ndure e tagliarle a pezzi.\nFine.\nServire tutto molto caldo a tavola.')),'Lavare le verdure e tagliarle a pezzi.\nFine.\nServire tutto molto caldo a tavola.');
console.log('Lettura foto: tutto a posto');
