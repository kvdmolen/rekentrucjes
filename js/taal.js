'use strict';
// Talen. In de code staat overal het Nederlands; dat is ook de sleutel in de tabel hieronder. zeg('Hoe laat is het?') geeft de zin in de gekozen taal.
// Met getallen erin: zeg`Maak rijen van ${k}.` zoekt in de tabel naar "Maak rijen van {0}." Staat iets niet in de tabel, dan blijft het zoals het is.
// Welke talen je krijgt hangt af van het adres: de eerste is de starttaal, bij meer dan één komt er een keuze in het menu.
const ADRES = [[/\.nl$/, ['nl']], [/\.es$/, ['es', 'ca']], [/\.cat$/, ['ca', 'es']]];
const talenVoor = host => (ADRES.find(([r]) => r.test(host)) || [0, ['nl', 'es', 'ca']])[1]; // een ander adres (thuis testen): alles
const TAALNAAM = { nl: 'Nederlands', es: 'Español', ca: 'Català' }, LOCALE = { nl: 'nl-NL', es: 'es-ES', ca: 'ca-ES' };
let TAAL = 'nl';
function zeg(s, ...v) {
  const zin = Array.isArray(s) ? s.reduce((a, d, i) => a + `{${i - 1}}` + d) : s, r = TAAL === 'nl' ? zin : WOORDEN[zin]?.[TAAL === 'es' ? 0 : 1] ?? zin;
  return Array.isArray(s) ? r.replace(/\{(\d)\}/g, (_, i) => v[i]) : r;
}

// ---------- tijd: elke taal zegt het op zijn eigen manier ----------
const KLOKTAAL = {
  nl: (h, n, m) => { const k = v => v === 15 ? 'kwart' : v; return !m ? `${h} uur` : m <= 15 ? `${k(m)} over ${h}` : m < 30 ? `${30 - m} voor half ${n}` : m === 30 ? `half ${n}` : m < 45 ? `${m - 30} over half ${n}` : `${k(60 - m)} voor ${n}`; },
  es: (h, n, m) => { const u = h => (h === 1 ? 'la ' : 'las ') + h, k = v => v === 15 ? 'cuarto' : v; return !m ? `${u(h)} en punto` : m === 30 ? `${u(h)} y media` : m < 30 ? `${u(h)} y ${k(m)}` : `${u(n)} menos ${k(60 - m)}`; },
  ca: (h, n, m) => { const u = (h === 1 ? 'la ' : 'les ') + h, k = Math.floor(m / 15), r = m % 15, van = n === 1 || n === 11 ? `d'${n}` : `de ${n}`; return !m ? `${u} en punt` : !k ? `${u} i ${m}` : `${['', 'un quart', 'dos quarts', 'tres quarts'][k]}${r ? ` i ${r}` : ''} ${van}`; }, // 3:15 = een kwart van 4
};
const UUR = { nl: ['uur', 'uur', 'en'], es: ['hora', 'horas', 'y'], ca: ['hora', 'hores', 'i'] };

// ---------- Nederlands | Spaans | Catalaans ----------
const WOORDEN = Object.fromEntries(`
# app
Rekentrucjes | Trucos de cálculo | Trucs de càlcul
Reken­trucjes | Trucos de cálculo | Trucs de càlcul
Taal | Idioma | Idioma
{0} goed | {0} bien | {0} bé
Terug | Atrás | Enrere
Terug naar het menu | Volver al menú | Torna al menú
Ontdek of vragen | Explorar o preguntas | Explorar o preguntes
Ontdek | Explora | Explora
Vragen | Preguntas | Preguntes
Sluiten | Cerrar | Tancar
Niveau | Nivel | Nivell
Makkelijk | Fácil | Fàcil
Normaal | Normal | Normal
Moeilijk | Difícil | Difícil
Kies | Elige | Tria
Beeld bij de vraag. Sleep of tik. | Imagen de la pregunta. Arrastra o toca. | Imatge de la pregunta. Arrossega o toca.
Trucje | Truco | Truc
Nieuw | Nueva | Nova
Random | Al azar | A l'atzar
Sla over | Saltar | Saltar
Check | Listo | Fet
Volgende | Siguiente | Següent
Vorm {0} | Forma {0} | Forma {0}
Wis | Borrar | Esborrar
Mix | Mezcla | Barreja
# toets
Toets | Prueba | Prova
Grote toets | Prueba grande | Prova gran
Wie ben je? | ¿Quién eres? | Qui ets?
Je naam | Tu nombre | El teu nom
Nieuwe naam | Nombre nuevo | Nom nou
Verder | Seguir | Continuar
Overzicht | Resultados | Resultats
Dag {0}! | ¡Hola, {0}! | Hola, {0}!
{0} vragen | {0} preguntas | {0} preguntes
{0} van {1} | {0} de {1} | {0} de {1}
{0} van {1} vragen | {0} de {1} preguntas | {0} de {1} preguntes
{0} van {1} gedaan | {0} de {1} hechas | {0} de {1} fetes
punt | punto | punt
punten | puntos | punts
{0} / {1} punten | {0} / {1} puntos | {0} / {1} punts
van {0} punten | de {0} puntos | de {0} punts
Start | Empezar | Començar
Nog een keer | Otra vez | Un altre cop
De toetsen konden niet geladen worden. | No se han podido cargar las pruebas. | No s'han pogut carregar les proves.
In één keer goed: 2 punten. Met een trucje of bij de tweede keer: 1 punt. | Bien a la primera: 2 puntos. Con un truco o a la segunda: 1 punto. | Bé a la primera: 2 punts. Amb un truc o a la segona: 1 punt.
Klaar, {0}! | ¡Ya está, {0}! | Ja està, {0}!
{0} in één keer goed | {0} a la primera | {0} a la primera
{0} met hulp | {0} con ayuda | {0} amb ajuda
{0} nog niet | {0} todavía no | {0} encara no
Nog bezig | Sin terminar | Sense acabar
Klaar | Terminadas | Acabades
Nog geen toetsen gemaakt. | Todavía no hay pruebas. | Encara no hi ha proves.
Verwijder | Borrar | Esborrar
Naam verwijderen | Borrar nombre | Esborrar el nom
Nee, bewaren | No, conservar | No, conservar
Ja, verwijderen | Sí, borrar | Sí, esborrar
{0} verwijderen? | ¿Borrar a {0}? | Esborrar {0}?
{0} verwijderen? Er gaat ook 1 toets weg. | ¿Borrar a {0}? También se borra 1 prueba. | Esborrar {0}? També s'esborra 1 prova.
{0} verwijderen? Er gaan ook {1} toetsen weg. | ¿Borrar a {0}? También se borran {1} pruebas. | Esborrar {0}? També s'esborren {1} proves.
Deze toets verwijderen? | ¿Borrar esta prueba? | Esborrar aquesta prova?
# losse woorden
liter | L | L
nacht | madrugada | matinada
ochtend | mañana | matí
middag | tarde | tarda
avond | noche | nit
rest | resto | residu
cent | céntimos | cèntims
Ja | Sí | Sí
Nee | No | No
# vriendjes
Vriendjes | Amigos | Amics
Lijn | Línea | Línia
Cirkel | Círculo | Cercle
Blok | Bloque | Bloc
Sleep de schuif. Samen blijft het evenveel. | Arrastra el botón. El total no cambia. | Arrossega el botó. El total no canvia.
Sleep de knop rond. Samen blijft het evenveel. | Gira el botón. El total no cambia. | Gira el botó. El total no canvia.
Sleep een knop. Snijd het blok in gelijke lagen. | Arrastra un botón. Corta el bloque en capas iguales. | Arrossega un botó. Talla el bloc en capes iguals.
Samen 10 | Suman 10 | Sumen 10
Samen 20 | Suman 20 | Sumen 20
Samen 60 | Suman 60 | Sumen 60
Samen 100 | Suman 100 | Sumen 100
Samen 1000 | Suman 1000 | Sumen 1000
Hoeveel moet erbij om 10 te maken? | ¿Cuánto falta para llegar a 10? | Quant falta per arribar a 10?
Hoeveel moet erbij om 20 te maken? | ¿Cuánto falta para llegar a 20? | Quant falta per arribar a 20?
Hoeveel moet erbij om 100 te maken? | ¿Cuánto falta para llegar a 100? | Quant falta per arribar a 100?
Hoeveel moet erbij om 1000 te maken? | ¿Cuánto falta para llegar a 1000? | Quant falta per arribar a 1000?
Tientallen | Decenas | Desenes
Stuk van 100 | Parte de 100 | Part de 100
Hoeveel is dit deel van {0}? | ¿Cuánto es esta parte de {0}? | Quant és aquesta part de {0}?
Hoeveel minuten nog tot het hele uur? | ¿Cuántos minutos faltan para la hora en punto? | Quants minuts falten per a l'hora en punt?
Denk aan de klok | Piensa en el reloj | Pensa en el rellotge
Zoek het paar | Busca la pareja | Busca la parella
Welke twee bollen zijn samen {0}? | ¿Qué dos bolas suman {0}? | Quines dues boles sumen {0}?
Welke drie bollen zijn samen {0}? | ¿Qué tres bolas suman {0}? | Quines tres boles sumen {0}?
Dubbel | El doble | El doble
Twee keer hetzelfde. Hoeveel is het samen? | Dos veces lo mismo. ¿Cuánto es en total? | Dues vegades el mateix. Quant és en total?
# plus en min
Plus en min | Sumas y restas | Sumes i restes
Via het tiental | Por la decena | Per la desena
Eerst tientallen | Primero decenas | Primer desenes
Sleep de punten. Spring eerst naar een heel tiental. | Arrastra los puntos. Salta primero a una decena. | Arrossega els punts. Salta primer a una desena.
Sleep de punten. Spring eerst tientallen, dan een klein stukje. | Arrastra los puntos. Salta primero decenas y luego un poquito. | Arrossega els punts. Salta primer desenes i després una mica.
0 tot 100 | 0 a 100 | 0 a 100
−60 tot 60 | −60 a 60 | −60 a 60
Van … naar … | De … a … | De … a …
Hoe groot is de sprong van {0} naar {1}? | ¿Cuánto mide el salto de {0} a {1}? | Quant fa el salt de {0} a {1}?
Spring eerst naar het tiental. | Salta primero a la decena. | Salta primer a la desena.
Plus 9 | Más 9 | Més 9
Min 9 | Menos 9 | Menys 9
{0} is bijna {1}. Spring eerst {2}. | {0} es casi {1}. Salta primero {2}. | {0} és quasi {1}. Salta primer {2}.
Terug via tiental | Atrás por la decena | Enrere per la desena
Spring eerst terug naar het tiental. | Salta primero hacia atrás, a la decena. | Salta primer enrere, a la desena.
Verschil | Diferencia | Diferència
Hoe ver liggen de getallen uit elkaar? | ¿A qué distancia están los números? | A quina distància estan els nombres?
Bijna dubbel | Casi el doble | Quasi el doble
Denk aan dubbel. Hoeveel is het samen? | Piensa en el doble. ¿Cuánto es en total? | Pensa en el doble. Quant és en total?
Tienen en lossen | Decenas y unidades | Desenes i unitats
Tel eerst de tienen, dan de lossen. | Suma primero las decenas y luego las unidades. | Suma primer les desenes i després les unitats.
Zoek vriendjes | Busca amigos | Busca amics
Zoek eerst twee vriendjes. Tel dan de rest erbij. | Busca primero dos amigos. Luego suma el resto. | Busca primer dos amics. Després suma la resta.
Met nullen | Con ceros | Amb zeros
Reken eerst zonder de nullen. | Calcula primero sin los ceros. | Calcula primer sense els zeros.
Waar op de lijn | ¿Dónde en la línea? | On a la línia?
Sleep de pin naar {0}. | Arrastra el pin hasta {0}. | Arrossega el pin fins a {0}.
Min met sprongen | Restar a saltos | Restar a salts
Haal eerst de tienen eraf, dan de lossen. | Quita primero las decenas y luego las unidades. | Treu primer les desenes i després les unitats.
# weegschaal
Weegschaal | Balanza | Balança
Wegen | Pesar | Pesar
Sleep gewichten op de schaal, en er weer af. | Pon pesas en la balanza y quítalas. | Posa peses a la balança i treu-les.
Maak gelijk | Iguala | Iguala
Schuiven | Compensar | Compensar
Links en rechts zijn even zwaar. Hoe zwaar is het paarse blokje? | Los dos lados pesan igual. ¿Cuánto pesa el bloque morado? | Els dos costats pesen igual. Quant pesa el bloc lila?
Twee dezelfde | Dos iguales | Dos iguals
Twee en nog wat | Dos y algo más | Dos i alguna cosa més
De paarse blokjes zijn even zwaar. Hoe zwaar is er één? | Los bloques morados pesan igual. ¿Cuánto pesa uno? | Els blocs lila pesen igual. Quant pesa un?
Wat is zwaarder | ¿Qué pesa más? | Què pesa més?
Welke kant is zwaarder? Of zijn ze gelijk? | ¿Qué lado pesa más? ¿O pesan igual? | Quin costat pesa més? O pesen igual?
Vormen | Formas | Formes
Gebruik allebei de weegschalen. Hoe zwaar is de paarse bol? | Usa las dos balanzas. ¿Cuánto pesa la bola morada? | Fes servir les dues balances. Quant pesa la bola lila?
# keer
Keer | Multiplicar | Multiplicar
Rechthoek | Rectángulo | Rectangle
Sleep de paarse hoek. | Arrastra la esquina morada. | Arrossega la cantonada lila.
Slim tellen | Contar con truco | Comptar amb truc
Hoeveel puntjes zijn er samen? | ¿Cuántos puntos hay en total? | Quants punts hi ha en total?
Maak de rechthoek | Haz el rectángulo | Fes el rectangle
Sleep de paarse hoek tot je {0} puntjes hebt. | Arrastra la esquina morada hasta tener {0} puntos. | Arrossega la cantonada lila fins a tenir {0} punts.
Omdraaien | Dar la vuelta | Girar
Draai de rechthoek. Het blijven evenveel puntjes. | Gira el rectángulo. Hay los mismos puntos. | Gira el rectangle. Hi ha els mateixos punts.
Keer 5 | Por 5 | Per 5
Keer 9 | Por 9 | Per 9
Keer 4 | Por 4 | Per 4
5 keer is de helft van 10 keer. | 5 veces es la mitad de 10 veces. | 5 vegades és la meitat de 10 vegades.
9 keer is 10 keer, min 1 keer. | 9 veces es 10 veces, menos 1 vez. | 9 vegades és 10 vegades, menys 1 vegada.
4 keer is dubbel, en nog eens dubbel. | 4 veces es el doble, y otra vez el doble. | 4 vegades és el doble, i el doble un altre cop.
Vierkant | Cuadrado | Quadrat
Hoeveel puntjes zitten in het vierkant? | ¿Cuántos puntos tiene el cuadrado? | Quants punts té el quadrat?
De buurman | El vecino | El veí
De kleine som weet je al. Hoeveel is 1 rij meer? | Ya sabes la primera cuenta. ¿Cuánto es con 1 fila más? | Ja saps el primer càlcul. Quant és amb 1 fila més?
Welke keer | ¿Por cuánto? | Per quant?
Hoeveel puntjes zitten er in één rij? | ¿Cuántos puntos hay en una fila? | Quants punts hi ha en una fila?
Grote keer | Por un número grande | Per un nombre gran
Knip in 10 en de rest. | Corta en 10 y el resto. | Talla en 10 i la resta.
# delen
Delen | Dividir | Dividir
Rijen | Filas | Files
Sleep de paarse lijn. Hoeveel rijen passen er? | Arrastra la línea morada. ¿Cuántas filas caben? | Arrossega la línia lila. Quantes files hi caben?
Eerlijk delen | Repartir igual | Repartir igual
Verdeel de puntjes over {0} borden. Hoeveel op elk bord? | Reparte los puntos en {0} platos. ¿Cuántos en cada plato? | Reparteix els punts en {0} plats. Quants a cada plat?
Rijen maken | Hacer filas | Fer files
Maak rijen van {0}. Hoeveel rijen worden het? | Haz filas de {0}. ¿Cuántas filas salen? | Fes files de {0}. Quantes files surten?
De helft | La mitad | La meitat
Hoeveel is de helft? | ¿Cuánto es la mitad? | Quant és la meitat?
Een kwart | Un cuarto | Un quart
Neem de helft, en dan nog eens de helft. | Haz la mitad, y otra vez la mitad. | Fes la meitat, i la meitat un altre cop.
Keer terug | Al revés | Al revés
De rest | El resto | El residu
Maak rijen van {0}. Hoeveel puntjes blijven over? | Haz filas de {0}. ¿Cuántos puntos sobran? | Fes files de {0}. Quants punts sobren?
Delen door 5 | Dividir entre 5 | Dividir entre 5
Verdeel in 5 gelijke stukken. Hoe groot is er één? | Divide en 5 partes iguales. ¿Cuánto vale una? | Divideix en 5 parts iguals. Quant val una?
In stukken | A trozos | A trossos
Knip het getal in twee makkelijke stukken. | Corta el número en dos trozos fáciles. | Talla el nombre en dos trossos fàcils.
# breuken
Breuken | Fracciones | Fraccions
Twee cirkels | Dos círculos | Dos cercles
Sleep de randen. Schuif de cirkels over elkaar. | Arrastra los bordes. Pon un círculo sobre el otro. | Arrossega les vores. Posa un cercle sobre l'altre.
Los | Separados | Separats
Optellen | Sumar | Sumar
Vergelijken | Comparar | Comparar
Welk stuk | ¿Qué parte? | Quina part?
Welk deel is blauw? | ¿Qué parte es azul? | Quina part és blava?
{0} stukken | {0} trozos | {0} trossos
Kleuren | Colorear | Pintar
Kleur dit deel van de cirkel. Tik op de stukken. | Colorea esta parte del círculo. Toca los trozos. | Pinta aquesta part del cercle. Toca els trossos.
Zelfde stuk | La misma parte | La mateixa part
Allebei even groot. Hoeveel stukjes zijn dat? | Las dos son iguales. ¿Cuántos trozos son? | Totes dues són iguals. Quants trossos són?
Hoeveel stukjes zijn het samen? | ¿Cuántos trozos son en total? | Quants trossos són en total?
Eerst even groot | Primero iguales | Primer iguals
Maak alle stukjes eerst even groot. Tel dan op. | Haz primero todos los trozos iguales. Luego suma. | Fes primer tots els trossos iguals. Després suma.
Welke is groter | ¿Cuál es mayor? | Quina és més gran?
Welke breuk is groter? | ¿Qué fracción es mayor? | Quina fracció és més gran?
Tot 1 hele | Hasta 1 entero | Fins a 1 sencer
Hoeveel stukjes missen er nog? | ¿Cuántos trozos faltan? | Quants trossos falten?
Stuk van getal | Parte de un número | Part d'un nombre
Hoeveel is dit deel van het getal? | ¿Cuánto es esta parte del número? | Quant és aquesta part del nombre?
Op de lijn | En la línea | A la línia
Sleep de pin naar deze breuk. | Arrastra el pin hasta esta fracción. | Arrossega el pin fins a aquesta fracció.
Meer dan 1 | Más de 1 | Més d'1
Haal er 1 hele uit. Hoeveel stukjes blijven over? | Saca 1 entero. ¿Cuántos trozos quedan? | Treu-ne 1 sencer. Quants trossos queden?
Procent | Por ciento | Per cent
Hoeveel van de 100 hokjes zijn gekleurd? | ¿Cuántas de las 100 casillas están pintadas? | Quantes de les 100 caselles estan pintades?
# klok
Klok | Reloj | Rellotge
Draai de klok | Gira el reloj | Gira el rellotge
Sleep de wijzers. Elke tijd komt twee keer per dag. | Arrastra las agujas. Cada hora pasa dos veces al día. | Arrossega les agulles. Cada hora passa dues vegades al dia.
Hoe lang | ¿Cuánto dura? | Quant dura?
Sleep de wijzers van allebei de klokken. Hoeveel tijd zit ertussen? | Arrastra las agujas de los dos relojes. ¿Cuánto tiempo pasa? | Arrossega les agulles dels dos rellotges. Quant temps passa?
Hoe laat | ¿Qué hora es? | Quina hora és?
Hoe laat is het? | ¿Qué hora es? | Quina hora és?
Hoe zeg je deze tijd? | ¿Cómo se dice esta hora? | Com es diu aquesta hora?
Het is nacht. Hoe laat is het? | Es de madrugada. ¿Qué hora es? | És de matinada. Quina hora és?
Het is ochtend. Hoe laat is het? | Es por la mañana. ¿Qué hora es? | És al matí. Quina hora és?
Het is middag. Hoe laat is het? | Es por la tarde. ¿Qué hora es? | És a la tarda. Quina hora és?
Het is avond. Hoe laat is het? | Es por la noche. ¿Qué hora es? | És a la nit. Quina hora és?
Het is middag. Hoe laat is dat met 24 uur? | Es por la tarde. ¿Qué hora es con 24 horas? | És a la tarda. Quina hora és amb 24 hores?
Het is avond. Hoe laat is dat met 24 uur? | Es por la noche. ¿Qué hora es con 24 horas? | És a la nit. Quina hora és amb 24 hores?
Na de middag: {0} + 12 = {1} | Por la tarde: {0} + 12 = {1} | A la tarda: {0} + 12 = {1}
Zet de klok | Pon el reloj | Posa el rellotge
Sleep de wijzers naar deze tijd. | Pon las agujas en esta hora. | Posa les agulles en aquesta hora.
Na de middag | Por la tarde | A la tarda
Hoe laat is dat op een gewone klok? | ¿Qué hora es en un reloj normal? | Quina hora és en un rellotge normal?
Tot het uur | Hasta la hora | Fins a l'hora
Hoeveel tijd nog tot het hele uur? | ¿Cuánto falta para la hora en punto? | Quant falta per a l'hora en punt?
Hoeveel tijd zit ertussen? | ¿Cuánto tiempo pasa? | Quant temps passa?
Later | Más tarde | Més tard
Eerder | Antes | Abans
Hoe laat is het {0} later? | ¿Qué hora es {0} después? | Quina hora és {0} després?
Hoe laat was het {0} eerder? | ¿Qué hora era {0} antes? | Quina hora era {0} abans?
Kloksommen | Sumar tiempo | Sumar temps
Hoeveel tijd samen? 60 minuten is 1:00. | ¿Cuánto tiempo en total? 60 minutos es 1:00. | Quant temps en total? 60 minuts és 1:00.
Kijk naar de klok | Mira el reloj | Mira el rellotge
Meer dan een uur | Más de una hora | Més d'una hora
Een uur is 60 minuten. Vul in. | Una hora son 60 minutos. Completa. | Una hora són 60 minuts. Completa.
{0} {1} uur | {0} {1} h | {0} {1} h
{0} uur | {0} h | {0} h
{0} uur = {1} | {0} h = {1} | {0} h = {1}
Deel van een uur | Parte de una hora | Part d'una hora
Hoeveel tijd is dit deel van een uur? | ¿Cuánto tiempo es esta parte de una hora? | Quant temps és aquesta part d'una hora?
Draaien | Girar | Girar
Een hele draai is 360 graden. Hoeveel is dit? | Una vuelta entera son 360 grados. ¿Cuánto es esto? | Una volta sencera són 360 graus. Quant és això?
{0} draai | {0} vuelta | {0} volta
1 draai = 360° | 1 vuelta = 360° | 1 volta = 360°
# geld
Geld | Dinero | Diners
Geld leggen | Poner dinero | Posar diners
Tik op geld om het neer te leggen. Tik weer om het weg te halen. | Toca el dinero para ponerlo. Toca otra vez para quitarlo. | Toca els diners per posar-los. Toca un altre cop per treure'ls.
Geld tellen | Contar dinero | Comptar diners
Hoeveel geld ligt er? | ¿Cuánto dinero hay? | Quants diners hi ha?
Groot eerst | Primero lo grande | Primer el més gran
Betalen | Pagar | Pagar
Betaal precies dit bedrag. Tik op het geld. | Paga justo esta cantidad. Toca el dinero. | Paga just aquesta quantitat. Toca els diners.
Wisselgeld | El cambio | El canvi
Het kost {0}. Je betaalt met {1}. Hoeveel krijg je terug? | Cuesta {0}. Pagas con {1}. ¿Cuánto te devuelven? | Costa {0}. Pagues amb {1}. Quant et tornen?
Bijna rond | Casi redondo | Quasi rodó
{0} is bijna {1}. Hoeveel is het samen? | {0} es casi {1}. ¿Cuánto es en total? | {0} és quasi {1}. Quant és en total?
Samen | En total | En total
Hoeveel kost het samen? | ¿Cuánto cuesta en total? | Quant costa en total?
Een paar keer | Varias veces | Unes quantes vegades
Je koopt er {0}. Hoeveel kost dat samen? | Compras {0}. ¿Cuánto cuesta en total? | En compres {0}. Quant costa en total?
In een euro | En un euro | En un euro
Hoeveel munten van {0} cent zijn samen {1}? | ¿Cuántas monedas de {0} céntimos son {1}? | Quantes monedes de {0} cèntims són {1}?
{0} = {1} × {2} cent | {0} = {1} × {2} céntimos | {0} = {1} × {2} cèntims
Samen delen | Repartir dinero | Repartir diners
Verdeel het geld over {0} kinderen. Hoeveel krijgt elk kind? | Reparte el dinero entre {0} niños. ¿Cuánto recibe cada uno? | Reparteix els diners entre {0} nens. Quant rep cadascun?
Weinig munten | Pocas monedas | Poques monedes
Betaal met zo min mogelijk munten. | Paga con el menor número de monedas. | Paga amb el menor nombre de monedes.
Kan met minder munten | Se puede con menos monedas | Es pot amb menys monedes
Hoeveel is het duurder? | ¿Cuánto más cuesta? | Quant més costa?
# inhoud
Inhoud | Capacidad | Capacitat
Tot 1 liter | Hasta 1 litro | Fins a 1 litre
Meer liters | Más litros | Més litres
Schenken | Echar agua | Abocar aigua
Komma | La coma | La coma
Sleep het water. Samen blijft het 1 liter. | Arrastra el agua. El total siempre es 1 litro. | Arrossega l'aigua. El total sempre és 1 litre.
Sleep het water. Tel de volle liters en de rest. | Arrastra el agua. Cuenta los litros llenos y el resto. | Arrossega l'aigua. Compta els litres plens i la resta.
Sleep glazen in de beker, en er weer uit. | Pon vasos en la jarra y quítalos. | Posa gots a la gerra i treu-los.
Sleep de komma. Het blijft evenveel. Tik op een pijltje voor een ander cijfer. | Arrastra la coma. La cantidad no cambia. Toca una flecha para cambiar la cifra. | Arrossega la coma. La quantitat no canvia. Toca una fletxa per canviar la xifra.
Aflezen | Leer | Llegir
Vullen | Llenar | Omplir
Liter en ml | Litros y ml | Litres i ml
Glazen | Vasos | Gots
Wat is meer | ¿Qué es más? | Què és més?
Deel van een liter | Parte de un litro | Part d'un litre
Schatten | Calcular a ojo | Calcular a ull
Hoeveel zit er in de beker? | ¿Cuánto hay en la jarra? | Quant hi ha a la gerra?
Vul de beker. Sleep het water. | Llena la jarra. Arrastra el agua. | Omple la gerra. Arrossega l'aigua.
Sleep glazen in de beker, precies tot dit getal. | Pon vasos en la jarra, justo hasta este número. | Posa gots a la gerra, just fins a aquest nombre.
Hoeveel glazen van {0} vul je met {1}? | ¿Cuántos vasos de {0} llenas con {1}? | Quants gots de {0} omples amb {1}?
Waar zit meer in? Of is het gelijk? | ¿Dónde hay más? ¿O es igual? | On n'hi ha més? O és igual?
1 streepje = {0} | 1 rayita = {0} | 1 ratlleta = {0}
Hoeveel blijft er over? | ¿Cuánto queda? | Quant queda?
Hoeveel moet erbij om 1 liter te maken? | ¿Cuánto falta para 1 litro? | Quant falta per a 1 litre?
Hoeveel moet erbij om 1 kilo te maken? | ¿Cuánto falta para 1 kilo? | Quant falta per a 1 quilo?
Hoeveel moet erbij om 1 meter te maken? | ¿Cuánto falta para 1 metro? | Quant falta per a 1 metre?
Vul in. Het is evenveel. | Completa. Es lo mismo. | Completa. És el mateix.
Hoeveel liter is dit? Gebruik de komma. | ¿Cuántos litros son? Usa la coma. | Quants litres són? Fes servir la coma.
Hoeveel kilo is dit? Gebruik de komma. | ¿Cuántos kilos son? Usa la coma. | Quants quilos són? Fes servir la coma.
Hoeveel centimeter is dit? Gebruik de komma. | ¿Cuántos centímetros son? Usa la coma. | Quants centímetres són? Fes servir la coma.
Hoeveel meter is dit? Gebruik de komma. | ¿Cuántos metros son? Usa la coma. | Quants metres són? Fes servir la coma.
Hoeveel kilometer is dit? Gebruik de komma. | ¿Cuántos kilómetros son? Usa la coma. | Quants quilòmetres són? Fes servir la coma.
Hoeveel ml is dit? | ¿Cuántos ml son? | Quants ml són?
Hoeveel gram is dit? | ¿Cuántos gramos son? | Quants grams són?
Hoeveel cm is dit? | ¿Cuántos cm son? | Quants cm són?
Hoeveel m is dit? | ¿Cuántos m son? | Quants m són?
Hoeveel is het samen? | ¿Cuánto es en total? | Quant és en total?
Hoeveel liter is het samen? Gebruik de komma. | ¿Cuántos litros son en total? Usa la coma. | Quants litres són en total? Fes servir la coma.
Hoeveel kilo is het samen? Gebruik de komma. | ¿Cuántos kilos son en total? Usa la coma. | Quants quilos són en total? Fes servir la coma.
Hoeveel meter is het samen? Gebruik de komma. | ¿Cuántos metros son en total? Usa la coma. | Quants metres són en total? Fes servir la coma.
Hoeveel kilometer is het samen? Gebruik de komma. | ¿Cuántos kilómetros son en total? Usa la coma. | Quants quilòmetres són en total? Fes servir la coma.
Hoeveel gaat er in een lepel? | ¿Cuánto cabe en una cuchara? | Quant cap en una cullera?
Hoeveel gaat er in een glas? | ¿Cuánto cabe en un vaso? | Quant cap en un got?
Hoeveel gaat er in een emmer? | ¿Cuánto cabe en un cubo? | Quant cap en una galleda?
Hoeveel gaat er in een bad? | ¿Cuánto cabe en una bañera? | Quant cap en una banyera?
Hoeveel gaat er in een theepot? | ¿Cuánto cabe en una tetera? | Quant cap en una tetera?
Hoeveel gaat er in een kopje? | ¿Cuánto cabe en una taza? | Quant cap en una tassa?
Hoeveel gaat er in een fles? | ¿Cuánto cabe en una botella? | Quant cap en una ampolla?
Een pak melk is 1 liter | Un cartón de leche es 1 litro | Un cartró de llet és 1 litre
# lengte
Lengte | Longitud | Longitud
Meten | Medir | Mesurar
Van mm tot km | De mm a km | De mm a km
Latjes leggen | Poner listones | Posar llistons
Sleep de knop. Hoe lang is de lat? | Arrastra el botón. ¿Cuánto mide el listón? | Arrossega el botó. Quant mesura el llistó?
Sleep de knop. Kijk steeds verder weg. | Arrastra el botón. Mira cada vez más lejos. | Arrossega el botó. Mira cada cop més lluny.
Leg latjes achter elkaar, en haal ze weer weg. | Pon listones en fila y quítalos. | Posa llistons en fila i treu-los.
Hoe lang is de lat? | ¿Cuánto mide el listón? | Quant mesura el llistó?
Hoe lang is de lat? Let op: hij begint niet bij 0. | ¿Cuánto mide el listón? Ojo: no empieza en 0. | Quant mesura el llistó? Compte: no comença a 0.
Tel de hele cm | Cuenta los cm enteros | Compta els cm sencers
Van {0} tot {1} | De {0} a {1} | De {0} a {1}
Zo lang | Así de largo | Així de llarg
cm en mm | cm y mm | cm i mm
m en cm | m y cm | m i cm
km en m | km y m | km i m
Tot 1 meter | Hasta 1 metro | Fins a 1 metre
Deel van een maat | Parte de una medida | Part d'una mesura
Zagen | Serrar | Serrar
Wat is langer | ¿Qué es más largo? | Què és més llarg?
Maak de lat zo lang. Sleep de knop. | Haz el listón así de largo. Arrastra el botón. | Fes el llistó així de llarg. Arrossega el botó.
Leg latjes achter elkaar, precies tot dit getal. | Pon listones en fila, justo hasta este número. | Posa llistons en fila, just fins a aquest nombre.
Hoeveel stukken van {0} zaag je uit {1}? | ¿Cuántos trozos de {0} sacas de {1}? | Quants trossos de {0} treus de {1}?
Wat is langer? Of is het gelijk? | ¿Qué es más largo? ¿O es igual? | Què és més llarg? O és igual?
Hoe lang is een mier? | ¿Cuánto mide una hormiga? | Quant mesura una formiga?
Hoe hoog is een deur? | ¿Cuánto mide de alto una puerta? | Quant fa d'alt una porta?
Hoe lang is een potlood? | ¿Cuánto mide un lápiz? | Quant mesura un llapis?
Hoe lang is een bus? | ¿Cuánto mide un autobús? | Quant mesura un autobús?
Hoe hoog is een giraf? | ¿Cuánto mide de alto una jirafa? | Quant fa d'alt una girafa?
Hoe breed is een munt? | ¿Cuánto mide de ancho una moneda? | Quant fa d'ample una moneda?
Hoe hoog is deze toren? | ¿Cuánto mide de alto esta torre? | Quant fa d'alt aquesta torre?
Hoe hoog is een berg? | ¿Cuánto mide de alto una montaña? | Quant fa d'alt una muntanya?
Hoe lang is een fiets? | ¿Cuánto mide de largo una bici? | Quant fa de llarg una bici?
Een grote stap is 1 m | Un paso grande es 1 m | Un pas gran és 1 m
# gewicht
Gewicht | Peso | Pes
Tot 1 kilo | Hasta 1 kilo | Fins a 1 quilo
Meer kilo's | Más kilos | Més quilos
Gewichten | Pesas | Peses
Sleep de wijzer. Samen blijft het 1 kilo. | Arrastra la aguja. El total siempre es 1 kilo. | Arrossega l'agulla. El total sempre és 1 quilo.
Sleep de wijzer rond. Elke hele ronde is 1 kilo. | Gira la aguja. Cada vuelta entera es 1 kilo. | Gira l'agulla. Cada volta sencera és 1 quilo.
Sleep gewichten op de weegschaal, en er weer af. | Pon pesas en la báscula y quítalas. | Posa peses a la bàscula i treu-les.
Zet de wijzer | Pon la aguja | Posa l'agulla
Kilo en gram | Kilos y gramos | Quilos i grams
Zakjes | Bolsitas | Bossetes
Deel van een kilo | Parte de un kilo | Part d'un quilo
Hoe zwaar is het? | ¿Cuánto pesa? | Quant pesa?
Sleep de wijzer naar dit gewicht. | Pon la aguja en este peso. | Posa l'agulla en aquest pes.
Sleep gewichten op de weegschaal, precies tot dit getal. | Pon pesas en la báscula, justo hasta este número. | Posa peses a la bàscula, just fins a aquest nombre.
Hoeveel zakjes van {0} maak je van {1}? | ¿Cuántas bolsitas de {0} haces con {1}? | Quantes bossetes de {0} fas amb {1}?
Wat is zwaarder? Of is het gelijk? | ¿Qué pesa más? ¿O es igual? | Què pesa més? O és igual?
Hoe zwaar is een kat? | ¿Cuánto pesa un gato? | Quant pesa un gat?
Hoe zwaar is een appel? | ¿Cuánto pesa una manzana? | Quant pesa una poma?
Hoe zwaar is een auto? | ¿Cuánto pesa un coche? | Quant pesa un cotxe?
Hoe zwaar is een ei? | ¿Cuánto pesa un huevo? | Quant pesa un ou?
Hoe zwaar is een ananas? | ¿Cuánto pesa una piña? | Quant pesa una pinya?
Hoe zwaar is een fiets? | ¿Cuánto pesa una bici? | Quant pesa una bici?
Hoe zwaar is een paperclip? | ¿Cuánto pesa un clip? | Quant pesa un clip?
Hoe zwaar is een paard? | ¿Cuánto pesa un caballo? | Quant pesa un cavall?
Hoe zwaar is een olifant? | ¿Cuánto pesa un elefante? | Quant pesa un elefant?
Een pak suiker is 1 kg | Un paquete de azúcar es 1 kg | Un paquet de sucre és 1 kg
# kubus
Kubus | Cubo | Cub
Bouwen | Construir | Construir
Erbij | Poner | Posar
boven | arriba | dalt
voor | delante | davant
opzij | lado | costat
blokje | cubito | cubet
blokjes | cubitos | cubets
Weg | Quitar | Treure
Tik op een vlak om een blokje te zetten. Sleep om te draaien. | Toca una cara para poner un cubito. Arrastra para girar. | Toca una cara per posar un cubet. Arrossega per girar.
Blokjes tellen | Contar cubitos | Comptar cubets
Hoeveel blokjes zijn het? Draai om alles te zien. | ¿Cuántos cubitos hay? Gira para verlo todo. | Quants cubets hi ha? Gira per veure-ho tot.
Per laag | Capa por capa | Capa per capa
Vol blok | Bloque lleno | Bloc ple
Hoeveel blokjes zitten er in dit blok? | ¿Cuántos cubitos hay en este bloque? | Quants cubets hi ha en aquest bloc?
Vul de kubus | Llena el cubo | Omple el cub
Hoeveel blokjes passen er nog bij tot de kubus vol is? | ¿Cuántos cubitos faltan para llenar el cubo? | Quants cubets falten per omplir el cub?
Van boven | Desde arriba | Des de dalt
Wat zie je als je er recht van boven op kijkt? | ¿Qué ves si miras justo desde arriba? | Què veus si mires just des de dalt?
Draai hem | Gíralo | Gira'l
Zelfde vorm | La misma forma | La mateixa forma
Welke is dezelfde vorm, maar gedraaid? | ¿Cuál es la misma forma, pero girada? | Quina és la mateixa forma, però girada?
Geverfde kubus | Cubo pintado | Cub pintat
De grote kubus is van buiten oranje geverfd. Hoeveel kleine blokjes hebben precies 1 oranje kant? | El cubo grande está pintado de naranja por fuera. ¿Cuántos cubitos tienen justo 1 cara naranja? | El cub gran està pintat de taronja per fora. Quants cubets tenen just 1 cara taronja?
De grote kubus is van buiten oranje geverfd. Hoeveel kleine blokjes hebben precies 2 oranje kanten? | El cubo grande está pintado de naranja por fuera. ¿Cuántos cubitos tienen justo 2 caras naranjas? | El cub gran està pintat de taronja per fora. Quants cubets tenen just 2 cares taronges?
De grote kubus is van buiten oranje geverfd. Hoeveel kleine blokjes hebben precies 3 oranje kanten? | El cubo grande está pintado de naranja por fuera. ¿Cuántos cubitos tienen justo 3 caras naranjas? | El cub gran està pintat de taronja per fora. Quants cubets tenen just 3 cares taronges?
De grote kubus is van buiten oranje geverfd. Hoeveel kleine blokjes hebben geen oranje kant? | El cubo grande está pintado de naranja por fuera. ¿Cuántos cubitos no tienen ninguna cara naranja? | El cub gran està pintat de taronja per fora. Quants cubets no tenen cap cara taronja?
Binnenin | Por dentro | Per dins
6 vlakken × {0} | 6 caras × {0} | 6 cares × {0}
12 randen × {0} | 12 aristas × {0} | 12 arestes × {0}
8 hoeken | 8 esquinas | 8 cantonades
Dobbelsteen | Dado | Dau
Hoeveel ogen zijn verstopt? Onder, en tussen de stenen. | ¿Cuántos puntos están escondidos? Abajo y entre los dados. | Quants punts estan amagats? A sota i entre els daus.
Hoeveel ogen staan er samen aan de onderkant? | ¿Cuántos puntos hay abajo en total? | Quants punts hi ha a sota en total?
Hoeveel ogen staan er aan de onderkant? | ¿Cuántos puntos hay en la cara de abajo? | Quants punts hi ha a la cara de sota?
Boven + onder = 7 | Arriba + abajo = 7 | Dalt + baix = 7
Vouwen | Plegar | Plegar
Kun je hier een kubus van vouwen? | ¿Se puede plegar y hacer un cubo? | Es pot plegar i fer un cub?
Kun je hier een achtvlak van vouwen? Zie het voorbeeld in de hoek. | ¿Se puede plegar y hacer un octaedro? Mira el ejemplo en la esquina. | Es pot plegar i fer un octàedre? Mira l'exemple a la cantonada.
Kijk hoe hij vouwt | Mira cómo se pliega | Mira com es plega
# puzzels
Puzzels | Retos | Reptes
De muur | El muro | El mur
Tik op − en + . Kijk wat er boven verandert. | Toca − y + . Mira qué cambia arriba. | Toca − i + . Mira què canvia a dalt.
De rij | La serie | La sèrie
Welk getal komt hierna? | ¿Qué número viene después? | Quin nombre ve després?
Kijk naar de sprong | Mira el salto | Mira el salt
Twee stenen samen zijn de steen erboven. | Dos ladrillos suman el ladrillo de arriba. | Dos maons sumen el maó de dalt.
Tovervierkant | Cuadrado mágico | Quadrat màgic
Elke rij en elke kolom is samen evenveel. | Cada fila y cada columna suman lo mismo. | Cada fila i cada columna sumen el mateix.
De machine | La máquina | La màquina
Kijk wat de machine doet. Wat komt er uit bij 10? | Mira qué hace la máquina. ¿Qué sale con el 10? | Mira què fa la màquina. Què surt amb el 10?
De trap | La escalera | L'escala
Hoeveel puntjes heeft de hele trap? | ¿Cuántos puntos tiene toda la escalera? | Quants punts té tota l'escala?
2 × de trap | 2 × la escalera | 2 × l'escala
De haken | Las escuadras | Els escaires
Hoeveel puntjes zijn het samen? | ¿Cuántos puntos son en total? | Quants punts són en total?
Een vierkant | Un cuadrado | Un quadrat
Raak het getal | Llega al número | Arriba al nombre
Samen en verschil | Suma y diferencia | Suma i diferència
Hoeveel is de oranje driehoek waard? | ¿Cuánto vale el triángulo naranja? | Quant val el triangle taronja?
`.split('\n').filter(r => r && r[0] !== '#').map(r => { const [nl, ...v] = r.split(' | '); return [nl, v]; }));
