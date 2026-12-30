const fs=require("node:fs"),path=require("node:path");
const read=n=>fs.readFileSync(path.join(__dirname,n),"utf8");
const faceData=fs.readFileSync(path.join(__dirname,"faces.jpg")).toString("base64");
const js=["data.js","language.js","countryside.js","landmarks.js","reservoir.js","banks.js","reedDocks.js","ground.js","camp.js","terrain.js","forest.js","faces.js","expression.js","details.js","materials.js","light.js","graphics.js","anatomy.js","outdoors.js","grip.js","hair.js","people.js","nature.js","campDog.js","traffic.js","ecology.js","village.js","weather.js","inn.js","reports.js","settlement.js","map.js","bicycle.js","camera.js","play.js","journal.js","summer.js","fishingPlus.js","holiday.js","menu.js","expedition.js","reserve.js","fauna.js","waters.js","acoustics.js","angling.js","angling3.js","submerged.js","wild.js","pair.js","trip3.js","shortcuts.js","client.js"].map(read).join("\n").replace("FACE_TEXTURE_DATA",()=>faceData)
 .replace(/(SHORE|NIGHT|RAIN)_AUDIO/g,(_,key)=>fs.readFileSync(path.join(__dirname,"audio",key.toLowerCase()+".mp3")).toString("base64"))
 .replace("FINE_TEXTURE_DATA",()=>fs.readFileSync(path.join(__dirname,"materialsHD.jpg")).toString("base64"))
 .replace(/(SMILES|HAIR|SHRUBS|WARDROBE|PORTRAITS|SURFACES|HORIZON|GROVE)_DATA/g,(_,key)=>fs.readFileSync(path.join(__dirname,key.toLowerCase()+((key==="GROVE"||key==="SHRUBS")?".png":".jpg"))).toString("base64"));
new Function(js);
const html=read("shell.html").replace("/*STYLE*/",()=>read("style.css")+read("shortcuts.css")+read("trip3.css")+read("lodge.css").replace("MENU_IMAGE",()=>fs.readFileSync(path.join(__dirname,"title.jpg")).toString("base64"))).replace("/*CODE*/",()=>js);
const destination=process.argv[2]||path.join(__dirname,"dist","index.html");
fs.mkdirSync(path.dirname(destination),{recursive:true});
fs.writeFileSync(destination,html);
