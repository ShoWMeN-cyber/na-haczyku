// A single registry powers both the keyboard and the clickable reference.
const shortcuts=[
 ["KeyT","T","phone","Telefon","Phone"],
 ["KeyM","M","map","Mapa","Map"],
 ["KeyI","I","bag","Plecak","Backpack"],
 ["KeyJ","J","expedition","Wyprawa","Trip"],
 ["KeyH","H","guide","Poradnik","Guide"],
 ["KeyK","K","shortcuts","Skróty","Shortcuts"],
 ["Digit1","1","bait","Przynęta i zestaw","Bait and rig"],
 ["Digit2","2","records","Dziennik połowów","Catch log"],
 ["Digit3","3","service","Warsztat","Workshop"],
 ["Digit4","4","outdoor","Biwak","Camping"],
 ["Digit5","5","decor","Domek i garaż","Cabin and garage"],
 ["Digit6","6","myths","Wielka piątka","Big five"],
 ["Digit7","7","pro","Liga wędkarska","League"],
 ["Digit8","8","duo","Wspólne łowienie","Fish together"],
 ["Digit9","9","awards","Osiągnięcia","Achievements"],
 ["Digit0","0","saves","Zapisy gry","Saved games"],
 ["KeyO","O","mix","Mikser dźwięku","Audio mixer"],
 ["KeyY","Y","trip3","Tryby gry","Game modes"]
];
titles.shortcuts="Skróty klawiszowe";
addEnglish(`Skróty klawiszowe|Keyboard shortcuts
Skróty|Shortcuts
Pokaż skróty|Show shortcuts`);
const panelsByKey=new Map(shortcuts.map(([code,label,page])=>[code,page]));
const fastPages=new Set(panelsByKey.values());
function keyReference(){
 const rows=(pl,en,entries)=>'<h3>'+L(pl,en)+'</h3><div class="keyGrid">'+entries.map(([key,p,e])=>'<div><kbd>'+key+'</kbd><span>'+L(p,e)+'</span></div>').join("")+'</div>';
 return '<p>'+L("Naciśnij ponownie ten sam klawisz, aby zamknąć okno. Możesz też wybrać funkcję z listy.","Press the same key again to close its panel, or choose an item below.")+'</p>'+
 '<div class="keyGrid keyLinks">'+shortcuts.filter(a=>a[2]!=="shortcuts").map(([,label,k,pl,en])=>'<button data-menu="'+k+'" aria-keyshortcuts="'+label+'"><kbd>'+label+'</kbd>'+L(pl,en)+'</button>').join("")+'</div>'+
 rows("Ruch i kamera","Movement and camera",[
 ["WASD","Ruch i prowadzenie","Move and steer"],["← ↑ ↓ →","Rozglądanie","Look around"],["Alt","Przytrzymaj, by pokazać kursor","Hold to show the cursor"],["L","Przechwyć lub zwolnij mysz","Lock or release mouse"],
 ["E","Interakcja, łódź","Interact, boat"],["F","Fotel","Chair"],["B","Rower","Bicycle"],["C","Samochód","Car"],["G","Reduktor 4×4","Low gear"],["P","Zdjęcie","Photo"]])+
 rows("Łowienie","Fishing",[
 [L("Spacja","Space"),"Rzut, zacięcie, hol","Cast, strike, reel"],["R","Schowaj lub wyjmij wędkę","Stow or draw rod"],["− / +","Odległość rzutu","Casting distance"],["[ / ]","Hamulec","Drag"],["Q","Druga wędka","Second rod"],["Shift Q","Zwiń drugą wędkę","Pack second rod"],["X","Zwiń zestaw","Retrieve rig"],["U","Podciągnij przynętę","Twitch lure"],["Z","Powiększ spławik","Float zoom"],["N","Podbierak","Landing net"],["I","Po rzucie • widok pod wodą","After casting • dive camera"],["Shift I","Plecak również po rzucie","Backpack even after casting"],["Shift E","Echosonda na łodzi","Boat sonar"],["Shift H","Ukryj lub pokaż interfejs","Toggle interface"],["Shift O","Wycisz lub włącz dźwięk","Toggle sound"],["K","Skróty klawiszowe","Keyboard shortcuts"],["Esc","Zamknij okno lub otwórz menu","Close panel or open menu"]])+
 '<p>'+L("W trybie Relaks klawisz H przełącza interfejs. Na ekranie dotykowym używaj drążka i przeciągaj palcem po wodzie, żeby obrócić kamerę.","In Relax mode H toggles the interface. On touchscreens use the joystick and swipe the lake to turn.")+'</p>';
}
function quickPanel(e){
 if(inMenu||releaseTime>=0||book.open&&!fastPages.has(where))return false;
 const page=panelsByKey.get(e.code);
 if(!page||e.code==="KeyO"&&e.shiftKey)return false;
 if(!book.open&&((e.code==="KeyI"&&cast&&!e.shiftKey)||(e.code==="KeyH"&&(zen()||bareScreen||e.shiftKey))))return false;
 e.preventDefault();
 if(e.repeat)return true;
 if(book.open&&where===page)closeBook();
 else {if(page==="guide")guideTab="start";openBook(page);book.scrollTop=0;$("content").scrollTop=0;}
 return true;
}
